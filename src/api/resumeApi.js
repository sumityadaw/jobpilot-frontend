
import axiosInstance from "./axiosInstance";

// Upload a resume

export const uploadResume = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axiosInstance.post(
        "/api/resume/upload",
        formData
    );

    return response.data;
};


// Get uploaded resume details
export const getMyResume = async () => {
    const response = await axiosInstance.get("/api/resume");
    return response.data;
};

// Download resume
export const downloadResume = async () => {
    const response = await axiosInstance.get(
        "/api/resume/download",
        {
            responseType: "blob"
        }
    );

    return response.data;
};

// Delete resume
export const deleteResume = async () => {
    const response = await axiosInstance.delete("/api/resume");
    return response.data;
};
