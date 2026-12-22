import API_BASE_URL from "../../config/api";
import { useNavigate } from "react-router-dom";
import "./Signup.css";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

function getCookie(name){
    const cookies=document.cookie.split(";");
    for(let cookie of cookies){
        let[cookieName,...cookieValue]=cookie.trim().split("=");
        if(cookieName===name){
            return decodeURIComponent(cookieValue.join("="));
        }

    }
    return null;
}

async function getCsrfToken(){
    const response=await fetch(`${API_BASE_URL}/api/customers/csrf`,{
        method:"GET",
        credentials:"include"
    });
    if(!response.ok){
        throw new Error("unable to get csrf token");
    }
    const csrfToken=getCookie("XSRF-TOKEN");
    if(!csrfToken){
        throw new Error("CSRF token cookie not found");
    }
    return csrfToken;
}

function Login() {
    const navigate = useNavigate();
    const {setCustomer}=useAuth();
    // Store input values
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Store error and loading status
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin=async(event)=>{
        event.preventDefault();
            setError("");
            setLoading(true);

            try{
                const csrfToken=await getCsrfToken();
                const response=await fetch(`${API_BASE_URL}/api/customers/login`,
                    {
                        method:"POST",
                        headers:{
                            "Content-Type":"application/json",
                            "X-XSRF-TOKEN":csrfToken
                        },
                        credentials:"include",
                        body:JSON.stringify({
                            email:email,
                            password:password
                        })
                    }
                );

                if(!response.ok){
                    const errorMessage=await response.json().catch(() => ({}));
                    throw new Error(errorMessage.message||"Invalid email or password");
                }

                console.log("Login successful");
             // Step 3: Get fresh CSRF token after login
            await getCsrfToken();
             // Step 4: Fetch complete customer profile
            const profileResponse = await fetch(
                `${API_BASE_URL}/api/customers/profile`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

 if (!profileResponse.ok) {
                throw new Error("Unable to fetch customer profile");
            }

            // Step 5: Get complete customer details
            const customerData = await profileResponse.json();

            console.log("Customer profile:", customerData);

            // Step 6: Update AuthContext
            setCustomer(customerData);

            // Step 7: Navigate to homepage
            navigate("/");

        } 
            catch(error){
                console.log("Login error: ",error.message);
                setError(error.message||"Login failed");
            }
            finally{
                setLoading(false);
            }
            
        
    }

    return (
        <div className="signup-page">
            <div className="signup-container">

                <div className="signup-left">
                    <h1>ShopEase</h1>
                    <h2>Welcome Back!</h2>
                    <p>Login to continue your shopping experience.</p>
                </div>

                <div className="signup-right">
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                    >
                        ← Back to Shopping
                    </button>

                    <h2>Login</h2>
                    <p>Enter your account details</p>

                    <form onSubmit={handleLogin}>
                        <input
                            type="email"
                            placeholder="Email Address"
                            required
                            value={email}
                            onChange={(event)=>setEmail(event.target.value)}
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            required
                            value={password}
                            onChange={(event)=>setPassword(event.target.value)}
                        />
                        {error && (
                            <p style={{ color: "red" }}>
                                {error}
                            </p>
                        )}

                        <button type="submit" disabled={loading}>
                            {loading?"Logging in...":"Login"}
                        </button>
                    </form>

                    <p className="login-link">
                        Don't have an account?
                        <span onClick={() => navigate("/signup")}>
                            Sign Up
                        </span>
                    </p>
                </div>

            </div>
        </div>
    );
}

export default Login;
