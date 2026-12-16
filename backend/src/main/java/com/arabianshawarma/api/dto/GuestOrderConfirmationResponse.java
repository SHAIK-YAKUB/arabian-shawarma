package com.arabianshawarma.api.dto;

import com.arabianshawarma.api.model.OrderStatus;
import com.arabianshawarma.api.model.PaymentMethod;
import com.arabianshawarma.api.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record GuestOrderConfirmationResponse(
        String orderReference,
        String customerName,
        String maskedPhone,
        String deliveryLocation,
        String streetAddress,
        String landmark,
        List<OrderItemSummary> items,
        BigDecimal subtotal,
        BigDecimal deliveryCharge,
        boolean deliveryChargeTemporary,
        String deliveryChargeNote,
        BigDecimal totalAmount,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String transactionReference,
        OrderStatus orderStatus,
        Instant createdAt
) {
    public record OrderItemSummary(
            Long menuItemId,
            String slug,
            String itemName,
            BigDecimal unitPrice,
            int quantity,
            String customizationNote,
            BigDecimal lineTotal
    ) {}
}
