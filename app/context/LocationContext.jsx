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
    setIsLoading(true); // Ensure loading is true when fetching starts
    try {
      const locationPromise = Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeInterval: 5000, // Minimum time between updates
        distanceInterval: 10, // Minimum distance to trigger an update
      });

      const timeoutPromise = new Promise((resolve, reject) =>
        setTimeout(() => reject(new Error("Location fetch timed out")), 15000) // 15 seconds timeout
      );

      const userLocation = await Promise.race([
        locationPromise,
        timeoutPromise,
      ]);

      setLocation(userLocation);
      console.log("[LocationContext] Location fetched successfully:", userLocation.coords);
    } catch (error) {
      console.error("[LocationContext] Error fetching location:", error);
      setLocation(null);
    } finally {
      setIsLoading(false);
      console.log("[LocationContext] setIsLoading(false) called.");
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
    fetchUserLocation,
    reverseGeocodeAsync: Location.reverseGeocodeAsync,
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
