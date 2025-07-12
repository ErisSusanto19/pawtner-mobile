const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL + "/api";

const handleApiResponse = async (response) => {
  if (response.status === 204) {
    return;
  }
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(
      `The server returned an invalid response. Status: ${response.status}`
    );
  }

  if (!response.ok) {
    const error = new Error(
      data.message || "An unknown server error occurred."
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data.data || data;
};

export const apiLogin = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(
      "Could not connect to the server. Please check the ngrok tunnel status."
    );
  }

  if (!response.ok) {
    const error = new Error(
      json.message || `HTTP error! status: ${response.status}`
    );
    error.status = response.status;
    error.data = json;
    throw error;
  }

  return json.data;
};

export const apiRegister = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/auth/register/customer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: userData.email,
      phoneNumber: userData.phone_number,
      password: userData.password,
      name: userData.name,
      address: userData.address || "",
    }),
  });
  const json = await response.json();
  if (!response.ok) {
    throw new Error(json.message || "Registration failed");
  }
  return json;
};

export const apiVerifyCode = async (email, verificationCode) => {
  const response = await fetch(`${API_BASE_URL}/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, verificationCode }),
  });
  return handleApiResponse(response);
};

export const apiResendVerification = async (email) => {
  const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  return handleApiResponse(response);
};

export const apiForgotPassword = async (email) => {
  const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  return handleApiResponse(response);
};

export const apiChangePassword = async (oldPassword, newPassword, token) => {
  const response = await fetch(`${API_BASE_URL}/users/change-password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ oldPassword, newPassword }),
  });
  return handleApiResponse(response);
};

export const apiUpdateUserProfile = async (userId, updatedData, token) => {
  const formData = new FormData();

  const userData = {
    name: updatedData.name,
    address: updatedData.address,
    phone: updatedData.phone_number,
  };

  formData.append("user", {
    string: JSON.stringify(userData),
    type: "application/json",
    name: "user",
  });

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

  const response = await fetch(`${API_BASE_URL}/users`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return await handleApiResponse(response);
};

export const apiGetMyPets = async (token) => {
  const response = await fetch(`${API_BASE_URL}/pets`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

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

  formData.append("pet", {
    string: JSON.stringify(petJson),
    type: "application/json",
    name: "pet",
  });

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

export const apiAddPet = async (petData, token) => {
  const formData = createPetFormData(petData);
  const response = await fetch(`${API_BASE_URL}/pets`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return await handleApiResponse(response);
};

export const apiUpdatePet = async (petId, petData, token) => {
  const formData = createPetFormData(petData);
  const response = await fetch(`${API_BASE_URL}/pets/${petId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return await handleApiResponse(response);
};

export const apiDeletePet = async (petId, token) => {
  const response = await fetch(`${API_BASE_URL}/pets/${petId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return await handleApiResponse(response);
};

export const apiLoginWithGoogle = async (idToken) => {
  const response = await fetch(`${API_BASE_URL}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  return await handleApiResponse(response);
};

export const apiGetUserProfile = async (userId, token) => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiCheckoutOrder = async (token, latitude, longitude) => {
  try {
    console.log("[API] Attempting to checkout order...");
    const params = new URLSearchParams({
      latitude: latitude,
      longitude: longitude,
    }).toString();
    const response = await fetch(`${API_BASE_URL}/orders/checkout?${params}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    });
    console.log(
      "[API] Checkout Order Request URL:",
      `${API_BASE_URL}/orders/checkout?${params}`
    );

    const data = await handleApiResponse(response);
    console.log("[API] Checkout successful. Received snapToken.");
    return data;
  } catch (error) {
    console.error("[API] Checkout failed:", error.message);
    throw error;
  }
};

export const apiCheckoutBooking = async (bookingData, token) => {
  const {
    petId,
    serviceId,
    startTime,
    endTime,
    latitude,
    longitude,
    totalPrice,
  } = bookingData;
  try {
    console.log("[API] Attempting to checkout booking...");
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        petId,
        serviceId,
        startTime,
        endTime,
        latitude,
        longitude,
        totalPrice,
      }),
    });

    const data = await handleApiResponse(response);
    console.log("[API] Booking checkout successful. Received snapToken.");
    return data;
  } catch (error) {
    console.error("[API] Booking checkout failed:", error);
    throw error;
  }
};

export const apiGetAllProducts = async (params = {}) => {
  const queryParams = { ...params };

  if (queryParams.name === "") {
    delete queryParams.name;
  }

  const query = new URLSearchParams(queryParams).toString();
  const response = await fetch(`${API_BASE_URL}/products?${query}`);
  return handleApiResponse(response);
};

