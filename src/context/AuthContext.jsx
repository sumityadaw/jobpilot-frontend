
import { createContext, useContext, useState } from "react";
import { loginUser } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(
        () => localStorage.getItem("jobpilot_token")
    );

    const login = async (credentials) => {
        const response = await loginUser(credentials);

        if (!response.token) {
            throw new Error("JWT token was not returned by the backend.");
        }

        localStorage.setItem("jobpilot_token", response.token);
        setToken(response.token);

        return response;
    };

    const logout = () => {
        localStorage.removeItem("jobpilot_token");
        setToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                token,
                isAuthenticated: Boolean(token),
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
