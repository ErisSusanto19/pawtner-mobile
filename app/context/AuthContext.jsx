import React, { createContext, useState, useContext, useEffect } from "react";
import SplashScreen from "../screens/Splash/SplashScreen";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Finalization, you would check for a token in SecureStore here but for now, we'll just simulate a loading state.
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const login = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
  };

  const registerAndLogin = (userData) => {
    // This is called after successful verification to log the user in.
    login(userData);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, registerAndLogin }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
