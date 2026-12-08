
import { createContext, useCallback, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [customer, setCustomer] = useState(null);
    const [token, setToken] = useState(null);
    const [role, setRole] = useState(null);

    const login = useCallback((customerData, authToken, userRole) => {
        setCustomer(customerData);
        setToken(authToken);
        setRole(userRole);
    }, []);

    const logout = useCallback(() => {
        setCustomer(null);
        setToken(null);
        setRole(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{ customer, token, role, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
