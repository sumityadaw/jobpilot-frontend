
import { useEffect, useState } from "react";
import {
    getMyApplications,
    approveApplication,
    rejectApplication,
} from "../api/applicationApi";

function ApplicationReview() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadApplications = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyApplications();

            setApplications(Array.isArray(data) ? data : []);
        } catch (err) {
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

    const handleApprove = async (id) => {
        if (!window.confirm("Are you sure you want to approve this application?")) {
            return;
        }

        try {
            setMessage("");
            await approveApplication(id);
            setMessage("Application approved successfully.");
            await loadApplications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to approve application."
            );
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm("Are you sure you want to reject this application?")) {
            return;
        }

        try {
            setMessage("");
            await rejectApplication(id);
            setMessage("Application rejected.");
            await loadApplications();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reject application."
            );
        }
    };

    const reviewApplications = applications.filter(
        (app) => app.status === "READY_FOR_REVIEW"
    );

    if (loading) {
        return <div className="panel">Loading applications...</div>;
    }

    return (
        <section className="applications-page">
            <div className="page-heading">
                <div>
                    <h1>Application Review</h1>
                    <p>Review your prepared job applications before taking action.</p>
                </div>

                <button className="primary-button" onClick={loadApplications}>
                    Refresh
                </button>
            </div>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>{reviewApplications.length}</h3>
                    <p>Waiting for Review</p>
                </div>
            </div>

            {reviewApplications.length === 0 ? (
                <div className="panel empty-state">
                    <h2>No applications waiting for review</h2>
                    <p>
                        Prepare a draft application from the Applications page.
                        It will appear here when its status becomes READY_FOR_REVIEW.
                    </p>
                </div>
            ) : (
                <div className="application-list">
                    {reviewApplications.map((app) => (
                        <article className="panel application-card" key={app.id}>
                            <div>
                                <h2>{app.jobTitle || app.job?.title || "Job Application"}</h2>
                                <p>
                                    {app.companyName || app.job?.companyName || "Company not available"}
                                </p>
                                <p>Status: {app.status}</p>
                                <p>Application ID: {app.id}</p>
                            </div>

                            <div className="application-actions">
                                <button
                                    className="primary-button"
                                    onClick={() => handleApprove(app.id)}
                                >
                                    Approve
                                </button>

                                <button
                                    className="secondary-button"
                                    onClick={() => handleReject(app.id)}
                                >
                                    Reject
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default ApplicationReview;
