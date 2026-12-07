
import { useEffect, useRef, useState } from "react";
import {
    uploadResume,
    getMyResume,
    downloadResume,
    deleteResume
} from "../api/resumeApi";

import "./Resume.css";

function Resume() {
    const [resume, setResume] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fileInputRef = useRef(null);

    const loadResume = async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getMyResume();
            setResume(data);
        } catch (err) {
            if (err.response?.status === 404) {
                setResume(null);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load resume details."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadResume();
    }, []);

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        setError("");
        setSuccess("");
        setSelectedFile(null);

        if (!file) return;

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setError("Please select a PDF file.");
            event.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError("Please select a PDF resume first.");
            return;
        }

        setUploading(true);
        setError("");
        setSuccess("");

        try {
            await uploadResume(selectedFile);

            setSelectedFile(null);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            await loadResume();
            setSuccess("Resume uploaded successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Resume upload failed. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async () => {
        setDownloading(true);
        setError("");

        try {
            const blob = await downloadResume();

            const fileUrl = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = fileUrl;
            link.download = resume?.originalFileName || "resume.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(fileUrl);
        } catch (err) {
            setError(
                "Unable to download resume. Please try again."
            );
        } finally {
            setDownloading(false);
        }
    };

    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete your resume?"
        );

        if (!confirmed) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            await deleteResume();
            setResume(null);
            setSelectedFile(null);
            setSuccess("Resume deleted successfully.");

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete resume."
            );
        } finally {
            setDeleting(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes == null) return "Not available";

        if (bytes < 1024) {
            return `${bytes} Bytes`;
        }

        if (bytes < 1024 * 1024) {
            return `${(bytes / 1024).toFixed(2)} KB`;
        }

        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleString();
    };

    return (
        <div className="resume-page">
            <div className="resume-heading">
                <div>
                    <span className="resume-eyebrow">
                        DOCUMENT MANAGEMENT
                    </span>

                    <h1>My Resume</h1>

                    <p>
                        Upload and manage your resume for better job
                        recommendations and applications.
                    </p>
                </div>

                <div className="resume-heading-icon">📄</div>
            </div>

            {error && (
                <div className="resume-alert resume-error">
                    ⚠️ {error}
                </div>
            )}

            {success && (
                <div className="resume-alert resume-success">
                    ✅ {success}
                </div>
            )}

            <div className="resume-content-grid">
                <section className="resume-card resume-upload-card">
                    <div className="resume-card-heading">
                        <div className="resume-card-icon upload-icon">
                            ⬆️
                        </div>

                        <div>
                            <h2>Upload Resume</h2>
                            <p>
                                Upload your latest professional resume.
                            </p>
                        </div>
                    </div>

                    <div className="resume-drop-area">
                        <div className="resume-upload-symbol">📁</div>

                        <h3>
                            {selectedFile
                                ? selectedFile.name
                                : "Choose your resume"}
                        </h3>

                        <p>
                            PDF format only
                        </p>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={handleFileChange}
                            className="resume-file-input"
                            id="resume-file"
                        />

                        <label
                            htmlFor="resume-file"
                            className="resume-choose-button"
                        >
                            Browse Files
                        </label>
                    </div>

                    {selectedFile && (
                        <div className="resume-selected-file">
                            <span>📄 {selectedFile.name}</span>
                            <span>
                                {formatFileSize(selectedFile.size)}
                            </span>
                        </div>
                    )}

                    <button
                        type="button"
                        className="resume-primary-button"
                        onClick={handleUpload}
                        disabled={!selectedFile || uploading}
                    >
                        {uploading
                            ? "Uploading..."
                            : resume
                                ? "Replace Resume"
                                : "Upload Resume"}
                    </button>

                    <p className="resume-note">
                        Your uploaded resume is associated with your
                        JobPilot account.
                    </p>
                </section>

                <section className="resume-card resume-details-card">
                    <div className="resume-card-heading">
                        <div className="resume-card-icon details-icon">
                            📋
                        </div>

                        <div>
                            <h2>Resume Details</h2>
                            <p>
                                Information extracted from your resume.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="resume-empty-state">
                            Loading resume details...
                        </div>
                    ) : resume ? (
                        <>
                            <div className="resume-file-preview">
                                <div className="resume-pdf-icon">
                                    PDF
                                </div>

                                <div className="resume-file-info">
                                    <h3>{resume.originalFileName}</h3>
                                    <p>
                                        {formatFileSize(resume.fileSize)}
                                    </p>
                                </div>

                                <span className="resume-status">
                                    Uploaded
                                </span>
                            </div>

                            <div className="resume-info-list">
                                <div className="resume-info-row">
                                    <span>Resume ID</span>
                                    <strong>
                                        {resume.resumeId ?? "—"}
                                    </strong>
                                </div>

                                <div className="resume-info-row">
                                    <span>Experience</span>
                                    <strong>
                                        {resume.estimatedExperienceYears != null
                                            ? `${resume.estimatedExperienceYears} years`
                                            : "Not available"}
                                    </strong>
                                </div>

                                <div className="resume-info-row">
                                    <span>Uploaded On</span>
                                    <strong>
                                        {formatDate(resume.uploadedAt)}
                                    </strong>
                                </div>
                            </div>

                            <div className="resume-skills-section">
                                <h3>Extracted Skills</h3>

                                {resume.extractedSkills?.length > 0 ? (
                                    <div className="resume-skills">
                                        {resume.extractedSkills.map(
                                            (skill, index) => (
                                                <span key={`${skill}-${index}`}>
                                                    {skill}
                                                </span>
                                            )
                                        )}
                                    </div>
                                ) : (
                                    <p className="resume-no-skills">
                                        No skills extracted yet.
                                    </p>
                                )}
                            </div>

                            <div className="resume-actions">
                                <button
                                    type="button"
                                    className="resume-download-button"
                                    onClick={handleDownload}
                                    disabled={downloading}
                                >
                                    {downloading
                                        ? "Downloading..."
                                        : "⬇ Download"}
                                </button>

                                <button
                                    type="button"
                                    className="resume-delete-button"
                                    onClick={handleDelete}
                                    disabled={deleting}
                                >
                                    {deleting
                                        ? "Deleting..."
                                        : "🗑 Delete"}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="resume-empty-state">
                            <div>📄</div>
                            <h3>No Resume Uploaded</h3>
                            <p>
                                Upload your resume to see its details here.
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default Resume;
