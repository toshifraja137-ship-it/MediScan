import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/profile.css";
import api from "../services/api";

const Profile = () => {
  const { user, updateProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData({
      ...passwordData,
      [name]: value,
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("All fields are required");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordMessage(response.data.message);

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordError(error.response?.data?.message || "Something went wrong");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleEdit = () => {
    setName(user?.name || "");
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setError("");
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await updateProfile({ name });

      setMessage("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your MediScan account information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user?.name?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="profile-info">
          <h2>{user?.name || "User"}</h2>
          <p>{user?.email || "No email available"}</p>
          <span className="profile-badge">MediScan Member</span>
        </div>
      </div>

      <div className="profile-details">
        <div className="profile-details-header">
          <h2>Account Information</h2>

          {!isEditing && (
            <button className="edit-profile-btn" onClick={handleEdit}>
              Edit Profile
            </button>
          )}
        </div>

        {message && <p className="profile-success">{message}</p>}

        {error && <p className="form-error">{error}</p>}

        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <div className="profile-edit-group">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="profile-detail-item">
              <span>Email Address</span>
              <strong>{user?.email || "—"}</strong>
            </div>

            <div className="profile-actions">
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </button>

              <button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-detail-item">
              <span>Full Name</span>
              <strong>{user?.name || "—"}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Email Address</span>
              <strong>{user?.email || "—"}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Account Status</span>
              <strong className="account-active">Active</strong>
            </div>
          </>
        )}
      </div>
      <div className="security-card">
        <div className="security-header">
          <h2>Security Settings</h2>
          <p>Update your account password</p>
        </div>

        <form onSubmit={handlePasswordSubmit}>
          <div className="profile-edit-group">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
            />
          </div>

          <div className="profile-edit-group">
            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
            />
          </div>

          <div className="profile-edit-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
            />
          </div>

          {passwordError && <p className="profile-error">{passwordError}</p>}

          {passwordMessage && (
            <p className="profile-success">{passwordMessage}</p>
          )}

          <button type="submit" disabled={passwordLoading}>
            {passwordLoading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
