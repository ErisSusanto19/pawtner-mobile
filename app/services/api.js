const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL + "/api";

const handleApiResponse = async (response) => {
  // Check if the response is successful, but there's no content to parse
  if (response.status === 204) {
    return;
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    // This catches HTML responses (like ngrok page or server error pages)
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

  return data.data; // Return the "data" property from the CommonResponse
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

export const apiChangePassword = async (
  userId,
  currentPassword,
  newPassword,
  token
) => {
  console.warn(
    "apiChangePassword is not implemented against a real backend endpoint yet."
  );
  await new Promise((res) => setTimeout(res, 500));
  if (currentPassword !== "password123") {
    throw new Error("Your current password is not correct.");
  }
  return { success: true };
};

export const apiUpdateUserProfile = async (userId, updatedData, token) => {
  console.warn(
    "apiUpdateUserProfile is not implemented against a real backend endpoint yet."
  );
  await new Promise((res) => setTimeout(res, 500));
  return { ...updatedData };
};

export const apiGetMyPets = async (token) => {
  const response = await fetch(`${API_BASE_URL}/pets`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return await handleApiResponse(response);
};

export const apiAddPet = async (petData, token) => {
  const formData = new FormData();

  formData.append("name", petData.name);
  formData.append("species", petData.species);
  formData.append("breed", petData.breed || "");
  formData.append("age", petData.age || "0");
  formData.append("notes", petData.notes || "");
  if (petData.image_url) {
    const uri = petData.image_url;
    const uriParts = uri.split(".");
    const fileType = uriParts[uriParts.length - 1];

    formData.append("image", {
      uri,
      name: `photo.${fileType}`,
      type: `image/${fileType}`,
    });
  }

  const response = await fetch(`${API_BASE_URL}/pets`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      // 'Content-Type': 'multipart/form-data' is set automatically by fetch
    },
    body: formData,
  });

  return await handleApiResponse(response);
};
