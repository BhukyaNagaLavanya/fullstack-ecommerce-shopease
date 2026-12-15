import "./OrderConfirmation.css";
function OrderConfirmation({cartItems,address,totalPrice,onContinueShopping,orderId}){
const deliveryDate=new Date();
deliveryDate.setDate(deliveryDate.getDate()+5);
return(
<section className="order-confirmation">
    <div className="success-icon">✓</div>
     <h2>Order Placed Successfully!</h2>
     <p className="success-message">
        Thank you for shopping with ShopEase.
      </p>
      <div className="order-details">
         <h3>Order Details</h3>
         <p>
          <strong>Order ID:</strong> {orderId}
        </p>
          <p>
          <strong>Estimated Delivery:</strong>{" "}
          {deliveryDate.toDateString()}
        </p>
         <p>
          <strong>Total Amount:</strong> ₹{totalPrice}
        </p>
         <h3>Delivery Address</h3>
          <p>{address.fullName}</p>
        <p>{address.mobile}</p>
        <p>{address.street}, {address.city}</p>
        <p>{address.state} - {address.pinCode}</p>
         <h3>Ordered Products</h3>

        {cartItems.map((item) => (
          <div className="confirmed-item" key={item.id}>
            <img src={item.image} alt={item.name} />

            <div>
              <p>{item.name}</p>
              <p>₹{item.price} × {item.quantity}</p>
            </div>
          </div>
        ))}
       </div>
        <button
        className="continue-shopping-button"
        onClick={onContinueShopping}
      >
        Continue Shopping
      </button>

</section>
)}
export default OrderConfirmation;
