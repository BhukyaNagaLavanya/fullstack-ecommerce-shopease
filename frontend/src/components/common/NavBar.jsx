
import {
    Search,
    User,
    Heart,
    ShoppingCart,
    LogOut,
    Package,
    X
} from "lucide-react";

import "../../App.css";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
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

function NavBar() {

    const navigate = useNavigate();
    const location = useLocation();

    const [searchInput, setSearchInput] = useState("");

    const { cartCount, clearCartState } = useCart();
    const { customer, loading, setCustomer } = useAuth();

    const [logoutLoading, setLogoutLoading] = useState(false);

    // Keep input synchronized with the URL
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setSearchInput(params.get("search") || "");
    }, [location.search]);

    // Navigate to the separate search results page
    const handleSearch = (event) => {
        event.preventDefault();

        const searchValue = searchInput.trim();

        if (!searchValue) {
            navigate("/");
            return;
        }

        navigate(
            `/search?search=${encodeURIComponent(searchValue)}`
        );
    };

    // Clear only the input text
    const handleClearSearch = () => {
        setSearchInput("");
    };

    // Logout
    const handleLogout = async () => {

        setLogoutLoading(true);

        try {
            const csrfToken = await getCsrfToken();

            const response = await fetch(
                `${API_BASE_URL}/api/customers/logout`,
                {
                    method: "POST",
                    headers: {
                        "X-XSRF-TOKEN": csrfToken
                    },
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            setCustomer(null);
            clearCartState();

            await getCsrfToken();

            navigate("/");
        }
        catch (error) {
            console.error("Logout error: ", error.message);
            alert(error.message || "Unable to logout");
        }
        finally {
            setLogoutLoading(false);
        }
    };

    return (
        <header className="navbar">

            <div
                className="logo"
                onClick={() => navigate("/")}
            >
                ShopEase
            </div>

            {/* Navbar Search */}
            <form
                className="search-container"
                onSubmit={handleSearch}
            >

                {/* Decorative search icon */}
                <span className="search-button">
                    <Search size={20} />
                </span>

                <input
                    type="text"
                    placeholder="Try Saree, Kurti or Search by Product Code"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />

                {searchInput && (
                    <button
                        type="button"
                        className="clear-search-button"
                        onClick={handleClearSearch}
                        aria-label="Clear search"
                    >
                        <X size={18} />
                    </button>
                )}

            </form>

            <div className="nav-menu">

                <div
                    className="nav-item"
                    onClick={() => {
                        if (!loading && !logoutLoading) {
                            if (customer) {
                                navigate("/profile");
                            } else {
                                navigate("/signup");
                            }
                        }
                    }}
                    style={{ cursor: "pointer" }}
                >
                    <User size={22} />
                    <span>
                        {loading
                            ? "Checking..."
                            : customer
                                ? "Profile"
                                : "Signup /Login"}
                    </span>
                </div>

                {customer && (
                    <div
                        className="nav-item"
                        onClick={() => navigate("/my-orders")}
                    >
                        <Package size={22} />
                        <span>My Orders</span>
                    </div>
                )}

                <div className="nav-item">
                    <Heart size={22} />
                    <span>Wishlist</span>
                </div>

                <div
                    className="nav-item"
                    onClick={() => navigate("/cart")}
                >
                    <ShoppingCart size={22} />
                    <span>Cart ({cartCount})</span>
                </div>

                {customer && (
                    <div
                        className="nav-item"
                        onClick={handleLogout}
                        style={{
                            cursor: logoutLoading ? "not-allowed" : "pointer"
                        }}
                    >
                        <LogOut size={22} />
                        <span>
                            {logoutLoading
                                ? "Logging out..."
                                : "Logout"}
                        </span>
                    </div>
                )}

            </div>

        </header>
    );
}

export default NavBar;
