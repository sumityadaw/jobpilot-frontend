
import axiosInstance from "./axiosInstance";

export const getMyApplications = async () => {
    const response = await axiosInstance.get("/api/applications");
    return response.data;
};

export const createApplication = async (jobId, data) => {
    const response = await axiosInstance.post(
        `/api/applications/${jobId}`,
        data
    );
    return response.data;
};

export const getApplicationById = async (id) => {
    const response = await axiosInstance.get(
        `/api/applications/${id}`
    );
    return response.data;
};

export const updateApplication = async (id, data) => {
    const response = await axiosInstance.put(
        `/api/applications/${id}`,
        data
    );
    return response.data;
};

export const prepareApplication = async (id) => {
    const response = await axiosInstance.post(
        `/api/applications/${id}/prepare`
    );
    return response.data;
};

export const approveApplication = async (id) => {
    const response = await axiosInstance.post(
        `/api/applications/${id}/approve`
    );
    return response.data;
};

export const rejectApplication = async (id) => {
    const response = await axiosInstance.post(
        `/api/applications/${id}/reject`
    );
    return response.data;
};
