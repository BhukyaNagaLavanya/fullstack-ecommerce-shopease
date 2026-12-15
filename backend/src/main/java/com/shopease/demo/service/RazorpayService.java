
package com.shopease.demo.service;

import java.math.BigDecimal;
import java.util.UUID;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import com.shopease.demo.dto.OrderItemRequestDTO;
import com.shopease.demo.dto.OrderRequestDTO;
import com.shopease.demo.dto.PaymentVerificationRequestDTO;
import com.shopease.demo.dto.RazorpayOrderResponseDTO;

import com.shopease.demo.entity.Customer;
import com.shopease.demo.entity.PaymentAttempt;
import com.shopease.demo.entity.PaymentAttemptStatus;
import com.shopease.demo.entity.PaymentMethod;
import com.shopease.demo.repository.CustomerRepository;
import com.shopease.demo.repository.PaymentAttemptRepository;
import com.shopease.demo.repository.ProductRepository;
import com.shopease.demo.entity.Product;
import jakarta.transaction.Transactional;
import com.shopease.demo.entity.Order;

@Service
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PaymentAttemptRepository paymentAttemptRepository;
    private final OrderService orderService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    public RazorpayService(
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            PaymentAttemptRepository paymentAttemptRepository,OrderService orderService
           ) {

        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.paymentAttemptRepository = paymentAttemptRepository;
        this.orderService = orderService;
        
    }

    public RazorpayClient getClient() throws RazorpayException {
        return new RazorpayClient(keyId, keySecret);
    }

    public RazorpayOrderResponseDTO createRazorpayOrder(
            OrderRequestDTO request,
            Long customerId) throws RazorpayException {

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Order items cannot be empty");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found"));

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequestDTO item : request.getItems()) {

            if (item.getProductId() == null ||
                item.getQuantity() == null ||
                item.getQuantity() <= 0) {

                throw new IllegalArgumentException("Invalid order item");
            }

            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Product not found"));

            if (product.getStockQuantity() == null ||
                product.getStockQuantity() < item.getQuantity()) {

                throw new IllegalArgumentException("Insufficient stock");
            }

            BigDecimal itemTotal = product.getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));

            totalAmount = totalAmount.add(itemTotal);
        }

        int amountInPaise = totalAmount
                .movePointRight(2)
                .intValueExact();

        JSONObject orderRequest = new JSONObject();

        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put(
                "receipt",
                "shopease_" + UUID.randomUUID().toString().replace("-", "")
        );

        com.razorpay.Order razorpayOrder =
                getClient().orders.create(orderRequest);

        // Save payment attempt in our database

        PaymentAttempt paymentAttempt = new PaymentAttempt();

        paymentAttempt.setRazorpayOrderId(
                razorpayOrder.get("id").toString()
        );

        paymentAttempt.setTotalAmount(totalAmount);
        paymentAttempt.setAmountInPaise(amountInPaise);
        paymentAttempt.setCustomer(customer);

        try {
            paymentAttempt.setOrderRequestJson(
                    objectMapper.writeValueAsString(request)
            );
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                    "Could not save checkout details", e
            );
        }

        paymentAttemptRepository.save(paymentAttempt);

        // Send payment details to React

        RazorpayOrderResponseDTO response =
                new RazorpayOrderResponseDTO();

        response.setRazorpayOrderId(
                razorpayOrder.get("id").toString()
        );

        response.setKeyId(keyId);
        response.setAmount(amountInPaise);
        response.setCurrency("INR");

        return response;
    }


