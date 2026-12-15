package com.shopease.demo.dto;

public class RazorpayOrderResponseDTO {
	    private String razorpayOrderId;
	    private String keyId;
	    private Integer amount;
	    private String currency;
	    public String getRazorpayOrderId() {
			return razorpayOrderId;
		}
		public void setRazorpayOrderId(String razorpayOrderId) {
			this.razorpayOrderId = razorpayOrderId;
		}
		public String getKeyId() {
			return keyId;
		}
		public void setKeyId(String keyId) {
			this.keyId = keyId;
		}
		public Integer getAmount() {
			return amount;
		}
		public void setAmount(Integer amount) {
			this.amount = amount;
		}
		public String getCurrency() {
			return currency;
		}
		public void setCurrency(String currency) {
			this.currency = currency;
		}
		
}
