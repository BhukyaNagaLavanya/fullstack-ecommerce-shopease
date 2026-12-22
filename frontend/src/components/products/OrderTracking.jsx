
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import "./OrderTracking.css";
import API_BASE_URL from "../../config/api";

function OrderTracking() {

    const { orderId } = useParams();
    const navigate = useNavigate();

    const [tracking, setTracking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchTracking = async () => {

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/orders/${orderId}/tracking`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );
                

                if (!response.ok) {
                    throw new Error("Unable to fetch tracking details");
                }

                const data = await response.json();

                setTracking(data);

            } catch (error) {

                console.error("Tracking failed:", error);
                setError("Unable to load order tracking details.");

            } finally {

                setLoading(false);

            }
        };

        fetchTracking();

    }, [orderId]);

    if (loading) {
        return <h2>Loading tracking details...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    const steps = [
        "PLACED",
        "CONFIRMED",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED"
    ];

    const currentStep = steps.indexOf(tracking.status);

    return (
        <section className="order-tracking-page">

            <button onClick={() => navigate("/my-orders")}>
                <ArrowLeft size={18} />
                Back to My Orders
            </button>

            <h2>Track Your Order</h2>

            <h3>Order #{tracking.orderId}</h3>

            <p>
                Ordered on:{" "}
                {new Date(tracking.createdAt).toLocaleDateString()}
            </p>
             
            {tracking.status === "CANCELLED" ? (
    <div className="cancelled-message">
        <h3>Order Cancelled</h3>
        <p>This order has been cancelled.</p>
    </div>
) : (
    <div className="tracking-timeline">
        {steps.map((step, index) => {
            const completed = currentStep >= index;

            return (
                <div
                    className={`tracking-step ${completed ? "completed" : ""}`}
                    key={step}
                >
                    <div className={completed ? "tracking-icon completed" : "tracking-icon"}>
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <h4>{step.replaceAll("_", " ")}</h4>
                        <p>{completed ? "Completed" : "Pending"}</p>
                    </div>
                </div>
            );
        })}
    </div>
)}

            {tracking.status === "CANCELLED" && (
                <h3>Your order has been cancelled.</h3>
            )}

        </section>
    );
}

export default OrderTracking;
