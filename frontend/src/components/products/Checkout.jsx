
import "./Checkout.css";
import { useState } from "react";
import OrderConfirmation from "./OrderConfirmation";
import { useCart } from "../../context/CartContext";
import { useLocation, useNavigate } from "react-router-dom";
import API_BASE_URL from "../../config/api";

// Read a cookie by its name
function getCookie(name) {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        const [cookieName, ...cookieValue] = cookie.trim().split("=");

        if (cookieName === name) {
            return decodeURIComponent(cookieValue.join("="));
        }
    }

    return null;
}

// Get CSRF token
async function getCsrfToken() {
    const response = await fetch(
        `${API_BASE_URL}/api/customers/csrf`,
        {
            method: "GET",
            credentials: "include"
        }
    );
    

    if (!response.ok) {
        throw new Error("Unable to get CSRF token");
    }

    const csrfToken = getCookie("XSRF-TOKEN");

    if (!csrfToken) {
        throw new Error("CSRF token cookie not found");
    }

    return csrfToken;
}

// Load Razorpay Checkout script
function loadRazorpayScript() {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
}

function Checkout() {

    const { cartItems, clearCart } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    const buyNowProduct = location.state?.buyNowProduct;

    const checkoutItems = buyNowProduct
        ? [{ ...buyNowProduct, quantity: 1 }]
        : cartItems;

    const [address, setAddress] = useState({
        fullName: "",
        mobile: "",
        street: "",
        city: "",
        state: "",
        pinCode: ""
    });

    const [paymentMethod, setPaymentMethod] = useState("ONLINE");

    const [errors, setErrors] = useState({});
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [orderError, setOrderError] = useState("");
    const [orderDetails, setOrderDetails] = useState(null);

    const handleAddressChange = (event) => {
        const { name, value } = event.target;

        setAddress((previousAddress) => ({
            ...previousAddress,
            [name]: value
        }));
    };

    const validateAddress = () => {
        const newErrors = {};

        if (!address.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        }

        if (!address.street.trim()) {
            newErrors.street = "Street address is required";
        }

        if (!address.city.trim()) {
            newErrors.city = "City is required";
        }

        if (!address.state.trim()) {
            newErrors.state = "State is required";
        }

        if (!/^[0-9]{10}$/.test(address.mobile)) {
            newErrors.mobile = "Enter a valid 10-digit mobile number";
        }

        if (!/^[0-9]{6}$/.test(address.pinCode)) {
            newErrors.pinCode = "Enter a valid 6-digit PIN code";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Common order data
    const createOrderData = () => ({
        fullName: address.fullName,
        mobile: address.mobile,
        street: address.street,
        city: address.city,
        state: address.state,
        pinCode: address.pinCode,
        paymentMethod: paymentMethod,
        items: checkoutItems.map((item) => ({
            productId: buyNowProduct ? item.id : item.productId,
            quantity: item.quantity
        }))
    });

    // COD order placement
    const placeCodOrder = async (orderData) => {

        const csrfToken = await getCsrfToken();

        const response = await fetch(
            `${API_BASE_URL}/api/orders`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-XSRF-TOKEN": csrfToken
                },
                credentials: "include",
                body: JSON.stringify({
                    ...orderData,
                    paymentMethod: "COD"
                })
            }
        );

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage || "Unable to place COD order");
        }

        const orderResult = await response.json();

        setOrderDetails(orderResult);
        setOrderPlaced(true);
        setIsPlacingOrder(false);
    };

    // Online Razorpay payment
    const placeOnlineOrder = async (orderData) => {

        // Step 1: Load Razorpay Checkout
        const scriptLoaded = await loadRazorpayScript();

        if (!scriptLoaded) {
            throw new Error("Unable to load Razorpay. Please try again.");
        }

        // Step 2: Get CSRF token
        const csrfToken = await getCsrfToken();

        // Step 3: Create Razorpay order
        const response = await fetch(
            `${API_BASE_URL}/api/payments/create-order`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-XSRF-TOKEN": csrfToken
                },
                credentials: "include",
                body: JSON.stringify({
                    ...orderData,
                    paymentMethod: "ONLINE"
                })
            }
        );

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage || "Unable to create payment order");
        }

        const paymentData = await response.json();

        // Step 4: Configure Razorpay Checkout
        const options = {
            key: paymentData.keyId,
            amount: paymentData.amount,
            currency: paymentData.currency,
            name: "ShopEase",
            description: "Purchase from ShopEase",
            order_id: paymentData.razorpayOrderId,

            handler: async function (razorpayResponse) {

                try {

                    // Step 5: Get CSRF token again
                    const verifyCsrfToken = await getCsrfToken();

                    // Step 6: Verify payment with backend
                    const verifyResponse = await fetch(
                        `${API_BASE_URL}/api/payments/verify`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "X-XSRF-TOKEN": verifyCsrfToken
                            },
                            credentials: "include",
                            body: JSON.stringify({
                                razorpayOrderId: razorpayResponse.razorpay_order_id,
                                razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                                razorpaySignature: razorpayResponse.razorpay_signature
                            })
                        }
                    );

                    if (!verifyResponse.ok) {
                        const errorMessage = await verifyResponse.text();
                        throw new Error(errorMessage || "Payment verification failed");
                    }

                    const orderResult = await verifyResponse.json();

                    setOrderDetails(orderResult);
                    setOrderPlaced(true);

                } catch (error) {
                    console.error("Payment verification error:", error);

                    setOrderError(
                        error.message ||
                        "Payment verification failed. Please contact support if money was deducted."
                    );
                } finally {
                    setIsPlacingOrder(false);
                }
            },

            prefill: {
                name: address.fullName,
                contact: address.mobile
            },

            notes: {
                address: `${address.street}, ${address.city}, ${address.state} - ${address.pinCode}`
            },

            theme: {
                color: "#9f2089"
            },

            modal: {
                ondismiss: function () {
                    setIsPlacingOrder(false);
                }
            }
        };

        // Step 7: Open Razorpay Checkout
        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", function (response) {
            setOrderError(
                response.error.description || "Payment failed. Please try again."
            );

            setIsPlacingOrder(false);
        });

        razorpay.open();
    };

    // Main place order handler
    const handlePlaceOrder = async () => {

        if (!validateAddress()) {
            return;
        }

        if (checkoutItems.length === 0) {
            setOrderError("Your cart is empty.");
            return;
        }

        setIsPlacingOrder(true);
        setOrderError("");

        const orderData = createOrderData();

        try {

            if (paymentMethod === "COD") {
                await placeCodOrder(orderData);
            } else {
                await placeOnlineOrder(orderData);
            }

        } catch (error) {
            console.error("Order placement error:", error);

            setOrderError(
                error.message || "Something went wrong. Please try again."
            );

            setIsPlacingOrder(false);
        }
    };

    // Calculate display total
    const totalPrice = checkoutItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    if (orderPlaced) {
        return (
            <OrderConfirmation
                cartItems={checkoutItems}
                address={address}
                totalPrice={orderDetails.totalPrice}
                orderId={orderDetails.orderId}
                onContinueShopping={() => {

                    if (!buyNowProduct) {
                        clearCart();
                    }

                    navigate("/");
                }}
            />
        );
    }

    return (
        <section className="checkout-page">

            <button
                className="back-to-cart-button"
                onClick={() => {
                    if (buyNowProduct) {
                        navigate("/");
                    } else {
                        navigate("/cart");
                    }
                }}
            >
                {buyNowProduct
                    ? "← Back to Products"
                    : "← Back to Cart"}
            </button>

            <h2>Checkout</h2>

            <div className="checkout-container">

                {/* Delivery Address */}
                <div className="delivery-address">

                    <h3>Delivery Address</h3>

                    <input
                        type="text"
                        placeholder="Full Name"
                        name="fullName"
                        value={address.fullName}
                        onChange={handleAddressChange}
                    />
                    {errors.fullName && (
                        <p className="error-message">{errors.fullName}</p>
                    )}

                    <input
                        type="tel"
                        placeholder="Mobile Number"
                        name="mobile"
                        value={address.mobile}
                        onChange={handleAddressChange}
                    />
                    {errors.mobile && (
                        <p className="error-message">{errors.mobile}</p>
                    )}

                    <input
                        type="text"
                        name="street"
                        placeholder="House No, Street"
                        value={address.street}
                        onChange={handleAddressChange}
                    />
                    {errors.street && (
                        <p className="error-message">{errors.street}</p>
                    )}

                    <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={address.city}
                        onChange={handleAddressChange}
                    />
                    {errors.city && (
                        <p className="error-message">{errors.city}</p>
                    )}

                    <input
                        type="text"
                        name="state"
                        placeholder="State"
                        value={address.state}
                        onChange={handleAddressChange}
                    />
                    {errors.state && (
                        <p className="error-message">{errors.state}</p>
                    )}

                    <input
                        type="text"
                        name="pinCode"
                        placeholder="PIN Code"
                        value={address.pinCode}
                        onChange={handleAddressChange}
                    />
                    {errors.pinCode && (
                        <p className="error-message">{errors.pinCode}</p>
                    )}

                </div>

                {/* Order Summary */}
                <div className="checkout-summary">

                    <h3>Order Summary</h3>

                    {checkoutItems.map((item) => (
                        <div className="checkout-item" key={item.id}>

                            <img src={item.image} alt={item.name} />

                            <div>
                                <p>{item.name}</p>
                                <p>₹{item.price} × {item.quantity}</p>
                            </div>

                        </div>
                    ))}

                    <h3>Total: ₹{totalPrice}</h3>

                    {/* Payment Method */}
                    <div className="payment-method-section">

                        <h3>Select Payment Method</h3>

                        <label>
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="ONLINE"
                                checked={paymentMethod === "ONLINE"}
                                onChange={(event) =>
                                    setPaymentMethod(event.target.value)
                                }
                                disabled={isPlacingOrder}
                            />
                            Online Payment (Razorpay)
                        </label>

                        <label>
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="COD"
                                checked={paymentMethod === "COD"}
                                onChange={(event) =>
                                    setPaymentMethod(event.target.value)
                                }
                                disabled={isPlacingOrder}
                            />
                            Cash on Delivery
                        </label>

                    </div>

                    <button
                        onClick={handlePlaceOrder}
                        disabled={isPlacingOrder}
                    >
                        {isPlacingOrder
                            ? "Processing..."
                            : paymentMethod === "COD"
                                ? "Place Order"
                                : "Pay Now"}
                    </button>

                    {orderError && (
                        <p className="backend-error">{orderError}</p>
                    )}

                </div>

            </div>

        </section>
    );
}

export default Checkout;
