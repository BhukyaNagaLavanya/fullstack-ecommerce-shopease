
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, XCircle } from "lucide-react";
import "./MyOrders.css";
import API_BASE_URL from "../../config/api";

function getCookie(name) {
  const cookies = document.cookie.split("; ");

  const cookie = cookies.find((item) =>
    item.startsWith(`${name}=`)
  );

  return cookie ? decodeURIComponent(cookie.split("=")[1]) : null;
}

async function getCsrfToken() {
  const response = await fetch(
    `${API_BASE_URL}/api/customers/csrf`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Unable to get security token");
  }

  const token = getCookie("XSRF-TOKEN");

  if (!token) {
    throw new Error("CSRF token not found");
  }

  return token;
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/orders/my-orders`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch your orders");
        }

        const data = await response.json();
        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}?`
    );

    if (!confirmed) return;

    try {
      setCancellingOrderId(orderId);
      setCancelError("");

      const csrfToken = await getCsrfToken();

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
          headers: {
            "X-XSRF-TOKEN": csrfToken,
          },
          credentials: "include",
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to cancel order");
      }

      const result = await response.json();

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderId === orderId
            ? { ...order, status: result.status }
            : order
        )
      );
    } catch (error) {
      console.error("Cancellation error:", error);
      setCancelError(error.message);
    } finally {
      setCancellingOrderId(null);
    }
  };

  if (loading) return <h2>Loading your orders...</h2>;

  if (error) return <h2>{error}</h2>;

  if (orders.length === 0) {
    return (
      <section className="my-orders-page">
        <h2>My Orders</h2>
        <p>You haven't placed any orders yet.</p>

        <button
          className="back-shopping-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to Shopping
        </button>
      </section>
    );
  }

  return (
    <section className="my-orders-page">
      <h2>My Orders</h2>

      <button
        className="back-shopping-button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} />
        Back to Shopping
      </button>

      {orders.map((order) => (
        <div className="order-card" key={order.orderId}>
          <div className="order-header">
            <h3>Order #{order.orderId}</h3>

            <span>{order.status}</span>

            <p>
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Payment Method */}
          <div className="order-payment-method">
            <strong>Payment Method: </strong>

            {order.paymentMethod === "COD"
              ? "Cash on Delivery"
              : order.paymentMethod === "ONLINE"
                ? "Online Payment"
                : "Not available"}
          </div>

          {order.items.map((item, index) => (
            <div className="order-product" key={index}>
              <img
                src={item.productImage}
                alt={item.productName}
              />

              <div>
                <h4>{item.productName}</h4>
                <p>Quantity: {item.quantity}</p>
                <p>Price: ₹{item.unitPrice}</p>
                <p>Subtotal: ₹{item.subTotal}</p>
              </div>
            </div>
          ))}

          <div className="order-total">
            <h3>Total: ₹{order.totalPrice}</h3>
          </div>

          {cancelError && cancellingOrderId === null && (
            <p className="cancel-error">{cancelError}</p>
          )}

          <button
            className="track-order-button"
            onClick={() =>
              navigate(`/orders/${order.orderId}/tracking`)
            }
          >
            <Package size={18} />
            Track Order
          </button>

          {(order.status === "PLACED" ||
            order.status === "CONFIRMED") && (
            <button
              className="cancel-order-button"
              onClick={() => handleCancelOrder(order.orderId)}
              disabled={cancellingOrderId === order.orderId}
            >
              <XCircle size={18} />

              {cancellingOrderId === order.orderId
                ? "Cancelling..."
                : "Cancel Order"}
            </button>
          )}
        </div>
      ))}
    </section>
  );
}

export default MyOrders;