export const apiGetAllServices = async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${API_BASE_URL}/services?${query}`);
  return handleApiResponse(response);
};

export const apiUpdatePushToken = async (pushToken, token) => {
  try {
    console.log("[API] Updating push token on server...");
    const response = await fetch(`${API_BASE_URL}/users/me/push-token`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ pushToken }),
    });
    return await handleApiResponse(response);
  } catch (error) {
    console.error("[API] Failed to update push token:", error);
  }
};

export const apiGetBusinessById = async (businessId) => {
  try {
    console.log(`[API] Fetching business details for ID: ${businessId}`);
    const response = await fetch(`${API_BASE_URL}/business/${businessId}`);
    const businessData = await handleApiResponse(response);

    // console.log(
    //   'Data Mentah dari API:',
    //   JSON.stringify(businessData, null, 2)
    // );

    if (businessData) {
      const transformedData = {
        ...businessData,
        businessName: businessData.businessName,
        about: businessData.description,
        phoneNumber: businessData.businessPhone,
        address: businessData.businessAddress,
        emergencyPhoneNumber: businessData.emergencyPhone,
      };

      // console.log(
      //   'Data Setelah Transformasi:',
      //   JSON.stringify(transformedData, null, 2)
      // );

      return transformedData;
    }

    return businessData;
  } catch (error) {
    console.error(`[API] Failed to fetch business ${businessId}:`, error);
    return { businessName: "Unknown Shop", about: "N/A", phoneNumber: "N/A" };
  }
};

export const apiGetCart = async (token) => {
  const response = await fetch(`${API_BASE_URL}/cart`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (response.status === 204 || response.status === 404) {
    return null;
  }
  return await handleApiResponse(response);
};

export const apiAddToCart = async (productId, quantity, businessId, token) => {
  const response = await fetch(`${API_BASE_URL}/cart`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ productId, quantity, businessId }),
  });
  return await handleApiResponse(response);
};

export const apiUpdateCartItem = async (cartItemId, quantity, token) => {
  const response = await fetch(`${API_BASE_URL}/cart`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ cartItemId, quantity }),
  });
  return await handleApiResponse(response);
};

export const apiDeleteCartItem = async (cartItemId, token) => {
  const response = await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error("Failed to delete item from cart");
  }
};

export const apiClearCart = async (token) => {
  const response = await fetch(`${API_BASE_URL}/cart`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiGetNearbyEmergencyBusinesses = async (
  latitude,
  longitude,
  token
) => {
  const params = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    radiusKm: 15,
  }).toString();

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(
    `${API_BASE_URL}/business/nearby/emergency?${params}`,
    {
      headers: headers,
    }
  );
  return await handleApiResponse(response);
};

export const apiGetMyOrders = async (token) => {
  const response = await fetch(`${API_BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiGetMyBookings = async (token) => {
  const response = await fetch(`${API_BASE_URL}/bookings`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiGetBookingById = async (bookingId, token) => {
  const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiGetProductById = async (productId) => {
  const response = await fetch(`${API_BASE_URL}/products/${productId}`);
  return await handleApiResponse(response);
};

const handleAiApiResponse = async (response) => {
  if (!response.ok) {
    const error = new Error("Failed to get a response from the AI service.");
    error.status = response.status;
    throw error;
  }
  return response.json();
};

export const apiGetFunFact = async (token) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        message:
          "Tell me a short, surprising, and interesting fun fact about pets that would delight a pet owner. Start directly with the fact, without any preamble. Be concise.",
      }),
    });
    const json = await handleApiResponse(response);
    return json.reply;
  } catch (error) {
    console.error("[API] Failed to fetch fun fact:", error);
    return "Did you know? A dog's sense of smell is at least 40x better than ours!";
  }
};

export const apiGetOrderById = async (orderId, token) => {
  const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiCalculateOrderPrice = async (latitude, longitude, token) => {
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
  }).toString();
  const response = await fetch(
    `${API_BASE_URL}/orders/calculate-price?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return handleApiResponse(response);
};

export const apiCalculateBookingPrice = async (
  serviceId,
  latitude,
  longitude,
  token
) => {
  const params = new URLSearchParams({
    serviceId: serviceId,
    latitude: latitude,
    longitude: longitude,
  }).toString();
  const response = await fetch(
    `${API_BASE_URL}/bookings/calculate-price?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return handleApiResponse(response);
};

export const apiGetNearbyBusinesses = async (
  latitude,
  longitude,
  token,
  businessType = null
) => {
  const params = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    radiusKm: 20,
  });

  if (businessType) {
    params.append("type", businessType);
  }

  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/business/nearby?${params}`, {
    headers,
  });
  return handleApiResponse(response);
};

export const apiGetPetById = async (petId, token) => {
  const response = await fetch(`${API_BASE_URL}/pets/${petId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};
