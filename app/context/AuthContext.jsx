import React, { createContext, useState, useContext, useEffect } from "react";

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

  const login = (userData) => {
    setUser(userData);
  };

  const logout = () => {
    setUser(null);
  };
  
  const startVerificationProcess = (email, userDetails) => {
    const existingState = verificationState[email];

    if (existingState) {
      console.log(`Continuing verification for ${email}. Original user details are preserved. State not reset.`);
      return;
    }

    setVerificationState(prevState => ({
      ...prevState,
      [email]: {
        // The number of total code sends. Starts at 1 for the initial send.
        attempts: 1, 
        cooldownUntil: 0,
        userDetails: userDetails,
      }
    }));
    console.log(`(Simulated) INITIAL verification code sent to ${email}. UserDetails stored.`);
  };

  const resendVerificationCode = (email) => {
    const now = Date.now();
    const currentState = verificationState[email] || { attempts: 0, cooldownUntil: 0 };

    // The number of resends is the total attempts minus the first one.
    const resendsDone = currentState.attempts - 1;

    if (resendsDone >= RESEND_LIMIT) {
      console.log(`Resend limit reached for ${email}.`);
      return;
    }

    const resendAttemptNumber = resendsDone + 1;
    const resendsLeft = RESEND_LIMIT - resendAttemptNumber;
    
    console.log(`(Simulated) RESENDING code to ${email}. Resend attempt #${resendAttemptNumber}. Resends left: ${resendsLeft}.`);
    
    setVerificationState(prevState => ({
      ...prevState,
      [email]: {
        ...prevState[email],
        attempts: currentState.attempts + 1,
        cooldownUntil: now + COOLDOWN_SECONDS * 1000,
      }
    }));
  };

  const resetVerificationState = (email) => {
    console.log(`Verification state for ${email} has been manually reset.`);
    setVerificationState(prevState => {
      const newState = { ...prevState };
      delete newState[email];
      return newState;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, logout, verificationState, startVerificationProcess, resendVerificationCode, resetVerificationState }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};