import {createContext,useContext,useState,useEffect} from "react";
import API_BASE_URL from "../config/api";
// 1. Create AuthContext
const AuthContext=createContext();
// 2. Create AuthProvider
export function AuthProvider({children}){
    const[customer,setCustomer]=useState(null);
     // Track authentication checking
    const[loading,setLoading]=useState(true);
    // Check whether customer is already logged in
    
    useEffect(()=>{
        const checkAuthentication=async()=>{
            try{
                const response=await fetch(`${API_BASE_URL}/api/customers/profile`,{
                    method:"GET",
                    credentials:"include"
                });
                if(response.ok){
                    const customerData=await response.json();
                    setCustomer(customerData);
                }
                else{
                    console.error("Authentication check failed:", error);
                    setCustomer(null);
                }
            }
            catch(error){
                setCustomer(null);
            }
            finally{
                setLoading(false);
            }
        }
        checkAuthentication();

    },[]);
    const value={
        customer,
        setCustomer,
        loading,
        isAuthenticated:customer!==null
    }
    return(
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
export function useAuth(){
    return useContext(AuthContext);
}
export default AuthProvider;

