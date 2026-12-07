
import axiosInstance from "./axiosInstance";

export const getJobMatches = async () => {
    const response = await axiosInstance.get("/api/jobs/matches");
    return response.data;
};

export const getJobMatchById = async (jobId) => {
    const response = await axiosInstance.get(
        `/api/jobs/${jobId}/match`
    );
    return response.data;
};
