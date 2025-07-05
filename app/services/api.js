const API_BASE_URL = "https://your-backend-api.com/api"; // Replace this with your actual backend URL later

// --- MOCK DATABASE (to be replaced by real API calls) ---
const MOCK_USER_DB = {
  "d9b7a428-9d48-4e8c-a128-2c49a1d417a5": {
    id: "d9b7a428-9d48-4e8c-a128-2c49a1d417a5",
    email: "user@email.com",
    password: "password123",
    name: "Olivia Bennett",
    phone_number: "555-123-4567",
    address: "123 Maple Street, Anytown",
    image_url: null,
    is_verified: true,
  },
};
// --- END MOCK DATABASE ---

const simulateNetworkDelay = (ms = 500) =>
  new Promise((res) => setTimeout(res, ms));

// --- Auth Service ---
export const apiLogin = async (email, password) => {
  await simulateNetworkDelay();
  const foundUser = Object.values(MOCK_USER_DB).find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );

  if (foundUser && foundUser.password === password) {
    if (!foundUser.is_verified) {
      throw new Error("unverified");
    }
    return foundUser;
  } else {
    throw new Error("Invalid email or password.");
  }
};

export const apiRegister = async (userData) => {
  await simulateNetworkDelay();
  const existingUser = Object.values(MOCK_USER_DB).find(
    (u) => u.email.toLowerCase() === userData.email.toLowerCase()
  );
  if (existingUser) {
    throw new Error("User with this email already exists.");
  }
  const newUser = {
    id: `uuid-${Date.now()}`,
    ...userData,
    is_verified: false,
    image_url: null,
  };
  MOCK_USER_DB[newUser.id] = newUser;
  return newUser;
};

export const apiChangePassword = async (
  userId,
  currentPassword,
  newPassword
) => {
  await simulateNetworkDelay();
  const user = MOCK_USER_DB[userId];
  if (!user || user.password !== currentPassword) {
    throw new Error("Your current password is not correct.");
  }
  user.password = newPassword;
  return { success: true };
};

export const apiUpdateUserProfile = async (userId, updatedData) => {
  await simulateNetworkDelay();
  if (MOCK_USER_DB[userId]) {
    MOCK_USER_DB[userId] = { ...MOCK_USER_DB[userId], ...updatedData };
    return MOCK_USER_DB[userId];
  }
  throw new Error("User not found.");
};
