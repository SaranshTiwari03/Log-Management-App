import React, { useState, useEffect } from 'react';
import { getUsers, updateUser, deleteUser } from '../services/authService';

function UserManagement({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'viewer', isActive: true });

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const fetchUsers = async () => {
    try {
      const result = await getUsers();
      const userList = Array.isArray(result) ? result : result.users || [];
      setUsers(userList);
    } catch (err) {
      setError('Failed to fetch users.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user._id);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
  };

  const handleSave = async () => {
    try {
      await updateUser(editingUser, editForm);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      setError('Failed to update user.');
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await deleteUser(userId);
      fetchUsers();
    } catch (err) {
      setError('Failed to delete user.');
    }
  };

  const handleRoleChange = (role) => {
    setEditForm(prev => ({
      ...prev,
      role: role
    }));
  };

  if (user?.role !== 'admin') {
    return <div className="error-message">Access denied. Admin role required.</div>;
  }

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="user-management">
      <h2>User Management</h2>
      {error && <div className="error-message">{error}</div>}

      <div className="user-table">
        <div className="table-header">
          <div>Name</div>
          <div>Email</div>
          <div>Roles</div>
          <div>Status</div>
          <div>Actions</div>
        </div>

        {users.map(u => (
          <div key={u._id} className="table-row">
            {editingUser === u._id ? (
              <>
                <div>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="filter-input"
                  />
                </div>
                <div>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="filter-input"
                  />
                </div>
                <div>
                  {u.role === 'admin' ? (
                    <span className="role-badge">{editForm.role}</span>
                  ) : (
                    <>
                      {['viewer', 'manager'].map(role => (
                        <label key={role} className="role-checkbox">
                          <input
                            type="radio"
                            name="role"
                            value={role}
                            checked={editForm.role === role}
                            onChange={() => handleRoleChange(role)}
                          />
                          {role}
                        </label>
                      ))}
                    </>
                  )}
                </div>
                <div>
                  <label className="role-checkbox">
                    <input
                      type="checkbox"
                      checked={editForm.isActive}
                      onChange={(e) => setEditForm(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                    Active
                  </label>
                </div>
                <div>
                  <button onClick={handleSave} className="btn btn-small">Save</button>
                  <button onClick={() => setEditingUser(null)} className="btn btn-small btn-secondary">Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div>{u.name}</div>
                <div>{u.email}</div>
                <div>{u.role}</div>
                <div>{u.isActive ? 'Active' : 'Inactive'}</div>
                <div>
                  <button onClick={() => handleEdit(u)} className="btn btn-small">Edit</button>
                  <button onClick={() => handleDelete(u._id)} className="btn btn-small delete-btn">Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default UserManagement;