
import api from "../api/axios";

const getProfile = async (signal) => {
  const response = await api.get("/user/profile", { signal });
  return response.data;
};

const updateProfile = async (profileData) => {
  const response = await api.put("/user/profile", profileData);
  return response.data;
};

async function uploadPhoto(file) {
  const form = new FormData();
  form.append("photo", file);
  const response = await api.put("/user/profile/photo", form);
  return response.data;
}

async function removePhoto() {
  const response = await api.delete("/user/profile/photo");
  return response.data;
}

const profileService = {
  getProfile,
  updateProfile,
  uploadPhoto,
  removePhoto,
};

export default profileService;
