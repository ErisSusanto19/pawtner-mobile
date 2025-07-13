import apiClient from "./apiClient";

export const apiLogin = (email, password) => {
  return apiClient.post("/auth/login", { email, password });
};

export const apiRegister = (userData) => {
  return apiClient.post("/auth/register/customer", {
    email: userData.email,
    phoneNumber: userData.phone_number,
    password: userData.password,
    name: userData.name,
    address: userData.address || "",
  });
};

export const apiVerifyCode = (email, verificationCode) => {
  return apiClient.post("/auth/verify", { email, verificationCode });
};

export const apiResendVerification = (email) => {
  return apiClient.post("/auth/resend-verification", { email });
};

export const apiForgotPassword = (email) => {
  return apiClient.post("/auth/forgot-password", { email });
};

export const apiChangePassword = (oldPassword, newPassword) => {
  return apiClient.patch("/users/change-password", {
    oldPassword,
    newPassword,
  });
};

export const apiUpdateUserProfile = (updatedData) => {
  const formData = new FormData();
  const userData = {
    name: updatedData.name,
    address: updatedData.address,
    phone: updatedData.phone_number,
  };

  formData.append("user", JSON.stringify(userData));

  if (updatedData.deleteImage) {
    formData.append("deleteImage", "true");
  }

  if (updatedData.image_url && updatedData.image_url.startsWith("file://")) {
    const uri = updatedData.image_url;
    const fileType = uri.split(".").pop();
    const fileName = `profile-image.${fileType}`;
    formData.append("profileImage", {
      uri,
      name: fileName,
      type: `image/${fileType}`,
    });
  }

  return apiClient.put("/users", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const apiGetMyPets = () => apiClient.get("/pets");

const createPetFormData = (petData) => {
  const formData = new FormData();
  const petJson = {
    name: petData.name,
    species: petData.species,
    breed: petData.breed || "",
    age: parseInt(petData.age, 10) || 0,
    notes: petData.notes || "",
    gender: petData.gender,
  };

  formData.append("pet", JSON.stringify(petJson));

  if (petData.deleteImage) {
    formData.append("deleteImage", "true");
  }

  if (petData.imageUri && petData.imageUri.startsWith("file://")) {
    const uri = petData.imageUri;
    const fileType = uri.split(".").pop();
    const fileName = `photo.${fileType}`;
    formData.append("image", {
      uri,
      name: fileName,
      type: `image/${fileType}`,
    });
  }
  return formData;
};

export const apiAddPet = (petData) => {
  const formData = createPetFormData(petData);
  return apiClient.post("/pets", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const apiUpdatePet = (petId, petData) => {
  const formData = createPetFormData(petData);
  return apiClient.put(`/pets/${petId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const apiDeletePet = (petId) => apiClient.delete(`/pets/${petId}`);

export const apiLoginWithGoogle = (idToken) => {
  return apiClient.post("/auth/google", { idToken });
};

export const apiGetUserProfile = (userId) => apiClient.get(`/users/${userId}`);

// Refactored to use apiClient (from develop)
export const apiCheckoutOrder = (payload) => {
  return apiClient.post(`/orders/checkout`, payload);
};

// Refactored to use apiClient (from develop)
export const apiCheckoutBooking = (bookingData) => {
  return apiClient.post("/bookings", bookingData);
};

// Refactored to use apiClient (from develop)
export const apiGetAllProducts = (params = {}) => {
  if (params.name === "") delete params.name;
  return apiClient.get("/products", { params });
};

// Refactored to use apiClient (from develop)
export const apiGetAllServices = (params = {}) => {
  return apiClient.get("/services", { params });
};

// Refactored to use apiClient (from develop)
export const apiUpdatePushToken = (pushToken) => {
  return apiClient.put("/users/me/push-token", { pushToken });
};

// Refactored to use apiClient (from develop)
export const apiGetBusinessById = (businessId) => {
  return apiClient.get(`/business/${businessId}`);
};

// Refactored to use apiClient (from develop)
export const apiGetCart = () => apiClient.get("/cart");

// Refactored to use apiClient (from develop)
export const apiAddToCart = (productId, quantity, businessId) => {
  return apiClient.post("/cart", { productId, quantity, businessId });
};

// Refactored to use apiClient (from develop)
export const apiUpdateCartItem = (cartItemId, quantity) => {
  return apiClient.put("/cart", { cartItemId, quantity });
};

// Refactored to use apiClient (from develop)
export const apiDeleteCartItem = (cartItemId) => {
  return apiClient.delete(`/cart/${cartItemId}`);
};

// Refactored to use apiClient (from develop)
export const apiClearCart = () => apiClient.delete("/cart");

// Refactored to use apiClient (from develop)
export const apiRemoveItemsFromCart = (itemIds) => {
  return apiClient.delete("/cart/items", { data: { itemIds } });
};

// New from develop
export const apiCalculateBookingPrice = (serviceId, latitude, longitude) => {
  return apiClient.get(
    `/bookings/calculate-price?serviceId=${serviceId}&latitude=${latitude}&longitude=${longitude}`
  );
};

export const apiCalculateOrderPrice = (payload) => {
  return apiClient.post("/orders/calculate-price", payload);
};

// Combined logic for nearby businesses
export const apiGetNearbyBusinesses = (
  latitude,
  longitude,
  radiusKm = 20,
  businessType = null,
  hasEmergencyServices = null,
  statusRealtime = null
) => {
  const params = { lat: latitude, lon: longitude, radiusKm: radiusKm };
  if (businessType) params.type = businessType;
  if (hasEmergencyServices !== null)
    params.hasEmergencyServices = hasEmergencyServices;
  if (statusRealtime) params.statusRealtime = statusRealtime;
  return apiClient.get("/business/nearby", { params });
};

// Specific emergency business call using the generic one
export const apiGetNearbyEmergencyBusinesses = (latitude, longitude) => {
  return apiGetNearbyBusinesses(
    latitude,
    longitude,
    15,
    null,
    true,
    "ACCEPTING_PATIENTS"
  );
};

// New from develop
export const apiGetMyOrders = () => apiClient.get("/orders");
export const apiGetMyBookings = () => apiClient.get("/bookings");
export const apiGetBookingById = (bookingId) => {
  return apiClient.get(`/bookings/${bookingId}`);
};
export const apiGetProductById = (productId) => {
  return apiClient.get(`/products/${productId}`);
};
export const apiGetFunFact = () => {
  return apiClient.post("/ai/chat", {
    message:
      "Tell me a short, surprising, and interesting fun fact about pets that would delight a pet owner. Start directly with the fact, without any preamble. Be concise.",
  });
};
export const apiGetOrderById = (orderId) => {
  return apiClient.get(`/orders/${orderId}`);
};

// New from HEAD (apiGetPetById) - using apiClient
export const apiGetPetById = (petId) => {
  return apiClient.get(`/pets/${petId}`);
};

export const apiAddReview = (reviewData) => {
  // The API endpoint is POST /api/reviews
  // The reviewData object should contain rating, comment, and one of
  // businessId, productId, or serviceId.
  return apiClient.post("/reviews", reviewData);
};
