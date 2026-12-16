package com.arabianshawarma.api.controller;

import com.arabianshawarma.api.dto.AdminOrderResponse;
import com.arabianshawarma.api.dto.UpdateOrderStatusRequest;
import com.arabianshawarma.api.dto.UpdatePaymentStatusRequest;
import com.arabianshawarma.api.model.OrderStatus;
import com.arabianshawarma.api.service.AdminOrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/orders")
public class AdminOrderController {

    private final AdminOrderService adminOrderService;

    public AdminOrderController(AdminOrderService adminOrderService) {
        this.adminOrderService = adminOrderService;
    }

    @GetMapping
    public ResponseEntity<List<AdminOrderResponse>> listOrders(
            @RequestParam(value = "status", required = false) OrderStatus status
    ) {
        return ResponseEntity.ok(adminOrderService.listOrders(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminOrderResponse> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(adminOrderService.getOrderById(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<AdminOrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        return ResponseEntity.ok(adminOrderService.updateOrderStatus(id, request.orderStatus()));
    }

    @PatchMapping("/{id}/payment-status")
    public ResponseEntity<AdminOrderResponse> updatePaymentStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePaymentStatusRequest request
    ) {
        return ResponseEntity.ok(adminOrderService.updatePaymentStatus(id, request.paymentStatus()));
    }
}
