import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
// We no longer need PrescriptionContext or BookingContext here.
import {
  apiGetMyPets,
  apiAddPet,
  apiUpdatePet,
  apiDeletePet,
} from "../services/api";
import isEqual from "lodash.isequal";

const PetContext = createContext();

export const PetProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [pets, setPets] = useState({ content: [] });
  const [isLoading, setIsLoading] = useState(false);

  const fetchPetsForUser = useCallback(async () => {
    if (!user || !token) {
      setPets({ content: [] });
      return;
    }
    setIsLoading(true);
    try {
      const userPets = await apiGetMyPets(token);
      const newPetsData =
        userPets && Array.isArray(userPets.content)
          ? userPets
          : { content: [] };
      if (!isEqual(pets, newPetsData)) {
        setPets(newPetsData);
      }
    } catch (error) {
      console.error("Failed to fetch pets:", error);
      setPets({ content: [] });
    } finally {
      setIsLoading(false);
    }
  }, [token, user?.id]);

  useEffect(() => {
    if (user?.id && token) {
      fetchPetsForUser();
    } else {
      setPets({ content: [] });
    }
  }, [user?.id, token, fetchPetsForUser]);

  // --- START: MODIFIED FUNCTION ---
  // This function now does nothing and instantly returns null.
  // It acts as a placeholder to prevent crashes.
  const fetchPrescriptionForPet = async (petId) => {
    console.log(
      `[PetContext] Prescription fetching is currently disabled. Would have fetched for pet: ${petId}`
    );
    return null;
  };
  // --- END: MODIFIED FUNCTION ---

  const addPet = async (newPetData) => {
    if (!token)
      return { success: false, error: "You must be logged in to add a pet." };
    try {
      await apiAddPet(newPetData, token);
      await fetchPetsForUser();
      return { success: true };
    } catch (error) {
      console.error("Failed to add pet:", error);
      return { success: false, error: error.message };
    }
  };

  const updatePet = async (petId, updatedPetData) => {
    if (!token)
      return {
        success: false,
        error: "You must be logged in to update a pet.",
      };
    try {
      await apiUpdatePet(petId, updatedPetData, token);
      await fetchPetsForUser();
      return { success: true };
    } catch (error) {
      console.error("Failed to update pet:", error);
      return { success: false, error: error.message };
    }
  };

  const deletePet = async (petId) => {
    if (!token)
      return {
        success: false,
        error: "You must be logged in to delete a pet.",
      };
    try {
      await apiDeletePet(petId, token);
      await fetchPetsForUser();
      return { success: true };
    } catch (error) {
      console.error("Failed to delete pet:", error);
      return { success: false, error: error.message };
    }
  };

  const refreshPets = useCallback(() => {
    if (user?.id && token) {
      fetchPetsForUser();
    }
  }, [user?.id, token, fetchPetsForUser]);

  const value = {
    pets,
    addPet,
    updatePet,
    deletePet,
    fetchPrescriptionForPet, // Export the dummy function
    isLoading,
    refreshPets,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePets = () => useContext(PetContext);
