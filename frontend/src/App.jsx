
import './App.css';

import {
    BrowserRouter,
    Routes,
    Route,
    Outlet
} from "react-router-dom";

import CategoryBar from './components/common/CateogoryBar';
import NavBar from './components/common/NavBar';

import Benefits from './components/home/Benefits';
import BrandLogoSlider from './components/home/BrandLogoSlider';
import HeroBanner from './components/home/HeroBanner';
import OriginalBrands from './components/home/OriginalBrands';
import PremiumGold from './components/home/PremiumGold';
import ShoppingCategories from './components/home/ShoppingCategories';

import ProductListing from './components/products/ProductListing';
import SearchResults from './components/products/SearchResults';

import Signup from './components/auth/Signup';
import Login from './components/auth/Login';

import { CartProvider } from './context/CartContext';
import Cart from './components/products/Cart';
import Checkout from './components/products/Checkout';

import AuthProvider from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

import MyOrders from './components/products/MyOrders';
import Profile from './components/auth/Profile';
import ProductDetails from './components/products/ProductDetails';
import OrderTracking from './components/products/OrderTracking';

// Common layout for homepage and search page
function ShopLayout() {
    return (
        <>
            <div className="shop-header">
                <NavBar />
                <CategoryBar />
            </div>

            <Outlet />
        </>
    );
}

// Homepage
function Home() {
    return (
        <>
            <HeroBanner />
            <Benefits />
            <ShoppingCategories />
            <PremiumGold />
            <OriginalBrands />
            <BrandLogoSlider />

            <ProductListing />
        </>
    );
}

function App() {

    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>

                    <Routes>

                        {/* Shared Navbar and CategoryBar */}
                        <Route element={<ShopLayout />}>

                            {/* Homepage */}
                            <Route
                                index
                                element={<Home />}
                            />
                            {/* Individual Product Details Page */}
                        <Route
                            path="/product/:slug/p/:id"
                            element={<ProductDetails/>}
                        />

                            {/* Separate Search Results Page */}
                            <Route
                                path="search"
                                element={<SearchResults />}
                            />
                            <Route
                                path=":slug/pl/:categoryId"
                                element={<SearchResults />}
                            />

                        </Route>

                        {/* Public routes */}
                        <Route
                            path="/signup"
                            element={<Signup />}
                        />

                        <Route
                            path="/login"
                            element={<Login />}
                        />

                        {/* Protected routes */}
                        <Route element={<ProtectedRoute />}>

                            <Route
                                path="/cart"
                                element={<Cart />}
                            />

                            <Route
                                path="/checkout"
                                element={<Checkout />}
                            />

                            <Route
                                path="/my-orders"
                                element={<MyOrders />}
                            />

                            <Route
                                path="/profile"
                                element={<Profile />}
                            />
                            <Route
                            path="/orders/:orderId/tracking"
                            element={<OrderTracking/>}
/>

                        </Route>

                    </Routes>

                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
