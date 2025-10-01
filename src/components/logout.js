import { useState, useEffect, useRef } from "react"
import { login } from "../api"
import "../frontend/Login.css"

const Logout = () => {
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("email");
        window.location.reload();
    };
    
    return (
        <div>
            <button className="logout-button" onClick={handleLogout}>Logout</button>
        </div>
    );
};

export default Logout;