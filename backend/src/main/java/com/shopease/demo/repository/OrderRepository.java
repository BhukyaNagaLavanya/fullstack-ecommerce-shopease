package com.shopease.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.demo.entity.Order;

public interface OrderRepository extends JpaRepository<Order,Long> {
 List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
 Optional<Order> findByIdAndCustomerId(Long orderId, Long customerId);
}
