package com.arabianshawarma.api.service;

import com.arabianshawarma.api.dto.GuestOrderConfirmationResponse;
import com.arabianshawarma.api.dto.GuestOrderItemRequest;
import com.arabianshawarma.api.dto.GuestOrderRequest;
import com.arabianshawarma.api.exception.ApiException;
import com.arabianshawarma.api.model.MenuItemEntity;
import com.arabianshawarma.api.model.OrderEntity;
import com.arabianshawarma.api.model.OrderItemEntity;
import com.arabianshawarma.api.model.OrderStatus;
import com.arabianshawarma.api.model.PaymentEntity;
import com.arabianshawarma.api.model.PaymentMethod;
import com.arabianshawarma.api.model.PaymentStatus;
import com.arabianshawarma.api.repository.MenuItemRepository;
import com.arabianshawarma.api.repository.OrderRepository;
import com.arabianshawarma.api.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class GuestOrderService {

    private final MenuItemRepository menuItemRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final OrderReferenceGenerator referenceGenerator;

    @Value("${app.delivery.default-charge:0.00}")
    private BigDecimal defaultDeliveryCharge;

    @Value("${app.delivery.charge-configured:false}")
    private boolean deliveryChargeConfigured;

    public GuestOrderService(
            MenuItemRepository menuItemRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            OrderReferenceGenerator referenceGenerator
    ) {
        this.menuItemRepository = menuItemRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.referenceGenerator = referenceGenerator;
    }

    @Transactional
    public GuestOrderConfirmationResponse placeGuestOrder(GuestOrderRequest request) {
        PaymentMethod paymentMethod = request.paymentMethod();
        String cleanedUtr = null;
        PaymentStatus initialPaymentStatus;

        if (paymentMethod == PaymentMethod.UPI_QR) {
            cleanedUtr = request.transactionReference() == null ? "" : request.transactionReference().trim();
            if (cleanedUtr.length() < 6) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "UTR_REQUIRED",
                        "A valid UPI transaction reference / UTR (minimum 6 characters) is required for UPI QR orders."
                );
            }
            if (cleanedUtr.length() > 100) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "UTR_TOO_LONG",
                        "Transaction reference cannot exceed 100 characters."
                );
            }
            if (paymentRepository.existsByTransactionReferenceIgnoreCase(cleanedUtr)) {
                throw new ApiException(
                        HttpStatus.CONFLICT,
                        "DUPLICATE_UTR",
                        "This UPI transaction reference has already been submitted for another order."
                );
            }
            initialPaymentStatus = PaymentStatus.PAYMENT_VERIFICATION_PENDING;
        } else {
            initialPaymentStatus = PaymentStatus.PENDING_COLLECTION;
        }

        OrderEntity order = new OrderEntity();
        order.setOrderReference(referenceGenerator.generateUniqueReference());
        order.setCustomerName(request.customerName().trim());
        order.setPhone(request.phone().trim());
        order.setDeliveryLocation(request.deliveryLocation().trim());
        order.setStreetAddress(request.streetAddress().trim());
        order.setLandmark(trimToNull(request.landmark()));
        order.setLatitude(request.latitude());
        order.setLongitude(request.longitude());
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus(initialPaymentStatus);
        order.setOrderStatus(OrderStatus.NEW);

        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        for (GuestOrderItemRequest itemReq : request.items()) {
            MenuItemEntity menuItem = resolveMenuItem(itemReq);
            if (!menuItem.isAvailable()) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "ITEM_UNAVAILABLE",
                        menuItem.getItemName() + " is currently unavailable."
                );
            }

            // Always calculate prices exclusively from database records
            BigDecimal unitPrice = menuItem.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(itemReq.quantity()))
                    .setScale(2, RoundingMode.HALF_UP);

            OrderItemEntity orderItem = new OrderItemEntity();
            orderItem.setMenuItem(menuItem);
            orderItem.setItemNameSnapshot(menuItem.getItemName());
            orderItem.setUnitPriceSnapshot(unitPrice);
            orderItem.setQuantity(itemReq.quantity());
            orderItem.setCustomizationNote(trimToNull(itemReq.customizationNote()));
            orderItem.setLineTotal(lineTotal);

            order.addItem(orderItem);
            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal deliveryCharge = (defaultDeliveryCharge == null ? BigDecimal.ZERO : defaultDeliveryCharge)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalAmount = subtotal.add(deliveryCharge).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal);
        order.setDeliveryCharge(deliveryCharge);
        order.setTotalAmount(totalAmount);
        order.setDeliveryChargeTemporary(!deliveryChargeConfigured);

        PaymentEntity payment = new PaymentEntity();
        payment.setPaymentMethod(paymentMethod);
        payment.setTransactionReference(cleanedUtr);
        payment.setAmount(totalAmount);
        payment.setPaymentStatus(initialPaymentStatus);
        order.attachPayment(payment);

        OrderEntity savedOrder = orderRepository.save(order);
        return toCustomerResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public GuestOrderConfirmationResponse getOrderByReference(String orderReference, String phone) {
        if (phone == null || phone.isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "PHONE_VERIFICATION_REQUIRED",
                    "Customer mobile number is required to view order confirmation details."
            );
        }

        OrderEntity order = orderRepository.findByOrderReferenceIgnoreCase(orderReference.trim())
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "ORDER_NOT_FOUND",
                        "No order found with reference " + orderReference.trim() + "."
                ));

        if (!phonesMatch(order.getPhone(), phone)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "PHONE_MISMATCH",
                    "The mobile number provided does not match this order reference."
            );
        }

        return toCustomerResponse(order);
    }

    private MenuItemEntity resolveMenuItem(GuestOrderItemRequest itemReq) {
        if (itemReq.menuItemId() != null) {
            return menuItemRepository.findById(itemReq.menuItemId())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.BAD_REQUEST,
                            "INVALID_MENU_ITEM",
                            "Menu item ID " + itemReq.menuItemId() + " does not exist."
                    ));
        }
        if (itemReq.slug() != null && !itemReq.slug().isBlank()) {
            return menuItemRepository.findBySlug(itemReq.slug().trim())
                    .orElseThrow(() -> new ApiException(
                            HttpStatus.BAD_REQUEST,
                            "INVALID_MENU_ITEM",
                            "Menu item '" + itemReq.slug().trim() + "' does not exist."
                    ));
        }
        throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "MENU_ITEM_REQUIRED",
                "Each order item must specify a valid menuItemId or slug."
        );
    }

    private GuestOrderConfirmationResponse toCustomerResponse(OrderEntity order) {
        List<GuestOrderConfirmationResponse.OrderItemSummary> itemSummaries = order.getItems().stream()
                .map(item -> new GuestOrderConfirmationResponse.OrderItemSummary(
                        item.getMenuItem().getId(),
                        item.getMenuItem().getSlug(),
                        item.getItemNameSnapshot(),
                        item.getUnitPriceSnapshot(),
                        item.getQuantity(),
                        item.getCustomizationNote(),
                        item.getLineTotal()
                ))
                .toList();

        String deliveryNote = order.isDeliveryChargeTemporary()
                ? "Temporary default delivery charge applied until restaurant delivery slabs are configured."
                : "Configured delivery charge applied.";

        String txnRef = order.getPayment() != null ? order.getPayment().getTransactionReference() : null;

        return new GuestOrderConfirmationResponse(
                order.getOrderReference(),
                order.getCustomerName(),
                maskPhone(order.getPhone()),
                order.getDeliveryLocation(),
                order.getStreetAddress(),
                order.getLandmark(),
                itemSummaries,
                order.getSubtotal(),
                order.getDeliveryCharge(),
                order.isDeliveryChargeTemporary(),
                deliveryNote,
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                txnRef,
                order.getOrderStatus(),
                order.getCreatedAt()
        );
    }

    private boolean phonesMatch(String storedPhone, String suppliedPhone) {
        String storedDigits = normalizeDigits(storedPhone);
        String suppliedDigits = normalizeDigits(suppliedPhone);
        if (storedDigits.isEmpty() || suppliedDigits.isEmpty()) {
            return false;
        }
        if (storedDigits.equals(suppliedDigits)) {
            return true;
        }
        if (storedDigits.length() >= 10 && suppliedDigits.length() >= 10) {
            return storedDigits.substring(storedDigits.length() - 10)
                    .equals(suppliedDigits.substring(suppliedDigits.length() - 10));
        }
        return false;
    }

    private String normalizeDigits(String input) {
        return input == null ? "" : input.replaceAll("[^0-9]", "");
    }

    private String maskPhone(String phone) {
        String digits = normalizeDigits(phone);
        if (digits.length() <= 4) {
            return "****";
        }
        return "******" + digits.substring(digits.length() - 4);
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
