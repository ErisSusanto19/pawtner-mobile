import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { apiGetMyPets, apiAddPet } from "../services/api";

const PetContext = createContext();

export const PetProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [pets, setPets] = useState({ content: [] }); // Initialize with the expected object structure
  const [isLoading, setIsLoading] = useState(false);

  const fetchPetsForUser = useCallback(async (userId, authToken) => {
    if (!userId || !authToken) {
      setPets({ content: [] });
      return;
    }
    setIsLoading(true);
    try {
      const userPets = await apiGetMyPets(authToken);
      // Ensure the state is always an object with a 'content' array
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
      console.error("No token available to add pet.");
      return { success: false, error: "You must be logged in to add a pet." };
    }

    try {
      const addedPet = await apiAddPet(newPetData, token);

      setPets((currentPetsState) => {
        const newState = { ...currentPetsState };
        const currentContent = Array.isArray(newState.content)
          ? newState.content
          : [];
        newState.content = [...currentContent, addedPet];
        return newState;
      });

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
