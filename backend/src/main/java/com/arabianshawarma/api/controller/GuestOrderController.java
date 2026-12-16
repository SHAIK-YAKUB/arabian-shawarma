package com.arabianshawarma.api.controller;

import com.arabianshawarma.api.dto.GuestOrderConfirmationResponse;
import com.arabianshawarma.api.dto.GuestOrderRequest;
import com.arabianshawarma.api.service.GuestOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders")
public class GuestOrderController {

    private final GuestOrderService guestOrderService;

    public GuestOrderController(GuestOrderService guestOrderService) {
        this.guestOrderService = guestOrderService;
    }

    @PostMapping("/guest")
    public ResponseEntity<GuestOrderConfirmationResponse> submitGuestOrder(
            @Valid @RequestBody GuestOrderRequest request
    ) {
        GuestOrderConfirmationResponse confirmation = guestOrderService.placeGuestOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(confirmation);
    }

    @GetMapping("/reference/{orderReference}")
    public ResponseEntity<GuestOrderConfirmationResponse> lookupOrderConfirmation(
            @PathVariable String orderReference,
            @RequestParam("phone") String phone
    ) {
        GuestOrderConfirmationResponse confirmation =
                guestOrderService.getOrderByReference(orderReference, phone);
        return ResponseEntity.ok(confirmation);
    }
}
