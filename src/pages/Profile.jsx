
import { useEffect, useState } from "react";
import {
    getMyProfile,
    updateMyProfile,
} from "../api/profileApi";
import "./Profile.css";

const initialForm = {
    name: "",
    email: "",
    phone: "",
    location: "",
    skills: "",
    experienceYears: "",
    currentCtc: "",
    expectedCtc: "",
    noticePeriod: "",
    summary: "",
};

function Profile() {
    const [form, setForm] = useState(initialForm);
    const [originalForm, setOriginalForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        let mounted = true;

        const loadProfile = async () => {
            try {
                const data = await getMyProfile();

                const profileData = {
                    name: data.name ?? "",
                    email: data.email ?? "",
                    phone: data.phone ?? "",
                    location: data.location ?? "",
                    skills: data.skills ?? "",
                    experienceYears: data.experienceYears ?? "",
                    currentCtc: data.currentCtc ?? "",
                    expectedCtc: data.expectedCtc ?? "",
                    noticePeriod: data.noticePeriod ?? "",
                    summary: data.summary ?? "",
                };

                if (mounted) {
                    setForm(profileData);
                    setOriginalForm(profileData);
                }
            } catch (err) {
                if (mounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load your profile."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            mounted = false;
        };
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setMessage("");
        setError("");
    };

    const handleReset = () => {
        setForm(originalForm);
        setError("");
        setMessage("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setMessage("");

        const numericFields = [
            form.experienceYears,
            form.currentCtc,
            form.expectedCtc,
        ];

        if (
            numericFields.some(
                (value) =>
                    value !== "" &&
                    (!Number.isFinite(Number(value)) || Number(value) < 0)
            )
        ) {
            setError("Enter valid non-negative numbers.");
            setSaving(false);
            return;
        }

        const profileData = {
            phone: form.phone.trim(),
            location: form.location.trim(),
            skills: form.skills.trim(),
            experienceYears:
                form.experienceYears === ""
                    ? 0
                    : Number(form.experienceYears),
            currentCtc:
                form.currentCtc === ""
                    ? 0
                    : Number(form.currentCtc),
            expectedCtc:
                form.expectedCtc === ""
                    ? 0
                    : Number(form.expectedCtc),
            noticePeriod: form.noticePeriod.trim(),
            summary: form.summary.trim(),
        };

        try {
            const updatedProfile =
                await updateMyProfile(profileData);

            const updatedForm = {
                ...form,
                ...updatedProfile,
            };

            setForm(updatedForm);
            setOriginalForm(updatedForm);
            setMessage("Profile updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <section className="profile-loading">
                <div className="profile-spinner"></div>
                <p>Loading your profile...</p>
            </section>
        );
    }

    const initial = form.name
        ? form.name.charAt(0).toUpperCase()
        : "J";

    return (
        <div className="profile-page">

            <div className="profile-heading">
                <div>
                    <span className="profile-eyebrow">
                        ACCOUNT SETTINGS
                    </span>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal and professional information.
                    </p>
                </div>

                <div className="profile-heading-icon">👤</div>
            </div>

            <div className="profile-banner">
                <div className="profile-avatar">
                    {initial}
                </div>

                <div className="profile-banner-info">
                    <h2>{form.name || "Your Name"}</h2>
                    <p>{form.email || "Your email address"}</p>
                    <span>JobPilot Member</span>
                </div>
            </div>

            {message && (
                <div className="profile-alert success-alert">
                    ✓ {message}
                </div>
            )}

            {error && (
                <div className="profile-alert error-alert">
                    ⚠ {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <section className="profile-card">
                    <div className="profile-section-heading">
                        <div className="profile-section-icon personal-icon">
                            👤
                        </div>
                        <div>
                            <h2>Personal Information</h2>
                            <p>Your basic account details</p>
                        </div>
                    </div>

                    <div className="profile-form-grid">

                        <div className="profile-field">
                            <label>Full Name</label>
                            <input
                                type="text"
                                value={form.name}
                                disabled
                                readOnly
                            />
                            <small>Name cannot be changed here.</small>
                        </div>

                        <div className="profile-field">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={form.email}
                                disabled
                                readOnly
                            />
                            <small>Email cannot be changed here.</small>
                        </div>

                        <div className="profile-field">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                            />
                        </div>

                        <div className="profile-field">
                            <label>Location</label>
                            <input
                                type="text"
                                name="location"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="City, State"
                            />
                        </div>

                    </div>
                </section>

                <section className="profile-card">
                    <div className="profile-section-heading">
                        <div className="profile-section-icon professional-icon">
                            💼
                        </div>
                        <div>
                            <h2>Professional Information</h2>
                            <p>Details employers need to know about you</p>
                        </div>
                    </div>

                    <div className="profile-field full-width-field">
                        <label>Professional Skills</label>
                        <textarea
                            name="skills"
                            value={form.skills}
                            onChange={handleChange}
                            placeholder="Java, Spring Boot, MySQL, Microservices"
                            rows="3"
                        />
                        <small>
                            Separate your skills with commas.
                        </small>
                    </div>

                    <div className="profile-form-grid">

                        <div className="profile-field">
                            <label>Experience (Years)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.1"
                                name="experienceYears"
                                value={form.experienceYears}
                                onChange={handleChange}
                                placeholder="e.g. 3"
                            />
                        </div>

                        <div className="profile-field">
                            <label>Current CTC (LPA)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.1"
                                name="currentCtc"
                                value={form.currentCtc}
                                onChange={handleChange}
                                placeholder="e.g. 10"
                            />
                        </div>

                        <div className="profile-field">
                            <label>Expected CTC (LPA)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.1"
                                name="expectedCtc"
                                value={form.expectedCtc}
                                onChange={handleChange}
                                placeholder="e.g. 16"
                            />
                        </div>

                        <div className="profile-field">
                            <label>Notice Period</label>
                            <input
                                type="text"
                                name="noticePeriod"
                                value={form.noticePeriod}
                                onChange={handleChange}
                                placeholder="e.g. 30 Days"
                            />
                        </div>

                    </div>

                    <div className="profile-field full-width-field">
                        <label>Professional Summary</label>
                        <textarea
                            name="summary"
                            value={form.summary}
                            onChange={handleChange}
                            placeholder="Write a short professional summary about your experience and skills..."
                            rows="5"
                        />
                    </div>
                </section>

                <div className="profile-actions">
                    <button
                        type="button"
                        className="profile-reset-button"
                        onClick={handleReset}
                        disabled={saving}
                    >
                        Reset Changes
                    </button>

                    <button
                        type="submit"
                        className="profile-save-button"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "✓ Save Profile"}
                    </button>
                </div>

            </form>
        </div>
    );
}

export default Profile;
