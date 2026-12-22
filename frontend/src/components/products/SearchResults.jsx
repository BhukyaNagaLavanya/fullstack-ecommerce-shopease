
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import ProductCard from "./ProductCard";
import "./ProductListing.css";
import API_BASE_URL from "../../config/api";

// Parent categories and their actual database subcategories
const categoryMappings = [
    {
        id: "women-ethnic",
        category: "Women",
        subcategories: [
            "Sarees",
            "Kurtis",
            "Lehengas",
            "Palazzo Pants",
            "Leggings",
            "Dupattas",
            "Kurtas",
            "Dress Materials",
            "Kurta Sets",
            "Tops & Tunics",
            "Salwars",
            "Blouses",
            "Palazzos",
            "Ethnic Wear"
        ]
    },
    {
        id: "women-western",
        category: "Women",
        subcategories: [
            "Dresses",
            "Jeans",
            "Skirts",
            "Tops",
            "Jumpsuits",
            "Gowns",
            "Shorts & Skirts",
            "Jeans & Jeggings",
            "Plus Size Dresses & Gowns",
            "Plus Size Tops & Tees",
            "Plus Size Bottomwear",
            "Sweaters",
            "Jackets",
            "Coats",
            "Blazers & Waistcoats",
            "Capes, Shrug & Ponchos",
            "New Trends"
        ]
    },
    {
        id: "home-kitchen",
        category: "Home & Kitchen",
        subcategories: [
            "Wall Decor",
            "Storage",
            "Bedsheets",
            "Cookware",
            "Clocks",
            "Lights",
            "Curtains",
            "Carpets",
            "Kitchen Tools",
            "Dinnerware"
        ]
    },
    {
        id: "accessories",
        category: "Accessories",
        subcategories: [
            "Handbags",
            "Watches",
            "Sunglasses",
            "Earrings",
            "Necklaces",
            "Belts",
            "Sling Bags",
            "Bracelets",
            "Rings",
            "Backpacks",
            "Clutches",
            "Jewellery",
            "Accessories"
        ]
    },
    {
        id: "beauty",
        category: "Beauty",
        subcategories: [
            "Lipstick",
            "Face Wash",
            "Nail Polish",
            "Moisturizers",
            "Sunscreen",
            "Shampoo",
            "Conditioner",
            "Hair Oil",
            "Hair Styling",
            "Face Makeup",
            "Eye Makeup",
            "Serums"
        ]
    },
    {
        id: "kids",
        category: "Kids",
        subcategories: [
            "Baby Clothing",
            "Baby Care"
        ]
    },
    {
        id: "men",
        category: "Men",
        subcategories: [
            "Shirts",
            "T-shirts",
            "Polos",
            "Trousers",
            "Trousers & Pants",
            "Jackets",
            "Blazers",
            "Shorts",
            "Track Pants",
            "Sweatshirts",
            "Sweaters",
            "Track Jackets",
            "Blazers & Waistcoats"
        ]
    }
];

// Convert names into URL-friendly slugs
function createSlug(name) {
    return name
        .toLowerCase()
        .trim()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

// Convert URL text into a readable heading
function formatTitle(value) {
    return value
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function SearchResults() {
    const location = useLocation();
    const { slug, categoryId } = useParams();

    const [backendProducts, setBackendProducts] = useState([]);
    const [sortOrder, setSortOrder] = useState("relevance");

    // Read search text from the URL
    const params = new URLSearchParams(location.search);
    const searchText = params.get("search") || "";
    const brandName = params.get("brand") || "";
    const subcategoriesParam = params.get("subcategories");

const selectedSubcategories = subcategoriesParam
    ? subcategoriesParam.split("|")
    : [];

    // Find which parent category the URL belongs to
    const selectedCategory = categoryMappings.find(
        (item) =>
            categoryId === item.id ||
            categoryId?.startsWith(item.id + "-")
    );

    // Extract subcategory slug from the category ID
    const subcategorySlug =
        selectedCategory && categoryId !== selectedCategory.id
            ? categoryId.slice(selectedCategory.id.length + 1)
            : "";

    // Fetch products from Spring Boot backend
    useEffect(() => {
        fetch(`${API_BASE_URL}/api/products`)
            .then((response) => response.json())
            .then((data) => setBackendProducts(data))
            .catch((error) =>
                console.error("Error fetching products:", error)
            );
    }, []);

    // Filter products based on search or selected category
    const filteredProducts = backendProducts.filter((product) => {

    // Original Brands filtering
    if (selectedSubcategories.length > 0) {
        return selectedSubcategories.some(
            (subcategory) =>
                createSlug(subcategory) ===
                createSlug(product.subcategory || "")
        );
    }

    // Category page filtering
    if (categoryId) {
        if (!selectedCategory) {
            return false;
        }

        const matchesCategory =
            product.category?.toLowerCase() ===
            selectedCategory.category.toLowerCase();

        const matchesSubcategoryGroup =
            !selectedCategory.subcategories ||
            selectedCategory.subcategories.some(
                (subcategory) =>
                    createSlug(subcategory) ===
                    createSlug(product.subcategory || "")
            );

        const matchesUrlSubcategory =
            !subcategorySlug ||
            createSlug(product.subcategory || "") === subcategorySlug;

        return (
            matchesCategory &&
            matchesSubcategoryGroup &&
            matchesUrlSubcategory
        );
    }

    // Normal search filtering
    const searchableText = [
        product.name,
        product.category,
        product.subcategory,
        product.description
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

    return searchableText.includes(searchText.trim().toLowerCase());
});
    // Sort filtered products
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortOrder === "price-low") {
            return Number(a.price) - Number(b.price);
        }

        if (sortOrder === "price-high") {
            return Number(b.price) - Number(a.price);
        }

        return 0;
    });

    // Choose heading based on the type of page
    const heading = categoryId
    ? formatTitle(slug || categoryId)
    : brandName
        ? brandName
        : `Results for "${searchText}"`;

    return (
        <section className="search-results-section">

            <div className="search-results-heading">
                <h2>{heading}</h2>
                <p>{filteredProducts.length} Products Found</p>
            </div>

            <div className="search-results-layout">

                <aside className="search-sidebar">

                    <h3>Sort By</h3>

                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                    >
                        <option value="relevance">Relevance</option>
                        <option value="price-low">
                            Price: Low to High
                        </option>
                        <option value="price-high">
                            Price: High to Low
                        </option>
                    </select>

                    <div className="filter-group">
                        <h3>Category</h3>
                        <p>Category filters coming next</p>
                    </div>

                    <div className="filter-group">
                        <h3>Price</h3>
                        <p>Price filters coming next</p>
                    </div>

                    <div className="filter-group">
                        <h3>Rating</h3>
                        <p>Rating filters coming next</p>
                    </div>

                </aside>

                <div className="search-products">
                    <div className="product-grid">

                        {sortedProducts.length > 0 ? (
                            sortedProducts.map((product) => (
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
                </div>

            </div>

        </section>
    );
}

export default SearchResults;
