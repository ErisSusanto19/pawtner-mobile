import React, { createContext, useState, useContext, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import {
  apiLogin,
  apiRegister,
  apiChangePassword,
  apiUpdateUserProfile,
} from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const login = async (email, password) => {
    try {
      const loggedInUser = await apiLogin(email, password);
      setUser(loggedInUser);
      return { success: true };
    } catch (error) {
      if (error.message === "unverified") {
        return { success: false, error: "unverified", userEmail: email };
      }
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
  };

  const register = async (userData) => {
    try {
      const newUser = await apiRegister(userData);
      return { success: true, user: newUser };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const updateUserProfile = async (updatedData) => {
    if (!user) return { success: false, error: "No user is logged in." };
    try {
      const updatedUser = await apiUpdateUserProfile(user.id, updatedData);
      setUser(updatedUser);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const changePassword = async (userId, currentPassword, newPassword) => {
    try {
      await apiChangePassword(userId, currentPassword, newPassword);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteAccount = async (password) => {
    if (!user) return { success: false, error: "No user is logged in." };
    if (user.password !== password) {
      return { success: false, error: "Incorrect password." };
    }
    try {
      console.log(`DELETING ACCOUNT FOR: ${user.id}`);
      logout();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    register,
    updateUserProfile,
    changePassword,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};
