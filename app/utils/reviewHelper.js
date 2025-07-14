import AsyncStorage from "@react-native-async-storage/async-storage";

const REVIEWED_ITEMS_KEY = "@pawtner_reviewed_items";

export const getReviewedIds = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(REVIEWED_ITEMS_KEY);
    const items = jsonValue != null ? JSON.parse(jsonValue) : [];
    return new Set(items);
  } catch (e) {
    console.error("Failed to fetch reviewed items from storage", e);
    return new Set();
  }
};

export const addReviewedId = async (id) => {
  try {
    const currentIds = await getReviewedIds();
    currentIds.add(id);
    const jsonValue = JSON.stringify(Array.from(currentIds));
    await AsyncStorage.setItem(REVIEWED_ITEMS_KEY, jsonValue);
  } catch (e) {
    console.error("Failed to save reviewed item to storage", e);
  }
};
