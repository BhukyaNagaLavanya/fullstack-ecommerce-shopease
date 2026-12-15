package com.shopease.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.demo.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem,Long> {

}