public PaymentAttempt verifyPayment(
        PaymentVerificationRequestDTO request,
        Long customerId) throws RazorpayException {

    // 1. Validate incoming details
    if (request.getRazorpayOrderId() == null ||
        request.getRazorpayPaymentId() == null ||
        request.getRazorpaySignature() == null) {

        throw new IllegalArgumentException("Payment details are missing");
    }

    // 2. Find the payment attempt using our database
    PaymentAttempt attempt = paymentAttemptRepository
            .findByRazorpayOrderId(request.getRazorpayOrderId())
            .orElseThrow(() ->
                    new IllegalArgumentException("Payment attempt not found"));

    // 3. Verify that this payment belongs to the logged-in customer
    if (!attempt.getCustomer().getId().equals(customerId)) {
        throw new IllegalArgumentException("Invalid payment ownership");
    }

    // 4. Prevent processing an already completed payment
    if (attempt.getStatus() != PaymentAttemptStatus.CREATED) {
        throw new IllegalArgumentException("Payment already processed");
    }

    // 5. Check that this payment ID has not been used before
    if (paymentAttemptRepository
            .findByRazorpayPaymentId(request.getRazorpayPaymentId())
            .isPresent()) {

        throw new IllegalArgumentException("Payment ID already used");
    }

    // 6. Verify signature using the trusted order ID from our database
    JSONObject options = new JSONObject();

    options.put("razorpay_order_id", attempt.getRazorpayOrderId());
    options.put("razorpay_payment_id", request.getRazorpayPaymentId());
    options.put("razorpay_signature", request.getRazorpaySignature());

    boolean signatureValid =
            Utils.verifyPaymentSignature(options, keySecret);

    if (!signatureValid) {
        throw new IllegalArgumentException("Invalid payment signature");
    }

    // 7. Fetch actual payment details directly from Razorpay
    com.razorpay.Payment payment =
            getClient().payments.fetch(request.getRazorpayPaymentId());

    // 8. Verify order ID, amount, currency and captured status
    if (!attempt.getRazorpayOrderId().equals(
            payment.get("order_id").toString())) {

        throw new IllegalArgumentException("Payment order ID mismatch");
    }

    int paidAmount = Integer.parseInt(
            payment.get("amount").toString());

    if (paidAmount != attempt.getAmountInPaise()) {
        throw new IllegalArgumentException("Payment amount mismatch");
    }

    if (!"INR".equals(payment.get("currency").toString())) {
        throw new IllegalArgumentException("Payment currency mismatch");
    }

    if (!"captured".equals(payment.get("status").toString())) {
        throw new IllegalArgumentException("Payment is not captured");
    }

    // Return verified attempt.
    // We will save the payment ID and create the ShopEase order
    // together in the next step.

    return attempt;
}
@Transactional
public Order completePayment(
        PaymentVerificationRequestDTO request,
        Long customerId) throws RazorpayException {

    // Step 1: Verify the payment with Razorpay
    PaymentAttempt verifiedAttempt = verifyPayment(request, customerId);

    // Step 2: Lock the payment attempt before updating it
    PaymentAttempt attempt = paymentAttemptRepository
            .findByIdForUpdate(verifiedAttempt.getId())
            .orElseThrow(() -> new RuntimeException("Payment attempt not found"));

    // Step 3: Check ownership and payment status again
    if (!attempt.getCustomer().getId().equals(customerId)) {
        throw new RuntimeException("Unauthorized payment attempt");
    }

    if (attempt.getStatus() != PaymentAttemptStatus.CREATED) {
        throw new RuntimeException("This payment has already been processed");
    }

    // Step 4: Retrieve the original order request saved during payment creation
    OrderRequestDTO orderRequest;

    try {
        orderRequest = objectMapper.readValue(
                attempt.getOrderRequestJson(),
                OrderRequestDTO.class
        );
    } catch (JsonProcessingException e) {
        throw new RuntimeException("Unable to retrieve order details", e);
    }
    orderRequest.setPaymentMethod(PaymentMethod.ONLINE);
    // Step 5: Create the actual ShopEase order
    Order order = orderService.placePaidOrder(
            orderRequest,
            customerId,
            attempt.getRazorpayOrderId(),
            request.getRazorpayPaymentId()
    );

    // Step 6: Ensure the order total matches the verified payment amount
    if (order.getTotalPrice().compareTo(attempt.getTotalAmount()) != 0) {
        throw new RuntimeException("Order amount does not match payment amount");
    }

    // Step 7: Mark the payment attempt as PAID
    attempt.setRazorpayPaymentId(request.getRazorpayPaymentId());
    attempt.setStatus(PaymentAttemptStatus.PAID);

    paymentAttemptRepository.save(attempt);

    return order;
}

}
