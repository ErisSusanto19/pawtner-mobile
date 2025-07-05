import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";

const allPetsData = [
  {
    id: "1",
    owner_id: "d9b7a428-9d48-4e8c-a128-2c49a1d417a5",
    name: "Buddy",
    species: "Dog",
    breed: "Golden Retriever",
    gender: "Male",
    birth_date: "2022-01-15",
    image_url:
      "https://res.cloudinary.com/demo/image/upload/v1683534592/dog.jpg",
  },
  {
    id: "2",
    owner_id: "d9b7a428-9d48-4e8c-a128-2c49a1d417a5",
    name: "Whiskers",
    species: "Cat",
    breed: "Domestic Shorthair",
    gender: "Female",
    birth_date: "2020-05-20",
    image_url: null,
  },
  {
    id: "3",
    owner_id: "another-user-uuid",
    name: "Chirpy",
    species: "Bird",
    breed: "Cockatiel",
    gender: "Male",
    birth_date: "2023-11-10",
    image_url: null,
  },
];

const allPrescriptionsData = [
  {
    id: "101",
    pet_id: "1",
    issuing_business_id: "vet-1",
    issue_date: "2024-06-20",
    notes: "Follow up in 2 weeks.",
  },
];

const allPrescriptionItemsData = [
  {
    id: "1001",
    prescription_id: "101",
    medication_name: "Metronidazole @500mg",
    dosage: "1 tablet",
    frequency: "Twice a day",
    duration_days: 10,
    instructions: "Give with food to avoid stomach upset.",
  },
  {
    id: "1002",
    prescription_id: "101",
    medication_name: "Probiotic Supplement",
    dosage: "1 capsule",
    frequency: "Once a day",
    duration_days: 14,
    instructions: "Give one hour after Metronidazole.",
  },
];

const PetContext = createContext();

export const PetProvider = ({ children }) => {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPetsForUser = useCallback((userId) => {
    setIsLoading(true);
    setTimeout(() => {
      const userPets = allPetsData.filter((p) => p.owner_id === userId);
      setPets(userPets);
      setIsLoading(false);
    }, 300);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchPetsForUser(user.id);
    } else {
      setPets([]);
    }
  }, [user, fetchPetsForUser]);

  const getPrescriptionForPet = (petId) => {
    const prescription = allPrescriptionsData.find((p) => p.pet_id === petId);
    if (!prescription) {
      return null;
    }

    const items = allPrescriptionItemsData.filter(
      (item) => item.prescription_id === prescription.id
    );
    const pet = allPetsData.find((p) => p.id === petId);

    return {
      ...prescription,
      pet,
      items,
    };
  };

  const addPet = (newPetData) => {
    const newPet = {
      id: Date.now().toString(),
      owner_id: user.id,
      ...newPetData,
      image_url: null,
    };

    allPetsData.push(newPet);
    setPets((currentPets) => [...currentPets, newPet]);
  };

  const value = { pets, addPet, getPrescriptionForPet, isLoading };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePets = () => {
  return useContext(PetContext);
};
