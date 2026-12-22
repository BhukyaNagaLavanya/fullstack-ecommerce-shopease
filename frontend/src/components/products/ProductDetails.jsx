
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";

import "./ProductDetails.css";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import API_BASE_URL from "../../config/api";

function ProductDetails() {

    const { id } = useParams();

    const navigate = useNavigate();
    const location = useLocation();

    const { addToCart } = useCart();
    const { customer, loading: authLoading } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch individual product using ID from URL
    useEffect(() => {

        setLoading(true);
        setError("");

        fetch(`${API_BASE_URL}/api/products/${id}`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Product not found");
                }

                return response.json();
            })
            .then((data) => {
                setProduct(data);
            })
            .catch((error) => {
                console.error("Error fetching product:", error);
                setError("Unable to load product details.");
            })
            .finally(() => {
                setLoading(false);
            });

    }, [id]);
    

    // Go back to previous page
    const handleBack = () => {

        if (location.state?.from) {
            navigate(location.state.from);
        } else {
            navigate("/");
        }

    };

    // Add product to cart
    const handleAddToCart = async () => {

        if (authLoading) return;

        if (!customer) {
            navigate("/signup");
            return;
        }

        try {
            await addToCart(product);
            alert("Product added successfully!");
        } catch (error) {
            console.error("Error adding product to cart:", error);
            alert("Unable to add product to cart.");
        }

    };

    // Buy Now
    const handleBuyNow = () => {

        if (authLoading) return;

        if (!customer) {
            navigate("/signup");
            return;
        }

        navigate("/checkout", {
            state: {
                buyNowProduct: product
            }
        });

    };

    // Loading state
    if (loading) {
        return (
            <section className="product-details-page">
                <p>Loading product details...</p>
            </section>
        );
    }

    // Error state
    if (error || !product) {
        return (
            <section className="product-details-page">
                <button className="back-button" onClick={handleBack}>
                    ← Back
                </button>

                <p>{error || "Product not found."}</p>
            </section>
        );
    }

    const discount = product.originalPrice > 0
        ? Math.round(
            ((product.originalPrice - product.price) /
                product.originalPrice) * 100
        )
        : 0;

    return (

        <section className="product-details-page">

            <button className="back-button" onClick={handleBack}>
                ← Back to Products
            </button>

            <div className="product-details-container">

                <div className="details-image">
                    <img src={product.image} alt={product.name} />
                </div>

                <div className="details-info">

                    <p className="details-category">
                        {product.category}
                    </p>

                    <h1>{product.name}</h1>

                    <p className="details-rating">
                        ⭐ {product.rating} Rating
                    </p>

                    <div className="details-price">

                        <h2>₹{product.price}</h2>

                        <p>₹{product.originalPrice}</p>

                        {discount > 0 && (
                            <span>{discount}% OFF</span>
                        )}

                    </div>

                    <p className="details-description">
                        {product.description}
                    </p>

                    <p className="details-delivery">
                        Free Delivery Available
                    </p>

                </div>

                <div className="cart-actions">

                    <button
                        className="add-to-cart-button"
                        onClick={handleAddToCart}
                        disabled={authLoading}
                    >
                        Add to Cart
                    </button>

                    <button
                        className="add-to-cart-button"
                        onClick={handleBuyNow}
                        disabled={authLoading}
                    >
                        Buy Now
                    </button>

                </div>

            </div>

        </section>

    );

}

export default ProductDetails;
