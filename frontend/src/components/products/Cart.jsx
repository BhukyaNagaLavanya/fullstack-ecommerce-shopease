import "./Cart.css"
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";
function Cart(){

    const {cartItems,updateQuantity,removeFromCart}=useCart();
    const navigate=useNavigate();
    const totalPrice=cartItems.reduce((total,item)=>total+item.price*item.quantity,0);

    if(cartItems.length===0){
        return(
            <section className="cart-page">
                <h2>Your Cart is Empty</h2>
                <p>Add some products to your cart!</p>
                <button onClick={()=>navigate("/")}>Continue Shopping</button>
            </section>
        )
    }

    return(
        <section className="cart-page">
            <h2>My Shopping Cart</h2>
            <div className="cart-container">
    <div className="cart-products">
     {cartItems.map((item)=>(
      <div className="cart-item" key={item.id}>
        <img src={item.image} alt={item.name}/>
        <div className="cart-item-info">
            <h3>{item.name}</h3>
            <p>₹{item.price}</p>
            <div className="quantity-controls">
                <button onClick={()=>updateQuantity(item.id,-1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={()=>updateQuantity(item.id,1)}>+</button>
            </div>
            <button className="remove-button" onClick={()=>removeFromCart(item.id)}>Remove</button>
        </div>

      </div>       
                    ))}

                </div>
                <div className="cart-summary">
                    <h3>Price Details</h3>
                    <p>Total Items:{cartItems.reduce((total,item)=>total+item.quantity,0)}</p>
                    <p>Total Price: ₹{totalPrice}</p>
                    <button className="checkout-button" onClick={()=>navigate("/checkout")}>Proceed to Checkout</button>
                </div>
            </div>
            <button className="continue-button" onClick={()=>navigate("/")}>Continue Shopping</button>

        </section>
    )

}
export default Cart;