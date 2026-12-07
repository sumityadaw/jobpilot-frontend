
import { useEffect, useState } from "react";
import { getAllJobs, searchJobs, getJobById } from "../api/jobApi";
import { createApplication } from "../api/applicationApi";

function FindJobs() {
    const [jobs, setJobs] = useState([]);
    const [filters, setFilters] = useState({
        keyword: "",
        location: "",
        skill: "",
        source: "",
    });

    const [selectedJob, setSelectedJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [applyingId, setApplyingId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        loadJobs();
    }, []);

    const loadJobs = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getAllJobs();
            setJobs(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load jobs. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (event) => {
        const { name, value } = event.target;
        setFilters((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSearch = async (event) => {
        event.preventDefault();

        try {
            setLoading(true);
            setError("");
            setMessage("");

            const activeFilters = Object.fromEntries(
                Object.entries(filters).filter(([, value]) => value.trim() !== "")
            );

            const data = Object.keys(activeFilters).length
                ? await searchJobs(activeFilters)
                : await getAllJobs();

            setJobs(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Job search failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClear = () => {
        setFilters({
            keyword: "",
            location: "",
            skill: "",
            source: "",
        });
        setMessage("");
        setError("");
        loadJobs();
    };

    const handleViewDetails = async (jobId) => {
        try {
            setDetailsLoading(true);
            setError("");
            const job = await getJobById(jobId);
            setSelectedJob(job);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load job details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        try {
            setApplyingId(jobId);
            setError("");
            setMessage("");

            await createApplication(jobId, {
                coverLetter: "",
                notes: "",
            });

            setMessage("Draft application created successfully. You can review it in Applications.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not create application. Check whether you already applied."
            );
        } finally {
            setApplyingId(null);
        }
    };

    return (
        <section className="find-jobs-page">
            <div className="find-jobs-heading">
                <div>
                    <h2>Discover Opportunities 🔍</h2>
                    <p>Find jobs that match your skills and career goals.</p>
                </div>
                <span className="jobs-count">{jobs.length} jobs found</span>
            </div>

            <form className="job-search-form" onSubmit={handleSearch}>
                <input
                    name="keyword"
                    value={filters.keyword}
                    onChange={handleFilterChange}
                    placeholder="Job title or keyword"
                />

                <input
                    name="location"
                    value={filters.location}
                    onChange={handleFilterChange}
                    placeholder="Location"
                />

                <input
                    name="skill"
                    value={filters.skill}
                    onChange={handleFilterChange}
                    placeholder="Skill (e.g. Java)"
                />

                <input
                    name="source"
                    value={filters.source}
                    onChange={handleFilterChange}
                    placeholder="Source (e.g. Naukri)"
                />

                <button type="submit" className="primary-button">
                    Search Jobs
                </button>

                <button
                    type="button"
                    className="clear-search-button"
                    onClick={handleClear}
                >
                    Clear
                </button>
            </form>

            {message && <div className="jobs-success">{message}</div>}
            {error && <div className="jobs-error">{error}</div>}

            {loading ? (
                <div className="panel">
                    <p>Loading available jobs...</p>
                </div>
            ) : jobs.length === 0 ? (
                <div className="panel empty-jobs">
                    <div>📭</div>
                    <h3>No jobs found</h3>
                    <p>Try changing your search filters.</p>
                </div>
            ) : (
                <div className="find-jobs-grid">
                    {jobs.map((job) => (
                        <article className="find-job-card" key={job.id}>
                            <div className="find-job-card-top">
                                <div className="company-logo">
                                    {job.companyName?.charAt(0)?.toUpperCase() || "J"}
                                </div>
                                <span className="job-source">
                                    {job.source || "Job listing"}
                                </span>
                            </div>

                            <h3>{job.jobTitle}</h3>
                            <p className="job-company">{job.companyName}</p>

                            <div className="job-meta">
                                <span>📍 {job.location || "Location not specified"}</span>
                                <span>💼 {job.experienceRequired ?? "Not specified"} years</span>
                            </div>

                            <p className="job-salary">
                                💰 {job.salary || "Salary not specified"}
                            </p>

                            <p className="job-skills">
                                <strong>Required skills:</strong>{" "}
                                {job.requiredSkills || "Not specified"}
                            </p>

                            <div className="find-job-actions">
                                <button
                                    className="secondary-button"
                                    onClick={() => handleViewDetails(job.id)}
                                >
                                    View Details
                                </button>

                                <button
                                    className="primary-button"
                                    disabled={applyingId === job.id}
                                    onClick={() => handleApply(job.id)}
                                >
                                    {applyingId === job.id ? "Applying..." : "Apply"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {detailsLoading && (
                <div className="job-modal-backdrop">
                    <div className="job-modal">
                        <p>Loading job details...</p>
                    </div>
                </div>
            )}

            {selectedJob && (
                <div
                    className="job-modal-backdrop"
                    onClick={() => setSelectedJob(null)}
                >
                    <div
                        className="job-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            className="modal-close"
                            onClick={() => setSelectedJob(null)}
                            aria-label="Close job details"
                        >
                            ×
                        </button>

                        <span className="job-source">
                            {selectedJob.source || "Job listing"}
                        </span>
                        <h2>{selectedJob.jobTitle}</h2>
                        <h3>{selectedJob.companyName}</h3>

                        <p>📍 {selectedJob.location || "Location not specified"}</p>
                        <p>💰 {selectedJob.salary || "Salary not specified"}</p>
                        <p>
                            💼 Experience:{" "}
                            {selectedJob.experienceRequired ?? "Not specified"} years
                        </p>

                        <h4>Required Skills</h4>
                        <p>{selectedJob.requiredSkills || "Not specified"}</p>

                        <h4>Job Description</h4>
                        <p className="job-description">
                            {selectedJob.jobDescription || "No description available."}
                        </p>

                        {selectedJob.jobUrl && (
                            <a
                                href={selectedJob.jobUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="external-job-link"
                            >
                                Open Original Job Posting ↗
                            </a>
                        )}

                        <button
                            className="primary-button modal-apply"
                            disabled={applyingId === selectedJob.id}
                            onClick={() => handleApply(selectedJob.id)}
                        >
                            {applyingId === selectedJob.id
                                ? "Creating Draft..."
                                : "Create Application Draft"}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default FindJobs;
