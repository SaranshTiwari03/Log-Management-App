import React, { useState } from 'react';
import AccountModal from './AccountModal';

function TopBar({ user, activePage, onChangePage, onUserUpdate, onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);

  const handleLogout = () => {
    onLogout();
    setShowDropdown(false);
  };

  const handleAccountManagement = () => {
    setShowAccountModal(true);
    setShowDropdown(false);
  };

  const navItems = [
    { key: 'logs', label: 'Logs' },
    ...(user?.role === 'admin' ? [{ key: 'users', label: 'User Management' }] : [])
  ];

  return (
    <>
      <div className="top-bar">
        <div className="top-bar-left">
          <h1 className="app-title">Log Ingestor & Query Interface</h1>
          <div className="top-nav">
            {navItems.map((item) => (
              <button
                key={item.key}
                className={`nav-btn ${activePage === item.key ? 'active' : ''}`}
                onClick={() => onChangePage(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="top-bar-right">
          <div className="user-info">
            <span className="user-name">{user?.name || user?.email}</span>
            <div className="avatar-container" onClick={() => setShowDropdown(!showDropdown)}>
              <img
                src={user?.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNFNUU3RUIiLz4KPHBhdGggZD0iTTIwIDIwQzIyLjc2MTQgMjAgMjUgMTcuNzYxNCAyNSAxNUMyNSAxMi4yMzg2IDIyLjc2MTQgMTAgMjAgMTBDMTcuMjM4NiAxMCAxNSAxMi4yMzg2IDE1IDE1QzE1IDE3Ljc2MTQgMTcuNzYxNCAyMCAyMCAyMFoiIGZpbGw9IiM5Q0E0QUYiLz4KPC9zdmc+'}
                alt="User Avatar"
                className="user-avatar"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNFNUU3RUIiLz4KPHBhdGggZD0iTTIwIDIwQzIyLjc2MTQgMjAgMjUgMTcuNzYxNCAyNSAxNUMyNSAxMi4yMzg2IDIyLjc2MTQgMTAgMjAgMTBDMTcuMjM4NiAxMCAxNSAxMi4yMzg2IDE1IDE1QzE1IDE3Ljc2MTQgMTcuNzYxNCAyMCAyMCAyMFoiIGZpbGw9IiM5Q0E0QUYiLz4KPC9zdmc+';
                }}
              />
              <span className="dropdown-arrow">{showDropdown ? '▲' : '▼'}</span>
            </div>
            {showDropdown && (
              <div className="dropdown-menu">
                <button onClick={handleAccountManagement} className="dropdown-item">
                  Manage Account
                </button>
                <button onClick={handleLogout} className="dropdown-item logout-btn">
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        user={user}
        onUserUpdate={onUserUpdate}
        onLogout={onLogout}
      />
    </>
  );
}

export default TopBar;