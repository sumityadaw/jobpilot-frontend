
import axiosInstance from "./axiosInstance";

export const getMyProfile = async () => {
    const response = await axiosInstance.get("/api/profile/details");
    return response.data;
};

export const updateMyProfile = async (profileData) => {
    const response = await axiosInstance.put(
        "/api/profile",
        profileData
    );
    return response.data;
};
