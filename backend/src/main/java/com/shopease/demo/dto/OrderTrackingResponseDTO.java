package com.shopease.demo.dto;

import java.time.LocalDateTime;

import com.shopease.demo.entity.OrderStatus;

public class OrderTrackingResponseDTO {
	 private Long orderId;
	    private OrderStatus status;
	    private LocalDateTime createdAt;
		public Long getOrderId() {
			return orderId;
		}
		public void setOrderId(Long orderId) {
			this.orderId = orderId;
		}
		public OrderStatus getStatus() {
			return status;
		}
		public void setStatus(OrderStatus status) {
			this.status = status;
		}
		public LocalDateTime getCreatedAt() {
			return createdAt;
		}
		public void setCreatedAt(LocalDateTime createdAt) {
			this.createdAt = createdAt;
		}


}
