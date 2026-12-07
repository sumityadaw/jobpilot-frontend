
import axiosInstance from "./axiosInstance";


export const getAllJobs = async () => {
    const response = await axiosInstance.get("/api/jobs");
    return response.data;
};

export const searchJobs = async (filters) => {
    const response = await axiosInstance.get("/api/jobs/search", {
        params: filters,
    });
    return response.data;
};

export const getJobById = async (id) => {
    const response = await axiosInstance.get(`/api/jobs/${id}`);
    return response.data;
};
