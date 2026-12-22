package com.shopease.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.shopease.demo.dto.OrderHistoryResponseDTO;
import com.shopease.demo.dto.OrderRequestDTO;
import com.shopease.demo.dto.OrderResponseDTO;
import com.shopease.demo.dto.OrderTrackingResponseDTO;
import com.shopease.demo.entity.Order;
import com.shopease.demo.service.OrderService;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public OrderResponseDTO placeOrder(@RequestBody OrderRequestDTO request, Authentication authentication) {
        Long customerId = Long.valueOf(authentication.getName());

        Order savedOrder = orderService.placeCodOrder(request, customerId);
        OrderResponseDTO response = new OrderResponseDTO();
        response.setOrderId(savedOrder.getId());
        response.setStatus(savedOrder.getStatus());
        response.setTotalPrice(savedOrder.getTotalPrice());
        response.setCreatedAt(savedOrder.getCreatedAt());
        return response;
    }

    @GetMapping("/my-orders")
    public List<OrderHistoryResponseDTO> getMyOrders(
            Authentication authentication) {

        Long customerId = Long.valueOf(authentication.getName());

        return orderService.getMyOrders(customerId);
    }

    @GetMapping("/{orderId}/tracking")
    public OrderTrackingResponseDTO getOrderTracking(
            @PathVariable Long orderId,
            Authentication authentication) {

        Long customerId = Long.valueOf(authentication.getName());

        return orderService.getOrderTracking(orderId, customerId);
    }

    @PutMapping("/{orderId}/cancel")
    public Map<String, String> cancelOrder(
            @PathVariable Long orderId,
            Authentication authentication) {

        Long customerId = Long.valueOf(authentication.getName());

        Order cancelledOrder = orderService.cancelOrder(orderId, customerId);

        return Map.of(
                "message", "Order cancelled successfully",
                "orderId", cancelledOrder.getId().toString(),
                "status", cancelledOrder.getStatus().toString());
    }
}
