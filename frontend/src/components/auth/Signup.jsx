import {useNavigate} from "react-router-dom";
import { useState } from "react";
 import "./Signup.css";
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

// Request CSRF token from Spring Boot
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


function Signup() {
    const navigate=useNavigate();
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        mobile: ""
    });

    const [loading,setLoading]=useState(false);
    const [error,setError]=useState("");
    const [success,setSuccess]=useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        try{
            // Get CSRF token before signup
            const csrfToken = await getCsrfToken();
            const response=await fetch(`${API_BASE_URL}/api/customers/signup`,
               { method:"POST",
                headers:{
                    "Content-Type":"application/json",
                    "X-XSRF-TOKEN": csrfToken
                },
                 credentials: "include",
                body:JSON.stringify(formData)
            }

            );
            const responseText=await response.text();
            if(!response.ok){
                let message ="Signup failed";
                try{
                    const errorData=JSON.parse(responseText);
                    message=errorData.message||errorData.error|| message;

                }
                catch{
                    message=responseText||message;

                }
                throw new Error(message);
            }
            setSuccess(responseText||"Customer registered successfully!");
             setFormData({
                fullName: "",
                email: "",
                password: "",
                mobile: ""
            });
            // Get a fresh CSRF token after signup
            await getCsrfToken();


        }
        catch(error){
            setError(error.message);
        }
        finally{
            setLoading(false);
        }
    };

    return (
        <div className="signup-page">

            <div className="signup-container">

                <div className="signup-left">
                    <h1>ShopEase</h1>
                    <h2>Welcome to ShopEase!</h2>
                    <p>
                        Discover amazing products and enjoy
                        a seamless shopping experience.
                    </p>
                </div>

                <div className="signup-right">
                    <button onClick={()=>navigate("/")}>
                          ← Back to products
                    </button>

                    <h2>Create Account</h2>
                    <p>Sign up to start shopping</p>

                    <form onSubmit={handleSubmit}>

                        <input
                            type="text"
                            name="fullName"
                            placeholder="Full Name"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <input
                            type="tel"
                            name="mobile"
                            placeholder="Mobile Number"
                            value={formData.mobile}
                            onChange={handleChange}
                            required
                        />

                        <button type="submit" disabled={loading}>
                           {loading?"Creating Account...":"Create Account"} 
                        </button>

                    </form>

                    {error&&(<p style={{color:"red"}}>{error}</p>)}
                    {success&&(<p style={{color:"green"}}>{success}</p>)}


                    <p className="login-link">
                        Already have an account?
                        <span onClick={()=>navigate("/login")}>
                            Login
                        </span>
                    </p>

                </div>

            </div>

        </div>
    );
}

export default Signup;
