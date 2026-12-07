
import { useEffect, useState } from "react";
import { getMyProfile } from "../api/profileApi";
import "./Settings.css";

const defaultSettings = {
    preferredRole: "",
    preferredLocation: "",
    minSalary: "",
    maxSalary: "",
    jobAlerts: true,
    applicationAlerts: true,
    approvalRequired: true,
};

export default function Settings() {
    const [profile, setProfile] = useState({});
    const [settings, setSettings] = useState(defaultSettings);
    const [message, setMessage] = useState("");

    useEffect(() => {
        getMyProfile()
            .then(setProfile)
            .catch((error) => console.error("Profile loading failed:", error));

        const saved = localStorage.getItem("jobpilot_settings");

        if (saved) {
            try {
                setSettings({ ...defaultSettings, ...JSON.parse(saved) });
            } catch {
                setSettings(defaultSettings);
            }
        }
    }, []);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setSettings((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSave = () => {
        localStorage.setItem("jobpilot_settings", JSON.stringify(settings));
        setMessage("Settings saved successfully!");

        setTimeout(() => setMessage(""), 3000);
    };

    const handleReset = () => {
        setSettings(defaultSettings);
        localStorage.removeItem("jobpilot_settings");
        setMessage("Settings restored to defaults.");

        setTimeout(() => setMessage(""), 3000);
    };

    return (
        <div className="settings-page">
            <div className="settings-heading">
                <div>
                    <span className="settings-eyebrow">PREFERENCES</span>
                    <h1>Settings</h1>
                    <p>Manage your JobPilot account and application preferences.</p>
                </div>
                <div className="settings-heading-icon">⚙️</div>
            </div>

            {message && <div className="settings-success">{message}</div>}

            <section className="settings-card">
                <div className="settings-card-heading">
                    <span className="settings-icon">👤</span>
                    <div>
                        <h2>Account Information</h2>
                        <p>Your registered JobPilot account details</p>
                    </div>
                </div>

                <div className="settings-grid">
                    <div className="settings-field">
                        <label>Full Name</label>
                        <input value={profile.name || ""} disabled />
                    </div>

                    <div className="settings-field">
                        <label>Email Address</label>
                        <input value={profile.email || ""} disabled />
                    </div>
                </div>
            </section>

            <section className="settings-card">
                <div className="settings-card-heading">
                    <span className="settings-icon">🎯</span>
                    <div>
                        <h2>Job Preferences</h2>
                        <p>Tell JobPilot what kind of jobs you are looking for</p>
                    </div>
                </div>

                <div className="settings-grid">
                    <div className="settings-field">
                        <label>Preferred Job Role</label>
                        <input
                            name="preferredRole"
                            value={settings.preferredRole}
                            onChange={handleChange}
                            placeholder="e.g. Java Backend Developer"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Preferred Location</label>
                        <input
                            name="preferredLocation"
                            value={settings.preferredLocation}
                            onChange={handleChange}
                            placeholder="e.g. Bengaluru"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Minimum Salary (LPA)</label>
                        <input
                            type="number"
                            name="minSalary"
                            value={settings.minSalary}
                            onChange={handleChange}
                            placeholder="e.g. 10"
                            min="0"
                        />
                    </div>

                    <div className="settings-field">
                        <label>Maximum Salary (LPA)</label>
                        <input
                            type="number"
                            name="maxSalary"
                            value={settings.maxSalary}
                            onChange={handleChange}
                            placeholder="e.g. 16"
                            min="0"
                        />
                    </div>
                </div>
            </section>

            <section className="settings-card">
                <div className="settings-card-heading">
                    <span className="settings-icon">🤖</span>
                    <div>
                        <h2>Application Automation</h2>
                        <p>Control how JobPilot handles job applications</p>
                    </div>
                </div>

                <div className="settings-toggle-row">
                    <div>
                        <strong>Require approval before submission</strong>
                        <p>Review and approve every application before it is submitted.</p>
                    </div>

                    <input
                        type="checkbox"
                        name="approvalRequired"
                        checked={settings.approvalRequired}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-warning">
                    For safety, this preference is enabled by default. Saving this
                    setting does not itself submit applications.
                </div>
            </section>

            <section className="settings-card">
                <div className="settings-card-heading">
                    <span className="settings-icon">🔔</span>
                    <div>
                        <h2>Notifications</h2>
                        <p>Choose which updates you want to receive</p>
                    </div>
                </div>

                <div className="settings-toggle-row">
                    <div>
                        <strong>Job match notifications</strong>
                        <p>Get updates when matching jobs are available.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="jobAlerts"
                        checked={settings.jobAlerts}
                        onChange={handleChange}
                    />
                </div>

                <div className="settings-toggle-row">
                    <div>
                        <strong>Application notifications</strong>
                        <p>Get updates about your application status.</p>
                    </div>
                    <input
                        type="checkbox"
                        name="applicationAlerts"
                        checked={settings.applicationAlerts}
                        onChange={handleChange}
                    />
                </div>
            </section>

            <div className="settings-actions">
                <button className="settings-reset" onClick={handleReset}>
                    Reset Defaults
                </button>
                <button className="settings-save" onClick={handleSave}>
                    Save Settings
                </button>
            </div>
        </div>
    );
}
