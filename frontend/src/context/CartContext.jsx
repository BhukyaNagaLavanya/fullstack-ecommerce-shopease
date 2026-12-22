import {useState,useContext,createContext,useEffect} from "react";
import { useAuth } from "./AuthContext";
import API_BASE_URL from "../config/api";

const CartContext=createContext(null);
const API_URL=`${API_BASE_URL}/api/cart`;

// Get the latest CSRF token
async function getCsrfToken(){
    const response=await fetch("${API_BASE_URL}/api/customers/csrf",
    {
        method:"GET",
        credentials:"include"
    }
      );
      if(!response.ok){
        throw new Error("Failed to get CSRF token");
      }
      const cookie=document.cookie.split("; ")
      .find(row=>row.startsWith("XSRF-TOKEN="));
      if(!cookie){
        throw new Error("CSRF token not found");
      }
      return decodeURIComponent(cookie.split("=")[1]);
}
// Send POST, PUT and DELETE requests
async function sendCartRequest(url,method,body=null){
    const csrfToken=await getCsrfToken();
    const options={
        method,
        credentials:"include",
        headers:{
            "X-XSRF-TOKEN":csrfToken
        }
    }
    if(body!==null){
        options.headers["Content-Type"]="application/json";
        options.body=JSON.stringify(body);
    }
    const response=await fetch(url,options);
    if(!response.ok)
        throw new Error("Cart operation failed: "+response.status);
    return response;
}

export function CartProvider({children}){
    const{customer,loading}=useAuth();
   // Store all cart products
    const [cartItems, setCartItems] = useState([]);


    // Load the logged-in customer's cart from backend
    const fetchCart=async()=>{
        try{
            const response=await fetch(API_URL,{
                method:"GET",
                credentials:"include"
            });
            if(!response.ok)
                 throw new Error("Failed to fetch cart");
             const data=await response.json();
             setCartItems(data);   

        }
        catch(error){
            console.error("Cart loading failed:",error);
            setCartItems([]);
        }
    }
    // Check authentication before loading cart
    useEffect(()=>{
     if(loading)
        return;
    if(customer)
        fetchCart();
    else{
        setCartItems([]);
    }
    },[loading,customer?.id]);
    // Add product to cart
    const addToCart = async(product) => {
       try{
            await sendCartRequest(`${API_URL}/items`,"POST",
                {
                    productId:product.id
                }
            );
            await fetchCart();
       }
       catch (error) {

            console.error("Add to cart failed:", error);
            throw error;
        }
    };

    // Update product quantity
    const updateQuantity = async(cartItemId, change) => {
        try{
            const item=cartItems.find(
                item=>item.id===cartItemId
            );
            if(!item)
                return;
            const newQuantity=item.quantity+change;
            if(newQuantity<=0){
                await removeFromCart(cartItemId);
                return;
            }
            await sendCartRequest(`${API_URL}/items/${cartItemId}`,"PUT",
                {
                    quantity:newQuantity
                }
            );
            await fetchCart();
        }
        catch (error) {

            console.error("Quantity update failed:", error);
            throw error;
        }
    };

    // // Remove one product from cart
    const removeFromCart =async (cartItemId) => {

        try{
           
            await sendCartRequest(
                `${API_URL}/items/${cartItemId}`,
                "DELETE"
            );

            await fetchCart();
        }
        catch (error) {

            console.error("Remove cart item failed:", error);
            throw error;
        }
    };

    // Empty the entire cart
    const clearCart = async() => {
        try{
        await sendCartRequest(
                API_URL,
                "DELETE"
            );

            setCartItems([]);
        }
        catch (error) {

            console.error("Clear cart failed:", error);
            throw error;
        }
    };
    // Clear only React cart state during logout
const clearCartState = () => {
    setCartItems([]);
};

    // Calculate total quantity of products
    const cartCount = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
    );
    return(
        <CartContext.Provider
        value={{
            cartItems,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart,
            cartCount,
            clearCartState
        }}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart(){
    const context=useContext(CartContext);
    if(context===null){
        throw new Error("useCart must be inside CartProvider");
    }
    return context;
}