import React, { useState, useEffect, useRef } from 'react';
import Modal from 'react-modal';
import { updateProfile, changePassword, deleteAccount } from '../services/authService';

Modal.setAppElement('#root');

function AccountModal({ isOpen, onClose, user, onUserUpdate, onLogout }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmDeleteText, setConfirmDeleteText] = useState('');
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setAvatar(user?.avatar || '');
    setAvatarFile(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setConfirmDeleteText('');
    setError('');
    setLoading(false);
  }, [user, isOpen]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result.toString());
      setAvatarFile(file);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const updatedUser = await updateProfile({ name, avatar });
      onUserUpdate(updatedUser);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      await changePassword({ currentPassword, newPassword });
      onClose();
      alert('Password changed successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (confirmDeleteText !== 'DELETE') {
      setError('Please type "DELETE" to confirm account deletion.');
      return;
    }

    setLoading(true);
    try {
      await deleteAccount();
      onLogout();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className="modal"
      overlayClassName="modal-overlay"
    >
      <div className="modal-header">
        <h3>Manage Account</h3>
        <button onClick={onClose} className="modal-close">&times;</button>
      </div>

      <div className="modal-tabs">
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Update Profile
        </button>
        {!user?.googleId && (
          <button
            className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            Change Password
          </button>
        )}
        <button
          className={`tab-btn ${activeTab === 'delete' ? 'active' : ''}`}
          onClick={() => setActiveTab('delete')}
        >
          Delete Account
        </button>
      </div>

      <div className="modal-content">
        {activeTab === 'profile' && (
          <form onSubmit={handleUpdateProfile}>
            <label className="filter-label" htmlFor="profile-name">
              Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="filter-input"
              required
            />

            <label className="filter-label" htmlFor="profile-avatar-input">
              Avatar
            </label>
            <div className="avatar-upload-row">
              <img
                src={avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iNDAiIGN5PSI0MCIgcj0iNDAiIGZpbGw9IiNFNUU3RUIiLz4KPHBhdGggZD0iTTQwIDQwQzQ1LjUyMjggNDAgNTAgMzUuNTIyOCA1MCAzMEM1MCAyNC40NzcyIDQ1LjUyMjggMjAgNDAgMjBDMzQuNDc3MiAyMCAzMCAyNC40NzcyIDMwIDMwQzMwIDM1LjUyMjggMzQuNDc3MiA0MCA0MCA0MFoiIGZpbGw9IiM5Q0E0QUYiLz4KPC9zdmc+'}
                alt="Avatar Preview"
                className="avatar-preview"
              />
              <div>
                <button
                  type="button"
                  className="btn btn-secondary upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload avatar
                </button>
                <input
                  id="profile-avatar-input"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <p className="upload-note">Choose a square image under 3MB.</p>
              </div>
            </div>
            <label className="filter-label" htmlFor="profile-avatar-url">
              Or paste avatar URL
            </label>
            <input
              id="profile-avatar-url"
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="filter-input"
              placeholder="https://example.com/avatar.jpg"
            />

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Profile'}
            </button>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword}>
            <label className="filter-label" htmlFor="current-password">
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="filter-input"
              required
            />

            <label className="filter-label" htmlFor="new-password">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="filter-input"
              required
            />

            <label className="filter-label" htmlFor="confirm-password">
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="filter-input"
              required
            />

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        )}

        {activeTab === 'delete' && (
          <div>
            <p>Deleting your account will permanently remove all your data. This action cannot be undone.</p>
            
            <div style={{ marginTop: '20px', marginBottom: '20px' }}>
              <label className="filter-label" htmlFor="confirm-delete">
                Type "DELETE" to confirm
              </label>
              <input
                id="confirm-delete"
                type="text"
                value={confirmDeleteText}
                onChange={(e) => setConfirmDeleteText(e.target.value)}
                className="filter-input"
                placeholder="Type DELETE here"
                style={{ textTransform: 'uppercase' }}
              />
            </div>

            {error && <div className="auth-error">{error}</div>}
            <button onClick={handleDeleteAccount} className="btn delete-btn" disabled={loading}>
              {loading ? 'Deleting...' : 'Delete Account'}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default AccountModal;