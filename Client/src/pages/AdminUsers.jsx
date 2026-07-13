import React, { useState, useEffect } from 'react';
import { customFetch as fetch } from '../utils/api';


function AdminUsers({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/admin/users', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setUsers(data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin users:', err);
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', fontSize: '1.2rem', color: '#0f62ac' }}>
        Loading users...
      </div>
    );
  }

  return (
    <div className="main-dashboard-section" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="dashboard-header-row">
        <h2 className="section-title">All users</h2>
      </div>

      <div className="admin-card-list">
        {users.length > 0 ? (
          users.map(user => (
            <div key={user._id} className="admin-card users">
              <div>
                <span className="admin-label">User id </span>
                <span className="admin-val id-link">{user._id}</span>
              </div>
              
              <div>
                <span className="admin-label">Username </span>
                <span className="admin-val bold" style={{ color: '#0f62ac' }}>{user.username}</span>
              </div>

              <div>
                <span className="admin-label">Email </span>
                <span className="admin-val">{user.email}</span>
              </div>

              <div>
                <span className="admin-label">Balance </span>
                <span className="admin-val bold" style={{ color: '#2e7d32' }}>{user.balance.toFixed(2)}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">No registered users found.</div>
        )}
      </div>
    </div>
  );
}

export default AdminUsers;
