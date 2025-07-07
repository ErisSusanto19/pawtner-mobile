import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import {
  apiGetMyPets,
  apiAddPet,
  apiUpdatePet,
  apiDeletePet,
  apiGetPrescriptionsForPet,
} from "../services/api";

const PetContext = createContext();

export const PetProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [pets, setPets] = useState({ content: [] });
  const [isLoading, setIsLoading] = useState(false);

  const fetchPetsForUser = useCallback(async (userId, authToken) => {
    if (!userId || !authToken) {
      setPets({ content: [] });
      return;
    }

    setIsLoading(true);
    try {
      const userPets = await apiGetMyPets(authToken);
      setPets(
        userPets && Array.isArray(userPets.content) ? userPets : { content: [] }
      );
    } catch (error) {
      console.error("Failed to fetch pets:", error);
      setPets({ content: [] });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id && token) {
      fetchPetsForUser(user.id, token);
    } else {
      setPets({ content: [] });
    }
  }, [user, token, fetchPetsForUser]);

  const fetchPrescriptionForPet = async (petId) => {
    if (!token) {
      console.error("No token available to fetch prescription.");
      return null;
    }
    try {
      const prescription = await apiGetPrescriptionsForPet(petId, token);
      return prescription;
    } catch (error) {
      if (error.status !== 404) {
        console.error(`Failed to fetch prescription for pet ${petId}:`, error);
      }
      return null;
    }
  };

  const addPet = async (newPetData) => {
    if (!token) {
      return { success: false, error: "You must be logged in to add a pet." };
    }

    try {
      await apiAddPet(newPetData, token);
      await fetchPetsForUser(user.id, token); // Refresh list after adding
      return { success: true };
    } catch (error) {
      console.error("Failed to add pet:", error);
      return { success: false, error: error.message };
    }
  };

  const updatePet = async (petId, updatedPetData) => {
    if (!token) {
      return {
        success: false,
        error: "You must be logged in to update a pet.",
      };
    }

    try {
      await apiUpdatePet(petId, updatedPetData, token);
      await fetchPetsForUser(user.id, token); // Refresh list after updating
      return { success: true };
    } catch (error) {
      console.error("Failed to update pet:", error);
      return { success: false, error: error.message };
    }
  };

  const deletePet = async (petId) => {
    if (!token) {
      return {
        success: false,
        error: "You must be logged in to delete a pet.",
      };
    }

    try {
      await apiDeletePet(petId, token);
      await fetchPetsForUser(user.id, token); // Refresh list after deleting
      return { success: true };
    } catch (error) {
      console.error("Failed to delete pet:", error);
      return { success: false, error: error.message };
    }
  };

  const refreshPets = useCallback(() => {
    if (user?.id && token) {
      fetchPetsForUser(user.id, token);
    }
  }, [user, token, fetchPetsForUser]);

  const value = {
    pets,
    addPet,
    updatePet,
    deletePet,
    fetchPrescriptionForPet,
    isLoading,
    refreshPets,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePets = () => {
  return useContext(PetContext);
};
