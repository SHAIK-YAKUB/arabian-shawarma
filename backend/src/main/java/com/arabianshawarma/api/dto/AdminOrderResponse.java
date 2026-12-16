package com.arabianshawarma.api.dto;

import com.arabianshawarma.api.model.OrderStatus;
import com.arabianshawarma.api.model.PaymentMethod;
import com.arabianshawarma.api.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record AdminOrderResponse(
        Long id,
        String orderReference,
        String customerName,
        String phone,
        String deliveryLocation,
        String streetAddress,
        String landmark,
        BigDecimal latitude,
        BigDecimal longitude,
        List<GuestOrderConfirmationResponse.OrderItemSummary> items,
        BigDecimal subtotal,
        BigDecimal deliveryCharge,
        boolean deliveryChargeTemporary,
        BigDecimal totalAmount,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String transactionReference,
        Instant verifiedAt,
        OrderStatus orderStatus,
        Instant createdAt,
        Instant updatedAt
) {}
