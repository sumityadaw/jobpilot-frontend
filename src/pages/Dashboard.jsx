
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { getAllJobs } from "../api/jobApi";
import { getMyApplications } from "../api/applicationApi";
import { getMyProfile } from "../api/profileApi";

import FindJobs from "./FindJobs";
import Applications from "./Applications";
import ApplicationReview from "./ApplicationReview";
import Profile from "./Profile";
import Resume from "./Resume";
import Settings from "./Settings";
import JobMatches from "./JobMatches";

const navigation = [
    { name: "Dashboard", icon: "🏠" },
    { name: "My Profile", icon: "👤" },
    { name: "My Resume", icon: "📄" },
    { name: "Find Jobs", icon: "🔍" },
    { name: "Job Matches", icon: "🎯" },
    { name: "Applications", icon: "📨" },
    { name: "Application Review", icon: "✅" },
    { name: "Settings", icon: "⚙️" },
];

function Dashboard() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [activePage, setActivePage] = useState("Dashboard");
    const [profile, setProfile] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        let mounted = true;

        const loadDashboard = async () => {
            setLoading(true);
            setErrors([]);

            const results = await Promise.allSettled([
                getMyProfile(),
                getAllJobs(),
                getMyApplications(),
            ]);

            if (!mounted) return;

            const newErrors = [];

            if (results[0].status === "fulfilled") {
                setProfile(results[0].value);
            } else {
                newErrors.push("Could not load your profile.");
            }

            if (results[1].status === "fulfilled") {
                setJobs(
                    Array.isArray(results[1].value)
                        ? results[1].value
                        : []
                );
            } else {
                newErrors.push("Could not load jobs.");
            }

            if (results[2].status === "fulfilled") {
                setApplications(
                    Array.isArray(results[2].value)
                        ? results[2].value
                        : []
                );
            } else {
                newErrors.push("Could not load applications.");
            }

            setErrors(newErrors);
            setLoading(false);
        };

        loadDashboard();

        return () => {
            mounted = false;
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const countStatus = (status) =>
        applications.filter((app) => app.status === status).length;

    const pendingReviews = countStatus("READY_FOR_REVIEW");

    const stats = [
        {
            title: "Total Jobs",
            value: jobs.length,
            icon: "💼",
            color: "blue",
            change: "Jobs available",
        },
        {
            title: "Job Matches",
            value: "—",
            icon: "🎯",
            color: "purple",
            change: "Matching API integration pending",
        },
        {
            title: "Applications",
            value: applications.length,
            icon: "📨",
            color: "orange",
            change: "Your applications",
        },
        {
            title: "Pending Reviews",
            value: pendingReviews,
            icon: "⏳",
            color: "green",
            change: "Awaiting your approval",
        },
    ];

    const handleNavigation = (page) => {
        setActivePage(page);
    };

    return (
        <div className="app-layout">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">J</div>
                    <span>JobPilot</span>
                </div>

                <p className="menu-label">MAIN MENU</p>

                <nav>
                    {navigation.map((item) => (
                        <button
                            key={item.name}
                            className={`nav-item ${
                                activePage === item.name ? "active" : ""
                            }`}
                            onClick={() => handleNavigation(item.name)}
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">

                    <div className="help-card">
                        <span>💡</span>
                        <strong>Need help?</strong>
                        <p>
                            Let JobPilot help you find your next opportunity.
                        </p>
                    </div>

                    <div className="user-info">
                        <div className="avatar">
                            {profile?.name?.charAt(0)?.toUpperCase() || "J"}
                        </div>

                        <div>
                            <strong>{profile?.name || "Job Seeker"}</strong>
                            <small>{profile?.email || "JobPilot Member"}</small>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        🚪 Sign Out
                    </button>

                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="main-content">

                <header className="topbar">

                    <div>
                        <h2>{activePage}</h2>

                        <p>
                            Welcome back, {profile?.name || "Job Seeker"}!
                            Let's move your career forward.
                        </p>
                    </div>

                    <div className="topbar-right">

                        <button
                            className="notification"
                            aria-label="Notifications"
                        >
                            🔔
                        </button>

                        <div className="avatar">
                            {profile?.name?.charAt(0)?.toUpperCase() || "J"}
                        </div>

                        <button
                            className="topbar-logout"
                            onClick={handleLogout}
                        >
                            <span>↪</span> Sign Out
                        </button>

                    </div>
                </header>

                {loading ? (

                    <section className="panel">
                        <h3>Loading your JobPilot dashboard...</h3>
                        <p>Please wait while we retrieve your data.</p>
                    </section>

                ) : (

                    <>

                        {errors.length > 0 && (
                            <div
                                style={{
                                    padding: "14px",
                                    marginBottom: "20px",
                                    background: "#fff0f0",
                                    color: "#c33",
                                    borderRadius: "10px",
                                    fontSize: "13px",
                                }}
                            >
                                {errors.map((error) => (
                                    <p key={error}>{error}</p>
                                ))}
                            </div>
                        )}

                            {/* DASHBOARD PAGE */}
                            {activePage === "Dashboard" ? (

                                <>
                                    <section className="welcome-banner">

                                        <div>
                                        <span className="banner-tag">
                                            YOUR CAREER COMPANION
                                        </span>

                                            <h1>
                                                Find your next opportunity 🚀
                                            </h1>

                                            <p>
                                                Manage your profile, discover jobs
                                                and track applications in one place.
                                            </p>

                                            <button
                                                className="primary-button"
                                                onClick={() =>
                                                    setActivePage("Find Jobs")
                                                }
                                            >
                                                Explore Jobs →
                                            </button>
                                        </div>

                                        <div className="banner-illustration">
                                            💼
                                        </div>

                                    </section>

                                    {/* STATISTICS */}
                                    <section className="stats-grid">

                                        {stats.map((stat) => (
                                            <div
                                                className="stat-card"
                                                key={stat.title}
                                            >
                                                <div
                                                    className={`stat-icon ${stat.color}`}
                                                >
                                                    {stat.icon}
                                                </div>

                                                <p>{stat.title}</p>
                                                <h2>{stat.value}</h2>
                                                <small>{stat.change}</small>
                                            </div>
                                        ))}

                                    </section>

                                    {/* DASHBOARD CONTENT */}
                                    <section className="content-grid">

                                        <div className="panel jobs-panel">

                                            <div className="panel-heading">

                                                <div>
                                                    <h3>Latest Jobs</h3>
                                                    <p>
                                                        Jobs retrieved from your backend
                                                    </p>
                                                </div>

                                                <button
                                                    className="text-button"
                                                    onClick={() =>
                                                        setActivePage("Find Jobs")
                                                    }
                                                >
                                                    View all →
                                                </button>

                                            </div>

                                            {jobs.length === 0 ? (

                                                <p>
                                                    No jobs found. Add jobs through
                                                    your API.
                                                </p>

                                            ) : (

                                                jobs.slice(0, 5).map((job) => (

                                                    <div
                                                        className="job-row"
                                                        key={job.id}
                                                    >

                                                        <div className="company-logo">
                                                            {job.companyName?.charAt(0) || "J"}
                                                        </div>

                                                        <div className="job-details">

                                                            <strong>
                                                                {job.jobTitle}
                                                            </strong>

                                                            <span>
                                                            {job.companyName} ·{" "}
                                                                {job.location}
                                                        </span>

                                                            <span className="job-status">
                                                            {job.source || "Job listing"}
                                                        </span>

                                                        </div>

                                                        <div className="match-score">
                                                            <small>
                                                                Job #{job.id}
                                                            </small>
                                                        </div>

                                                    </div>

                                                ))

                                            )}

                                        </div>

                                        {/* APPLICATION OVERVIEW */}
                                        <div className="panel activity-panel">

                                            <h3>Application Overview</h3>
                                            <p>Your application progress</p>

                                            <div className="progress-circle">
                                                <div>
                                                    <strong>
                                                        {applications.length}
                                                    </strong>
                                                    <small>Total</small>
                                                </div>
                                            </div>

                                            {[
                                                ["Draft", "DRAFT", "orange-dot"],
                                                ["Ready for Review", "READY_FOR_REVIEW", "purple-dot"],
                                                ["Approved", "APPROVED", "green-dot"],
                                                ["Submitted", "SUBMITTED", "green-dot"],
                                                ["Rejected", "REJECTED", "orange-dot"],
                                                ["Failed", "FAILED", "orange-dot"],
                                            ].map(([label, status, dot]) => (

                                                <div
                                                    className="activity-item"
                                                    key={status}
                                                >
                                                    <span className={`dot ${dot}`}></span>
                                                    {label}

                                                    <strong>
                                                        {countStatus(status)}
                                                    </strong>
                                                </div>

                                            ))}

                                        </div>

                                    </section>
                                </>

                            ) : activePage === "Find Jobs" ? (

                                <FindJobs />
                            ) : activePage === "Job Matches" ? (
                                <JobMatches />

                            ) : activePage === "Applications" ? (

                                <Applications />

                            ) : activePage === "Application Review" ? (

                                <ApplicationReview />

                            ) : activePage === "My Profile" ? (

                                <Profile />

                            ) : activePage === "My Resume" ? (

                                <Resume />

                            ) : activePage === "Settings" ? (

                                <Settings />

                            ) : (

                                <section className="panel placeholder-panel">

                                    <div className="placeholder-icon">🚀</div>

                                    <h2>{activePage}</h2>

                                    <p>
                                        This page is coming next.
                                        We are connecting your JobPilot features.
                                    </p>

                                    <button
                                        className="primary-button"
                                        onClick={() =>
                                            setActivePage("Dashboard")
                                        }
                                    >
                                        Back to Dashboard
                                    </button>

                                </section>

                            )}

                    </>

                )}

            </main>
        </div>
    );
}

export default Dashboard;
