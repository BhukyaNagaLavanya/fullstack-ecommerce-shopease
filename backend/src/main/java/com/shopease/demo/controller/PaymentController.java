
package com.shopease.demo.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import com.razorpay.RazorpayException;
import com.shopease.demo.dto.OrderRequestDTO;
import com.shopease.demo.dto.RazorpayOrderResponseDTO;
import com.shopease.demo.entity.Order;
import com.shopease.demo.service.RazorpayService;
import java.util.Map;
import com.shopease.demo.dto.PaymentVerificationRequestDTO;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final RazorpayService razorpayService;

    public PaymentController(RazorpayService razorpayService) {
        this.razorpayService = razorpayService;
    }

    @PostMapping("/create-order")
    public RazorpayOrderResponseDTO createPaymentOrder(
            @RequestBody OrderRequestDTO request,
            Authentication authentication) throws RazorpayException {

        if (authentication == null ||
            !authentication.isAuthenticated()) {
            throw new RuntimeException("Customer must be logged in");
        }

        Long customerId = Long.valueOf(authentication.getName());

        return razorpayService.createRazorpayOrder(
                request, customerId
        );
    }
    @PostMapping("/verify")
    public Map<String, String> verifyPayment(
            @RequestBody PaymentVerificationRequestDTO request,
            Authentication authentication) throws RazorpayException {

        if (authentication == null ||
            !authentication.isAuthenticated() ||
            "anonymousUser".equals(authentication.getName())) {

            throw new RuntimeException("Customer must be logged in");
        }

        Long customerId = Long.valueOf(authentication.getName());

        Order order = razorpayService.completePayment(request, customerId);

        return Map.of(
        	    "message", "Payment successful and order placed",
        	    "orderId", order.getId().toString(),
        	    "status", order.getStatus().toString(),
        	    "totalPrice", order.getTotalPrice().toString()
        	);
    }
}
