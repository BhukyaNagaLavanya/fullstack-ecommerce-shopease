package com.shopease.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shopease.demo.entity.Cart;

public interface CartRepository extends JpaRepository<Cart,Long>{
	Optional<Cart> findByCustomerId(Long customerId);

}
