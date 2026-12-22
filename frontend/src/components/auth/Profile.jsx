import { useState } from "react";
import { User, Mail, Phone, Package,Camera } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import API_BASE_URL from "../../config/api";

function Profile() {
    const { customer, setCustomer } = useAuth();
        const navigate = useNavigate();
        const [uploading, setUploading] = useState(false);
        // Get the latest CSRF token
    const getCsrfToken = async () => {
    const response = await fetch(
        `${API_BASE_URL}/api/customers/csrf`,
        {
            method: "GET",
            credentials: "include",
            cache: "no-store"
        }
    );
    

    if (!response.ok) {
        throw new Error("Failed to get CSRF token");
    }

    const csrfCookie = document.cookie
        .split("; ")
        .find(cookie => cookie.startsWith("XSRF-TOKEN="));

    if (!csrfCookie) {
        throw new Error("CSRF cookie not found");
    }

    return decodeURIComponent(
        csrfCookie.substring("XSRF-TOKEN=".length)
    );
};
 // Upload selected profile image
    const handleImageChange = async (event) => {

        const selectedFile = event.target.files[0];

        if (!selectedFile) {
            return;
        }

        // Validate image type
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            alert("Please select a JPG, PNG, GIF or WEBP image");
            event.target.value = "";
            return;
        }

        // Validate file size (5 MB)
        if (selectedFile.size > 5 * 1024 * 1024) {
            alert("Image size should not exceed 5 MB");
            event.target.value = "";
            return;
        }
                try {

            setUploading(true);

            // Create FormData to send the image file
            const formData = new FormData();
            formData.append("file", selectedFile);

            // Get CSRF token
            const csrfToken = await getCsrfToken();

            if (!csrfToken) {
                throw new Error("Unable to get CSRF token");
            }

            // Send image to Spring Boot
            const response = await fetch(
                `${API_BASE_URL}/api/customers/profile/image`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "X-XSRF-TOKEN": csrfToken
                    },
                    body: formData
                }
            );

            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(errorMessage || "Image upload failed");
            }

            // Fetch updated customer profile
            const profileResponse = await fetch(
                `${API_BASE_URL}/api/customers/profile`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!profileResponse.ok) {
                throw new Error("Image uploaded, but profile refresh failed");
            }

            const updatedCustomer = await profileResponse.json();

            // Update customer data in AuthContext
            setCustomer(updatedCustomer);

            alert("Profile photo updated successfully!");
              } catch (error) {

            console.error("Profile image upload failed:", error);
            alert(error.message || "Something went wrong while uploading image");

        } finally {

            setUploading(false);
            event.target.value = "";
        }
    };

    return (
        <section className="profile-page">

            <h2>My Profile</h2>

            <div className="profile-card">

                 <div className="profile-avatar">
                    {customer?.profileImage ? (
                        <img
                            src={`${API_BASE_URL}${customer.profileImage}`}
                            alt="Profile"
                        />
                    ) : (
                        <User size={45} />
                    )}

                    <label className="camera-icon">
                        <Camera size={17} />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            disabled={uploading}
                            hidden
                        />
                    </label>
                </div>
                  <p className="change-photo-text">
                    {uploading
                        ? "Uploading photo..."
                        : "Click camera to change photo"}
                </p>
                <h3>{customer?.fullName}</h3>
                <p className="profile-subtitle">Welcome to ShopEase!</p>

                <div className="profile-details">

                    <div className="profile-detail-item">
                        <User size={21} />
                        <div>
                            <span>Full Name</span>
                            <p>{customer.fullName}</p>
                        </div>
                    </div>

                    <div className="profile-detail-item">
                        <Mail size={21} />
                        <div>
                            <span>Email Address</span>
                            <p>{customer.email}</p>
                        </div>
                    </div>

                    <div className="profile-detail-item">
                        <Phone size={21} />
                        <div>
                            <span>Mobile Number</span>
                            <p>{customer.mobile}</p>
                        </div>
                    </div>

                </div>

                <button
                    className="profile-orders-button"
                    onClick={() => navigate("/my-orders")}
                >
                    <Package size={19} />
                    View My Orders
                </button>

            </div>

        </section>
    );
}

export default Profile;
