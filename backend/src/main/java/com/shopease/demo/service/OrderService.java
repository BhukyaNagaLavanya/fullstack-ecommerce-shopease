package com.shopease.demo.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.shopease.demo.dto.OrderHistoryResponseDTO;
import com.shopease.demo.dto.OrderItemRequestDTO;
import com.shopease.demo.dto.OrderItemResponseDTO;
import com.shopease.demo.dto.OrderRequestDTO;
import com.shopease.demo.dto.OrderTrackingResponseDTO;
import com.shopease.demo.entity.Customer;
import com.shopease.demo.entity.Order;
import com.shopease.demo.entity.OrderItem;
import com.shopease.demo.entity.OrderStatus;
import com.shopease.demo.entity.PaymentMethod;
import com.shopease.demo.entity.Product;
import com.shopease.demo.repository.CustomerRepository;
import com.shopease.demo.repository.OrderRepository;
import com.shopease.demo.repository.ProductRepository;

import jakarta.transaction.Transactional;

@Service
public class OrderService {
	private final OrderRepository orderRepository; 
	private final ProductRepository productRepository;
	private final CustomerRepository customerRepository;
	
	
	public OrderService(OrderRepository orderRepository,ProductRepository productRepository,CustomerRepository customerRepository) {
		this.orderRepository=orderRepository;
		this.productRepository=productRepository;
		this.customerRepository = customerRepository;
		
	}
	@Transactional
	public Order placeOrder(OrderRequestDTO request,Long customerId) {
		Order order =new Order();
		Customer customer = customerRepository.findById(customerId)
		        .orElseThrow(() -> new RuntimeException("Customer not found"));

		order.setCustomer(customer);
		if (request.getPaymentMethod() == null) {
		    throw new RuntimeException("Please select a payment method");
		}
		order.setPaymentMethod(request.getPaymentMethod());
		    order.setFullName(request.getFullName());
		    order.setMobile(request.getMobile());
	        order.setStreet(request.getStreet());
	        order.setCity(request.getCity());
	        order.setState(request.getState());
	        order.setPinCode(request.getPinCode());
	        BigDecimal totalPrice=BigDecimal.ZERO;
	        for(OrderItemRequestDTO itemRequest:request.getItems()) {
	        	if(itemRequest.getQuantity()==null||itemRequest.getQuantity()<=0) {
	        		throw new RuntimeException("Invalid quantity");
	        	}
	        	Product product=productRepository.findById(itemRequest.getProductId())
	        			.orElseThrow(()->new RuntimeException("Product not found"));
	        	if(product.getStockQuantity()==null||product.getStockQuantity()<itemRequest.getQuantity()) {
	        		throw new RuntimeException("Insufficient stock");
	        	}
	        	OrderItem orderItem=new OrderItem();
	        	orderItem.setOrder(order);
	        	orderItem.setProduct(product);
	        	orderItem.setQuantity(itemRequest.getQuantity());
	        	BigDecimal unitPrice=product.getPrice();
	        	BigDecimal subTotal=unitPrice.multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
	        	orderItem.setUnitPrice(unitPrice);
	        	orderItem.setSubTotal(subTotal);
	        	totalPrice=totalPrice.add(subTotal);
	        	product.setStockQuantity(product.getStockQuantity()-itemRequest.getQuantity());
	        	order.getOrderItems().add(orderItem);
	        	
	        }
	        order.setTotalPrice(totalPrice);
	        return orderRepository.save(order);
		
	}
	@Transactional
	public List<OrderHistoryResponseDTO> getMyOrders(Long customerId) {

	    List<Order> orders =
	            orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);

	    List<OrderHistoryResponseDTO> orderHistory = new ArrayList<>();

	    for (Order order : orders) {

	        OrderHistoryResponseDTO orderDTO = new OrderHistoryResponseDTO();

	        orderDTO.setOrderId(order.getId());
	        orderDTO.setTotalPrice(order.getTotalPrice());
	        orderDTO.setStatus(order.getStatus());
	        orderDTO.setPaymentMethod(order.getPaymentMethod());
	        orderDTO.setCreatedAt(order.getCreatedAt());

	        List<OrderItemResponseDTO> items = new ArrayList<>();

	        for (OrderItem orderItem : order.getOrderItems()) {

	            OrderItemResponseDTO itemDTO = new OrderItemResponseDTO();

	            itemDTO.setProductName(orderItem.getProduct().getName());
	            itemDTO.setProductImage(orderItem.getProduct().getImage());
	            itemDTO.setQuantity(orderItem.getQuantity());
	            itemDTO.setUnitPrice(orderItem.getUnitPrice());
	            itemDTO.setSubTotal(orderItem.getSubTotal());

	            items.add(itemDTO);
	        }

	        orderDTO.setItems(items);

	        orderHistory.add(orderDTO);
	    }

	    return orderHistory;
	}
	
	@Transactional
	public OrderTrackingResponseDTO getOrderTracking(Long orderId, Long customerId) {

	    Order order = orderRepository.findByIdAndCustomerId(orderId, customerId)
	            .orElseThrow(() -> new RuntimeException("Order not found"));

	    OrderTrackingResponseDTO response = new OrderTrackingResponseDTO();

	    response.setOrderId(order.getId());
	    response.setStatus(order.getStatus());
	    response.setCreatedAt(order.getCreatedAt());

	    return response;
	}
	public Order placeCodOrder(OrderRequestDTO request, Long customerId) {

	    if (request.getPaymentMethod() != PaymentMethod.COD) {
	        throw new RuntimeException("Invalid payment method for COD order");
	    }

	    return placeOrder(request, customerId);
	}

@Transactional
public Order placePaidOrder(
        OrderRequestDTO request,
        Long customerId,
        String razorpayOrderId,
        String razorpayPaymentId) {

    // Create the order using existing order-placement logic
    Order order = placeOrder(request, customerId);

    // Attach Razorpay payment details
    order.setRazorpayOrderId(razorpayOrderId);
    order.setRazorpayPaymentId(razorpayPaymentId);

    return orderRepository.save(order);
}
@Transactional
public Order cancelOrder(Long orderId, Long customerId) {

    // Find the order belonging to this customer
    Order order = orderRepository
            .findByIdAndCustomerId(orderId, customerId)
            .orElseThrow(() -> new RuntimeException("Order not found"));

    // Allow cancellation only for PLACED or CONFIRMED orders
    if (order.getStatus() != OrderStatus.PLACED &&
        order.getStatus() != OrderStatus.CONFIRMED) {

        throw new RuntimeException(
                "This order cannot be cancelled"
        );
    }

    // Restore product stock
    for (OrderItem item : order.getOrderItems()) {

        Product product = item.getProduct();

        product.setStockQuantity(
                product.getStockQuantity() + item.getQuantity()
        );
    }

    // Update order status
    order.setStatus(OrderStatus.CANCELLED);

    return orderRepository.save(order);
}


	

}
