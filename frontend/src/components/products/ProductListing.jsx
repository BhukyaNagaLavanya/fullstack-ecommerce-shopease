
import { useState, useEffect } from 'react';
import "./ProductListing.css";
import ProductCard from './ProductCard';
import API_BASE_URL from '../../config/api';

function ProductListing() {

    const [backendProducts, setBackendProducts] = useState([]);
    // Fetch all products from backend
    useEffect(() => {
        fetch(`${API_BASE_URL}/api/products`)
            .then((response) => response.json())
            .then((data) => {
                setBackendProducts(data);
                console.log("Products from backend: ", data);
            })
            .catch((error) => {
                console.log("Error fetching products: ", error);
            });
    }, []);

    return (
        <section className="product-section">

            <h2>Products For You</h2>

            <div className="product-grid">

                {backendProducts.length > 0 ? (

                    backendProducts.map((product) => (

                        <ProductCard
                            key={product.id}
                            product={product}
                        />

                    ))

                ) : (

                    <p className="no-products">
                        No products found.
                    </p>

                )}

            </div>

        </section>
    );
}

export default ProductListing;
