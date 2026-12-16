package com.arabianshawarma.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GuestOrderItemRequest(
        Long menuItemId,
        String slug,
        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        @Max(value = 50, message = "Quantity cannot exceed 50 per item")
        Integer quantity,
        @Size(max = 255, message = "Customization note cannot exceed 255 characters")
        String customizationNote
) {}
