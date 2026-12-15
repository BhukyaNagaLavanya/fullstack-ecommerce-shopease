import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute(){
    const{loading,customer}=useAuth();
     // Wait until authentication checking finishes
    if(loading){
        return <h2>Checking Authentication ....</h2>;
    }
     // If customer is not logged in, redirect to login
    if(!customer){
        return <Navigate to="/signup" replace/>;
    }
     // If customer is logged in, allow access
     return <Outlet/>
}
export default ProtectedRoute;