import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import * as SecureStore from "expo-secure-store";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import * as Notifications from "expo-notifications";
import apiClient from "../services/apiClient";
import {
  apiLogin,
  apiRegister,
  apiVerifyCode,
  apiResendVerification,
  apiChangePassword,
  apiUpdateUserProfile,
  apiForgotPassword,
  apiLoginWithGoogle,
  apiGetUserProfile,
  apiUpdatePushToken,
} from "../services/api";
import isEqual from "lodash.isequal";

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [verificationState, setVerificationState] = useState({});
  const [passwordResetState, setPasswordResetState] = useState({});

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
    androidClientId: "YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com",
    webClientId: "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",
  });

  const registerForPushNotificationsAsync = useCallback(async () => {
    if (!token) return;
    let pushToken;
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      console.log("Push notification permission denied.");
      return;
    }
    pushToken = (await Notifications.getExpoPushTokenAsync()).data;
    console.log("[Auth] Expo Push Token:", pushToken);

    if (pushToken) {
      await apiUpdatePushToken(pushToken);
    }
  }, [token]);

  const handleGoogleSignIn = useCallback(
    async (idToken) => {
      try {
        const responseData = await apiLoginWithGoogle(idToken);
        const userData = {
          id: responseData.userId,
          name: responseData.name,
          email: responseData.email,
          imageUrl: responseData.imageUrl,
          phone: responseData.phone,
          address: responseData.address,
        };
        setUser(userData);
        setToken(responseData.token);
        await SecureStore.setItemAsync("user_token", responseData.token);
        await SecureStore.setItemAsync("user_data", JSON.stringify(userData));
        await registerForPushNotificationsAsync();
        return { success: true };
      } catch (error) {
        console.error("Failed to sign in with Google:", error);
        return {
          success: false,
          error: error.message || "Google Sign-In Failed.",
        };
      }
    },
    [registerForPushNotificationsAsync]
  );

  useEffect(() => {
    if (response?.type === "success") {
      const { id_token } = response.params;
      handleGoogleSignIn(id_token);
    }
  }, [response, handleGoogleSignIn]);

  const login = async (email, password) => {
    try {
      const loginResponse = await apiLogin(email, password);
      await SecureStore.setItemAsync("user_token", loginResponse.token);
      // Set token for subsequent requests
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${loginResponse.token}`;
      
      const fullUserProfile = await apiGetUserProfile(loginResponse.userId);
      const userData = {
        id: loginResponse.userId,
        name: fullUserProfile.name,
        email: fullUserProfile.email,
        imageUrl: fullUserProfile.imageUrl,
        phone: fullUserProfile.phone,
        address: fullUserProfile.address,
      };
      setUser(userData);
      setToken(loginResponse.token);
      await SecureStore.setItemAsync("user_data", JSON.stringify(userData));
      await registerForPushNotificationsAsync();
      return { success: true };
    } catch (error) {
      if (
        error.status === 401 &&
        error.message.toLowerCase().includes("belum terverifikasi")
      ) {
        return { success: false, error: "unverified", userEmail: email };
      }
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    delete apiClient.defaults.headers.common['Authorization'];
    await SecureStore.deleteItemAsync("user_token");
    await SecureStore.deleteItemAsync("user_data");
  };

  const refreshUserProfile = useCallback(async () => {
    const currentUserData = await SecureStore.getItemAsync("user_data");
    if (!currentUserData) return;

    const currentUserObject = JSON.parse(currentUserData);

    try {
      const fullUserProfile = await apiGetUserProfile(currentUserObject.id);
      const newUserData = {
        id: currentUserObject.id,
        name: fullUserProfile.name,
        email: fullUserProfile.email,
        imageUrl: fullUserProfile.imageUrl,
        phone: fullUserProfile.phone,
        address: fullUserProfile.address,
      };

      if (!isEqual(user, newUserData)) {
        console.log("[AuthContext] User profile has changed. Updating state.");
        setUser(newUserData);
        await SecureStore.setItemAsync(
          "user_data",
          JSON.stringify(newUserData)
        );
      }
    } catch (error) {
      console.error("Failed to refresh user profile:", error);
      if (error.status === 401 || error.status === 403) {
        logout();
      }
    }
  }, [user]);

  useEffect(() => {
    const loadUserFromStorage = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync("user_token");
        const storedUser = await SecureStore.getItemAsync("user_data");
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          registerForPushNotificationsAsync();
        }
      } catch (e) {
        console.error("Failed to load user session", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadUserFromStorage();
  }, [registerForPushNotificationsAsync]);

  const register = async (userData) => {
    try {
      const response = await apiRegister(userData);
      if (response.status === 201) {
        return { success: true, user: { email: userData.email } };
      }
      return { success: false, error: response.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyCode = async (email, code) => {
    try {
      await apiVerifyCode(email, code);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const resendVerificationCode = async (email) => {
    try {
      await apiResendVerification(email);
      setVerificationState((prev) => ({
        ...prev,
        [email]: {
          attempts: (prev[email]?.attempts || 0) + 1,
          cooldownUntil: Date.now() + 60000,
        },
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const resetVerificationState = (email) =>
    setVerificationState((prev) => {
      const newState = { ...prev };
      delete newState[email];
      return newState;
    });

  const forgotPassword = async (email) => {
    try {
      await apiForgotPassword(email);
      setPasswordResetState((prev) => ({
        ...prev,
        [email]: {
          attempts: (prev[email]?.attempts || 0) + 1,
          cooldownUntil: Date.now() + 300000,
        },
      }));
      return { success: true };
    } catch (error) {
      return { success: true, error: "Failed on backend" };
    }
  };

  const resetPasswordResetState = (email) =>
    setPasswordResetState((prev) => {
      const newState = { ...prev };
      delete newState[email];
      return newState;
    });

  const updateUserProfile = async (updatedData) => {
    if (!user) return { success: false, error: "No user is logged in." };
    try {
      const updatedUserFromApi = await apiUpdateUserProfile(updatedData);
      const newUserData = { ...user, ...updatedUserFromApi };
      setUser(newUserData);
      await SecureStore.setItemAsync("user_data", JSON.stringify(newUserData));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await apiChangePassword(oldPassword, newPassword);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteAccount = async (password) => {
    if (!user) return { success: false, error: "No user is logged in." };
    console.log(`DELETING ACCOUNT FOR: ${user.id}`);
    logout();
    return { success: true };
  };

  const loginWithGoogle = async () => {
    const googleResponse = await promptAsync();
    if (googleResponse?.type === "success") {
      const { id_token } = googleResponse.params;
      return await handleGoogleSignIn(id_token);
    }
    return { success: false, error: "Google Sign-In was cancelled." };
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    logout,
    register,
    updateUserProfile,
    changePassword,
    deleteAccount,
    verifyCode,
    resendVerificationCode,
    resetVerificationState,
    verificationState,
    forgotPassword,
    passwordResetState,
    resetPasswordResetState,
    loginWithGoogle,
    isGoogleRequestLoading: !request,
    refreshUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);