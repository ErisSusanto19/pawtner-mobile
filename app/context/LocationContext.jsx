import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useContext,
} from "react";
import * as Location from "expo-location";
import { useAuth } from "./AuthContext";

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
      console.error("[LocationContext] Error fetching location:", error);
      setLocation(null);
    }
  };

  useEffect(() => {
    if (user?.id) {
      if (!permissionStatus) {
        checkAndRequestPermission();
      }
    } else {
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
