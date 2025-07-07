import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useContext,
} from "react";
import * as Location from "expo-location";
import { useAuth } from "./AuthContext"; // We need this to know when to ask for permission

const LocationContext = createContext(null);

export const LocationProvider = ({ children }) => {
  const { user } = useAuth();
  const [location, setLocation] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAndRequestPermission = useCallback(async () => {
    console.log("[LocationContext] Checking permission...");
    setIsLoading(true);
    let { status } = await Location.getForegroundPermissionsAsync();

    if (status !== "granted") {
      let { status: newStatus } =
        await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(newStatus);
    } else {
      setPermissionStatus(status);
    }
  }, []);

  const fetchUserLocation = async () => {
    console.log("[LocationContext] Fetching location...");
    try {
      const userLocation = await Location.getCurrentPositionAsync({});
      setLocation(userLocation);
      console.log("[LocationContext] Location fetched:", userLocation.coords);
    } catch (error) {
      // THIS IS THE CORRECTED BLOCK
      console.error("[LocationContext] Error fetching location:", error);
      setLocation(null); // Explicitly set to null on error
    }
  };

  // The dependency is now user?.id, which is stable across profile refreshes.
  useEffect(() => {
    if (user?.id) {
      // Only check permissions if we don't already have a status.
      // This prevents re-checking on every hot-reload in development.
      if (!permissionStatus) {
        checkAndRequestPermission();
      }
    } else {
      // Reset when user logs out
      setPermissionStatus(null);
      setLocation(null);
      setIsLoading(false);
    }
  }, [user?.id, checkAndRequestPermission]);

  useEffect(() => {
    if (permissionStatus === "granted") {
      fetchUserLocation().finally(() => setIsLoading(false));
    } else if (permissionStatus) {
      setIsLoading(false);
    }
  }, [permissionStatus]);

  const value = {
    location,
    permissionStatus,
    isLoading,
    checkAndRequestPermission,
  };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};

export const useUserLocation = () => {
  return useContext(LocationContext);
};
