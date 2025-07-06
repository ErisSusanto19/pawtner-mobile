import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyPets, apiAddPet } from "../services/api"; // <-- IMPORT apiAddPet

const PetContext = createContext();

export const PetProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [pets, setPets] = useState([]); // <-- Initialized as an empty array
  const [isLoading, setIsLoading] = useState(false);

  const fetchPetsForUser = useCallback(async (userId, authToken) => {
    if (!userId || !authToken) {
      setPets([]);
      return;
    }
    setIsLoading(true);
    try {
      const userPets = await apiGetMyPets(authToken);
      setPets(userPets || []);
    } catch (error) {
      console.error("Failed to fetch pets:", error);
      setPets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id && token) {
      fetchPetsForUser(user.id, token);
    } else {
      setPets([]);
    }
  }, [user, token, fetchPetsForUser]);

  const getPrescriptionForPet = (petId) => {
    console.warn("getPrescriptionForPet is still using mock data.");
    return null;
  };

  // THE FIX IS HERE: Replace the old function with this real one.
  const addPet = async (newPetData) => {
    if (!token) {
      console.error("No token available to add pet.");
      return { success: false, error: "You must be logged in to add a pet." };
    }

    try {
      const addedPet = await apiAddPet(newPetData, token);
      // Add the new pet returned from the server to our local state
      setPets((currentPets) => [...currentPets, addedPet]);
      return { success: true };
    } catch (error) {
      console.error("Failed to add pet:", error);
      return { success: false, error: error.message };
    }
  };

  const value = { pets, addPet, getPrescriptionForPet, isLoading };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePets = () => {
  return useContext(PetContext);
};
