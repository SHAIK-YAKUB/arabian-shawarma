package com.arabianshawarma.api.service;

import com.arabianshawarma.api.dto.AdminOrderResponse;
import com.arabianshawarma.api.dto.GuestOrderConfirmationResponse;
import com.arabianshawarma.api.exception.ApiException;
import com.arabianshawarma.api.model.OrderEntity;
import com.arabianshawarma.api.model.OrderStatus;
import com.arabianshawarma.api.model.PaymentEntity;
import com.arabianshawarma.api.model.PaymentMethod;
import com.arabianshawarma.api.model.PaymentStatus;
import com.arabianshawarma.api.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class AdminOrderService {

    private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED_ORDER_TRANSITIONS =
            new EnumMap<>(OrderStatus.class);

    static {
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.NEW, EnumSet.of(
                OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.REJECTED));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.ACCEPTED, EnumSet.of(
                OrderStatus.PREPARING, OrderStatus.READY, OrderStatus.REJECTED));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.PREPARING, EnumSet.of(
                OrderStatus.READY, OrderStatus.OUT_FOR_DELIVERY, OrderStatus.REJECTED));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.READY, EnumSet.of(
                OrderStatus.OUT_FOR_DELIVERY, OrderStatus.DELIVERED));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.OUT_FOR_DELIVERY, EnumSet.of(
                OrderStatus.DELIVERED));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.DELIVERED, EnumSet.noneOf(OrderStatus.class));
        ALLOWED_ORDER_TRANSITIONS.put(OrderStatus.REJECTED, EnumSet.noneOf(OrderStatus.class));
    }

    private final OrderRepository orderRepository;

    public AdminOrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminOrderResponse> listOrders(OrderStatus statusFilter) {
        List<OrderEntity> orders = statusFilter == null
                ? orderRepository.findAllByOrderByCreatedAtDesc()
                : orderRepository.findByOrderStatusOrderByCreatedAtDesc(statusFilter);
        return orders.stream().map(this::toAdminResponse).toList();
    }

    @Transactional(readOnly = true)
    public AdminOrderResponse getOrderById(Long id) {
        OrderEntity order = orderRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "ORDER_NOT_FOUND",
                        "Order ID " + id + " was not found."
                ));
        return toAdminResponse(order);
    }

    @Transactional
    public AdminOrderResponse updateOrderStatus(Long id, OrderStatus nextStatus) {
        OrderEntity order = orderRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "ORDER_NOT_FOUND",
                        "Order ID " + id + " was not found."
                ));

        OrderStatus currentStatus = order.getOrderStatus();
        Set<OrderStatus> allowed = ALLOWED_ORDER_TRANSITIONS.getOrDefault(currentStatus, Set.of());
        if (!allowed.contains(nextStatus)) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "INVALID_ORDER_STATUS_TRANSITION",
                    "Cannot change order status from " + currentStatus + " to " + nextStatus + "."
            );
        }

        order.setOrderStatus(nextStatus);
        OrderEntity saved = orderRepository.save(order);
        return toAdminResponse(saved);
    }

    @Transactional
    public AdminOrderResponse updatePaymentStatus(Long id, PaymentStatus nextPaymentStatus) {
        OrderEntity order = orderRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "ORDER_NOT_FOUND",
                        "Order ID " + id + " was not found."
                ));

        PaymentMethod method = order.getPaymentMethod();
        validatePaymentStatusForMethod(method, nextPaymentStatus);

        order.setPaymentStatus(nextPaymentStatus);
        PaymentEntity payment = order.getPayment();
        if (payment != null) {
            payment.setPaymentStatus(nextPaymentStatus);
            if (nextPaymentStatus == PaymentStatus.VERIFIED || nextPaymentStatus == PaymentStatus.COLLECTED) {
                payment.setVerifiedAt(Instant.now());
            } else {
                payment.setVerifiedAt(null);
            }
        }

        OrderEntity saved = orderRepository.save(order);
        return toAdminResponse(saved);
    }

    private void validatePaymentStatusForMethod(PaymentMethod method, PaymentStatus nextStatus) {
        if (method == PaymentMethod.UPI_QR) {
            Set<PaymentStatus> allowedUpi = EnumSet.of(
                    PaymentStatus.PAYMENT_VERIFICATION_PENDING,
                    PaymentStatus.VERIFIED,
                    PaymentStatus.REJECTED
            );
            if (!allowedUpi.contains(nextStatus)) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_PAYMENT_STATUS",
                        "UPI QR orders only support PAYMENT_VERIFICATION_PENDING, VERIFIED, or REJECTED."
                );
            }
            return;
        }

        if (method == PaymentMethod.COD) {
            Set<PaymentStatus> allowedCod = EnumSet.of(
                    PaymentStatus.PENDING_COLLECTION,
                    PaymentStatus.COLLECTED
            );
            if (!allowedCod.contains(nextStatus)) {
                throw new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_PAYMENT_STATUS",
                        "Cash on Delivery orders only support PENDING_COLLECTION or COLLECTED."
                );
            }
        }
    }

    private AdminOrderResponse toAdminResponse(OrderEntity order) {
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

        PaymentEntity payment = order.getPayment();
        String txnRef = payment != null ? payment.getTransactionReference() : null;
        Instant verifiedAt = payment != null ? payment.getVerifiedAt() : null;

        return new AdminOrderResponse(
                order.getId(),
                order.getOrderReference(),
                order.getCustomerName(),
                order.getPhone(),
                order.getDeliveryLocation(),
                order.getStreetAddress(),
                order.getLandmark(),
                order.getLatitude(),
                order.getLongitude(),
                itemSummaries,
                order.getSubtotal(),
                order.getDeliveryCharge(),
                order.isDeliveryChargeTemporary(),
                order.getTotalAmount(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                txnRef,
                verifiedAt,
                order.getOrderStatus(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }
}
