package com.arabianshawarma.api.dto;

import com.arabianshawarma.api.model.PaymentStatus;
import jakarta.validation.constraints.NotNull;

public record UpdatePaymentStatusRequest(
        @NotNull(message = "paymentStatus is required")
        PaymentStatus paymentStatus
) {}
