
import { useEffect, useState } from "react";

import { getJobMatches } from "../api/jobMatchApi";
import { createApplication } from "../api/applicationApi";

import "./JobMatches.css";

function JobMatches() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [applyingId, setApplyingId] = useState(null);

    const loadMatches = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getJobMatches();

            setJobs(Array.isArray(response) ? response : []);
        } catch (err) {
            console.error("Job Matches Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load job matches."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMatches();
    }, []);

    const handleApply = async (jobId) => {
        try {
            setApplyingId(jobId);
            setError("");
            setSuccess("");

            await createApplication(jobId, {
                coverLetter: "",
                notes: ""
            });

            setSuccess(
                "Draft application created successfully. Check your Applications page."
            );
        } catch (err) {
            console.error("Draft Application Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create draft application."
            );
        } finally {
            setApplyingId(null);
        }
    };

    const averageMatch = jobs.length
        ? jobs.reduce(
        (total, job) => total + Number(job.matchScore || 0),
        0
    ) / jobs.length
        : 0;

    if (loading) {
        return (
            <div className="job-matches-page">
                <div className="matches-loading">
                    Loading your job matches...
                </div>
            </div>
        );
    }

    return (
        <div className="job-matches-page">

            <div className="matches-header">
                <div>
                    <h1>Job Matches</h1>
                    <p>
                        Find opportunities based on your resume,
                        skills and experience.
                    </p>
                </div>

                <button
                    className="matches-refresh-button"
                    onClick={loadMatches}
                >
                    ↻ Refresh Matches
                </button>
            </div>

            {error && (
                <div className="matches-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="matches-alert success">
                    {success}
                </div>
            )}

            <div className="matches-summary">

                <div className="matches-summary-card">
                    <span className="summary-icon">🎯</span>
                    <div>
                        <h2>{jobs.length}</h2>
                        <p>Matching Jobs</p>
                    </div>
                </div>

                <div className="matches-summary-card">
                    <span className="summary-icon">⭐</span>
                    <div>
                        <h2>{averageMatch.toFixed(1)}%</h2>
                        <p>Average Match Score</p>
                    </div>
                </div>

            </div>

            <div className="matches-section-heading">
                <h2>Recommended Opportunities</h2>
                <span>{jobs.length} jobs found</span>
            </div>

            {jobs.length === 0 ? (
                <div className="matches-empty">
                    <div className="empty-icon">🔍</div>

                    <h2>No Job Matches Found</h2>

                    <p>
                        No matching jobs are currently available.
                        Update your profile or resume and try again.
                    </p>

                    <button
                        className="matches-refresh-button"
                        onClick={loadMatches}
                    >
                        Try Again
                    </button>
                </div>
            ) : (
                <div className="matches-grid">

                    {jobs.map((job) => {
                        const matchScore = Number(job.matchScore || 0);
                        const skillScore = Number(
                            job.skillMatchPercentage || 0
                        );
                        const experienceScore = Number(
                            job.experienceMatchPercentage || 0
                        );

                        return (
                            <div
                                className="match-job-card"
                                key={job.jobId}
                            >

                                <div className="match-card-top">

                                    <div className="company-avatar">
                                        {(job.companyName || "C")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="match-percentage">
                                        <strong>
                                            {matchScore.toFixed(1)}%
                                        </strong>
                                        <span>Overall Match</span>
                                    </div>

                                </div>

                                <h3>{job.jobTitle}</h3>

                                <p className="match-company">
                                    {job.companyName}
                                </p>

                                <div className="match-job-details">
                                    <span>📍 {job.location || "Not specified"}</span>
                                    <span>💰 {job.salary || "Not specified"}</span>
                                    <span>🌐 {job.source || "Unknown source"}</span>
                                </div>

                                <div className="match-progress">
                                    <div
                                        className="match-progress-fill"
                                        style={{
                                            width: `${Math.max(
                                                0,
                                                Math.min(matchScore, 100)
                                            )}%`
                                        }}
                                    />
                                </div>

                                <div className="match-breakdown">

                                    <div>
                                        <span>Skill Match</span>
                                        <strong>
                                            {skillScore.toFixed(1)}%
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Experience Match</span>
                                        <strong>
                                            {experienceScore.toFixed(1)}%
                                        </strong>
                                    </div>

                                </div>

                                <div className="experience-details">
                                    <span>
                                        Your Experience:{" "}
                                        <strong>
                                            {job.candidateExperience ?? 0} years
                                        </strong>
                                    </span>

                                    <span>
                                        Required Experience:{" "}
                                        <strong>
                                            {job.requiredExperience ?? 0} years
                                        </strong>
                                    </span>
                                </div>

                                <div className="skills-section">
                                    <h4>Matched Skills</h4>

                                    <div className="skill-tags">
                                        {job.matchedSkills?.length > 0 ? (
                                            job.matchedSkills.map(
                                                (skill, index) => (
                                                    <span
                                                        className="skill-tag matched"
                                                        key={index}
                                                    >
                                                        {skill}
                                                    </span>
                                                )
                                            )
                                        ) : (
                                            <span className="no-skills">
                                                No matched skills
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="skills-section">
                                    <h4>Missing Skills</h4>

                                    <div className="skill-tags">
                                        {job.missingSkills?.length > 0 ? (
                                            job.missingSkills.map(
                                                (skill, index) => (
                                                    <span
                                                        className="skill-tag missing"
                                                        key={index}
                                                    >
                                                        {skill}
                                                    </span>
                                                )
                                            )
                                        ) : (
                                            <span className="no-skills">
                                                No missing skills
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="match-card-actions">

                                    {job.jobUrl && (
                                        <a
                                            className="match-view-job"
                                            href={job.jobUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View Original Job ↗
                                        </a>
                                    )}

                                    <button
                                        className="match-apply-button"
                                        onClick={() =>
                                            handleApply(job.jobId)
                                        }
                                        disabled={
                                            applyingId === job.jobId ||
                                            !job.jobId
                                        }
                                    >
                                        {applyingId === job.jobId
                                            ? "Creating Draft..."
                                            : "Create Draft Application →"}
                                    </button>

                                </div>

                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
}

export default JobMatches;
