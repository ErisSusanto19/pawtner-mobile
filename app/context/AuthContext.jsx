import React, { createContext, useState, useContext, useEffect } from 'react';

const MOCK_USER_DB = {
  'user@email.com': { 
    id: 'd9b7a428-9d48-4e8c-a128-2c49a1d417a5',
    email: 'user@email.com', 
    password: 'password123',
    name: 'Olivia Bennett',
    phone_number: '555-123-4567',
    address: '123 Maple Street, Anytown',
    image_url: null,
    is_verified: true,
  },
};

const AuthContext = createContext();
const RESEND_LIMIT = 2;
const COOLDOWN_SECONDS = 30;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [verificationState, setVerificationState] = useState({});

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  }, []);

  const login = (email, password) => {
    const foundUser = Object.values(MOCK_USER_DB).find(u => u.email.toLowerCase() === email.toLowerCase());

    if (foundUser && foundUser.password === password) {
      if (!foundUser.is_verified) {
        startVerificationProcess(foundUser.email, foundUser);
        return { success: false, error: 'unverified', userEmail: foundUser.email };
      }
      setUser(foundUser);
      return { success: true };
    } else {
      return { success: false, error: 'Invalid email or password.' };
    }
  };

  const logout = () => {
    setUser(null);
  };

  const register = (userData) => {
    const newUser = {
        id: `uuid-${Date.now()}`,
        ...userData,
        is_verified: false,
        image_url: null,
    };
    MOCK_USER_DB[newUser.email] = newUser;
    startVerificationProcess(newUser.email, newUser);
    return newUser;
  }

  const updateUserProfile = (updatedData) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    MOCK_USER_DB[user.email] = updatedUser;
  };

  const changePassword = (userId, currentPassword, newPassword) => {
    const userInDb = Object.values(MOCK_USER_DB).find(u => u.id === userId);
    
    if (!userInDb || userInDb.password !== currentPassword) {
        return { success: false, error: 'Your current password is not correct.' };
    }

    userInDb.password = newPassword;
    return { success: true };
  };

  const startVerificationProcess = (email, userDetails) => {
    setVerificationState((prevState) => ({
      ...prevState,
      [email]: {
        attempts: 1,
        cooldownUntil: 0,
        userDetails: userDetails,
      },
    }));
  };

  const resendVerificationCode = (email) => {
    const now = Date.now();
    const currentState = verificationState[email] || {
      attempts: 0,
      cooldownUntil: 0,
    };
    const resendsDone = currentState.attempts - 1;
    if (resendsDone >= RESEND_LIMIT) {
      return;
    }
    setVerificationState((prevState) => ({
      ...prevState,
      [email]: {
        ...prevState[email],
        attempts: currentState.attempts + 1,
        cooldownUntil: now + COOLDOWN_SECONDS * 1000,
      },
    }));
  };

  const resetVerificationState = (email) => {
    setVerificationState((prevState) => {
      const newState = { ...prevState };
      delete newState[email];
      return newState;
    });
  };

  const value = {
    user,
    isLoading,
    login,
    logout,
    register,
    updateUserProfile,
    changePassword,
    verificationState,
    startVerificationProcess,
    resendVerificationCode,
    resetVerificationState,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};