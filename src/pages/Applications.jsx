
import { useEffect, useState } from "react";
import {
    getMyApplications,
    updateApplication,
    prepareApplication,
} from "../api/applicationApi";

function Applications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [selectedApp, setSelectedApp] = useState(null);
    const [coverLetter, setCoverLetter] = useState("");
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const loadApplications = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyApplications();
            setApplications(data);
        } catch (err) {
            console.error("Applications loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load applications."
            );
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        loadApplications();
    }, []);

    const openEditor = (app) => {
        setSelectedApp(app);
        setCoverLetter(app.coverLetter || "");
        setNotes(app.notes || "");
        setMessage("");
    };

    const saveDraft = async () => {
        try {
            setSaving(true);
            setMessage("");

            await updateApplication(selectedApp.id, {
                coverLetter,
                notes,
            });

            setMessage("Draft updated successfully.");
            await loadApplications();

            setSelectedApp(null);
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                "Unable to update application."
            );
        } finally {
            setSaving(false);
        }
    };

    const prepareForReview = async (id) => {
        try {
            setMessage("");

            await prepareApplication(id);

            setMessage("Application prepared for review.");
            setSelectedApp(null);

            await loadApplications();
        } catch (err) {
            setMessage(
                err.response?.data?.message ||
                "Unable to prepare application."
            );
        }
    };

    const statusClass = (status) =>
        `application-status status-${String(status || "")
            .toLowerCase()
            .replaceAll("_", "-")}`;

    if (loading) {
        return <div className="applications-page">Loading applications...</div>;
    }

    return (
        <div className="applications-page">
            <div className="applications-heading">
                <div>
                    <h1>My Applications</h1>
                    <p>Track and manage your job applications.</p>
                </div>

                <div className="application-count">
                    {applications.length} Applications
                </div>
            </div>

            {error && <div className="application-error">{error}</div>}
            {message && <div className="application-message">{message}</div>}

            {applications.length === 0 ? (
                <div className="application-empty">
                    <h2>No applications yet</h2>
                    <p>Find a job and create your first application draft.</p>
                </div>
            ) : (
                <div className="applications-list">
                    {applications.map((app) => (
                        <div className="application-card" key={app.id}>
                            <div className="application-card-top">
                                <div>
                                    <h2>{app.jobTitle || "Untitled Job"}</h2>
                                    <p>{app.companyName || "Company not available"}</p>
                                </div>

                                <span className={statusClass(app.status)}>
                  {app.status?.replaceAll("_", " ")}
                </span>
                            </div>

                            <div className="application-details">
                <span>
                  📍 {app.location || "Location not specified"}
                </span>
                                <span>
                  📅 {app.createdAt
                                    ? new Date(app.createdAt).toLocaleDateString()
                                    : "Date unavailable"}
                </span>
                            </div>

                            <div className="application-actions">
                                <button onClick={() => openEditor(app)}>
                                    View / Edit
                                </button>

                                {app.status === "DRAFT" && (
                                    <button
                                        className="prepare-button"
                                        onClick={() => prepareForReview(app.id)}
                                    >
                                        Prepare for Review
                                    </button>
                                )}

                                {app.jobUrl && (
                                    <a
                                        href={app.jobUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        View Original Job
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedApp && (
                <div
                    className="application-modal-backdrop"
                    onClick={() => setSelectedApp(null)}
                >
                    <div
                        className="application-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="application-modal-close"
                            onClick={() => setSelectedApp(null)}
                        >
                            ✕
                        </button>

                        <h2>{selectedApp.jobTitle}</h2>
                        <p>{selectedApp.companyName}</p>

                        <label>Cover Letter</label>
                        <textarea
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                            maxLength={10000}
                            disabled={selectedApp.status !== "DRAFT"}
                        />

                        <label>Notes</label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            maxLength={2000}
                            disabled={selectedApp.status !== "DRAFT"}
                        />

                        <p>Status: {selectedApp.status}</p>

                        {selectedApp.status === "DRAFT" && (
                            <div className="application-modal-actions">
                                <button onClick={saveDraft} disabled={saving}>
                                    {saving ? "Saving..." : "Save Draft"}
                                </button>

                                <button
                                    className="prepare-button"
                                    onClick={() => prepareForReview(selectedApp.id)}
                                >
                                    Prepare for Review
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Applications;
