package com.arabianshawarma.api.dto;

import com.arabianshawarma.api.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record GuestOrderRequest(
        @NotBlank(message = "Customer name is required")
        @Size(max = 120, message = "Customer name cannot exceed 120 characters")
        String customerName,

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Please enter a valid mobile number")
        String phone,

        @NotBlank(message = "Delivery location is required")
        @Size(max = 255, message = "Delivery location cannot exceed 255 characters")
        String deliveryLocation,

        @NotBlank(message = "Full delivery address is required")
        @Size(max = 500, message = "Delivery address cannot exceed 500 characters")
        String streetAddress,

        @Size(max = 255, message = "Landmark cannot exceed 255 characters")
        String landmark,

        BigDecimal latitude,
        BigDecimal longitude,

        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod,

        @Size(max = 100, message = "Transaction reference cannot exceed 100 characters")
        String transactionReference,

        @NotEmpty(message = "Order must contain at least one menu item")
        @Valid
        List<GuestOrderItemRequest> items
) {}
