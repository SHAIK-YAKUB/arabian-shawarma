package com.arabianshawarma.api.dto;

import com.arabianshawarma.api.model.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateOrderStatusRequest(
        @NotNull(message = "orderStatus is required")
        OrderStatus orderStatus
) {}
