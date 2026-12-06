
import api from "../api/axios";

const getProfile = async (signal) => {
  const response = await api.get("/user/profile", { signal });
  return response.data;
};

const updateProfile = async (profileData) => {
  const response = await api.put("/user/profile", profileData);
  return response.data;
};

const profileService = {
  getProfile,
  updateProfile,
};

export default profileService;
