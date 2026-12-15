
import { useLocation, useNavigate } from "react-router-dom";

function ProductCard({ product }) {

    const navigate = useNavigate();
    const location = useLocation();

    const handleProductClick = () => {

        const slug = product.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        navigate(`/product/${slug}/p/${product.id}`, {
            state: {
                from: location.pathname + location.search
            }
        });
    };

    return (

        <div
            className="product-card"
            onClick={handleProductClick}
        >

            <img
                src={product.image}
                alt={product.name}
            />

            <div className="product-info">

                <p className="product-name">
                    {product.name}
                </p>

                <h3>₹{product.price}</h3>

                <p className="original-price">
                    ₹{product.originalPrice}
                </p>

                <p className="product-rating">
                    ⭐{product.rating}
                </p>

                <p className="delivery-text">
                    Free Delivery
                </p>

            </div>

        </div>

    );
}

export default ProductCard;
