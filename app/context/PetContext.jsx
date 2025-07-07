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
} from "../services/api"; // [MODIFIED] Import new functions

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

  const getPrescriptionForPet = (petId) => {
    console.warn("getPrescriptionForPet is still using mock data.");
    return null;
  };

  const addPet = async (newPetData) => {
    if (!token) {
      return { success: false, error: "You must be logged in to add a pet." };
    }
    try {
      // The API returns the full new pet object, including its new ID
      const addedPet = await apiAddPet(newPetData, token);
      setPets((prevState) => ({
        ...prevState,
        content: [...(prevState.content || []), addedPet],
      }));
      return { success: true };
    } catch (error) {
      console.error("Failed to add pet:", error);
      return { success: false, error: error.message };
    }
  };

  // [NEW] updatePet function
  const updatePet = async (petId, updatedPetData) => {
    if (!token) {
      return {
        success: false,
        error: "You must be logged in to update a pet.",
      };
    }
    try {
      const updatedPet = await apiUpdatePet(petId, updatedPetData, token);
      setPets((prevState) => ({
        ...prevState,
        content: (prevState.content || []).map((pet) =>
          pet.id === petId ? updatedPet : pet
        ),
      }));
      return { success: true };
    } catch (error) {
      console.error("Failed to update pet:", error);
      return { success: false, error: error.message };
    }
  };

  // [NEW] deletePet function
  const deletePet = async (petId) => {
    if (!token) {
      return {
        success: false,
        error: "You must be logged in to delete a pet.",
      };
    }
    try {
      await apiDeletePet(petId, token);
      setPets((prevState) => ({
        ...prevState,
        content: (prevState.content || []).filter((pet) => pet.id !== petId),
      }));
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
    getPrescriptionForPet,
    isLoading,
    refreshPets,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePets = () => {
  return useContext(PetContext);
};
