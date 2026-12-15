package com.shopease.demo.dto;

import java.util.List;

import com.shopease.demo.entity.PaymentMethod;

public class OrderRequestDTO {
	private String fullName;
	private String mobile;
	private String pinCode;
	private String street;
	private String city;
	private String state;
	
	private List<OrderItemRequestDTO> items;
	
	private PaymentMethod paymentMethod;
	
	public List<OrderItemRequestDTO> getItems() {
		return items;
	}
	public void setItems(List<OrderItemRequestDTO> items) {
		this.items = items;
	}
	public String getCity() {
		return city;
	}
	public void setCity(String city) {
		this.city = city;
	}
	public String getFullName() {
		return fullName;
	}
	public void setFullName(String fullName) {
		this.fullName = fullName;
	}
	public String getMobile() {
		return mobile;
	}
	public void setMobile(String mobile) {
		this.mobile = mobile;
	}
	public String getPinCode() {
		return pinCode;
	}
	public void setPinCode(String pinCode) {
		this.pinCode = pinCode;
	}
	public String getStreet() {
		return street;
	}
	public void setStreet(String street) {
		this.street = street;
	}
	public String getState() {
		return state;
	}
	public void setState(String state) {
		this.state = state;
	}
	public PaymentMethod getPaymentMethod() {
	    return paymentMethod;
	}

	public void setPaymentMethod(PaymentMethod paymentMethod) {
	    this.paymentMethod = paymentMethod;
	}


}
