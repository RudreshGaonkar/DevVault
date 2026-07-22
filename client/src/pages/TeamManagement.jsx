import React, { useState, useEffect } from 'react';
import api from '../services/api';

const TeamManagement = () => {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State for New User
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Software_Engineer' });
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  // Form State for Assigning User to Project
  const [assignData, setAssignData] = useState({ userId: '', projectId: '', role: 'Software_Engineer' });
  const [showAssignModal, setShowAssignModal] = useState(false);

  const fetchData = async () => {
    try {
      const [userRes, projectRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/projects')
      ]);
      setUsers(userRes.data.data.users);
      setProjects(projectRes.data.data.projects);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}`, { role: newRole });
      fetchData();
    } catch (err) {
      alert('Failed to update user role');
    }
  };

  const handleRegisterUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', newUser);
      setNewUser({ name: '', email: '', password: '', role: 'Software_Engineer' });
      setShowAddUserModal(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating user');
    }
  };

  const handleAssignToProject = async (e) => {
    e.preventDefault();
    if (!assignData.userId || !assignData.projectId) {
      return alert('Please select a user and a project');
    }
    try {
      await api.post(`/projects/${assignData.projectId}/members`, {
        userId: assignData.userId,
        role: assignData.role
      });
      setAssignData({ userId: '', projectId: '', role: 'Software_Engineer' });
      setShowAssignModal(false);
      alert('User assigned successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning user');
    }
  };

  if (loading) return <div className="container"><h3>Synchronizing Team Data...</h3></div>;

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', borderBottom: 'var(--border-thick)', paddingBottom: '1.5rem' }}>
        <div>
          <span className="badge">ROSTER_CONTROL</span>
          <h1 style={{ fontSize: '3rem', marginTop: '1rem' }}>Team Management</h1>
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AUTHORIZED_COLLECTIVE_OVERVIEW</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="brutalist-button" onClick={() => setShowAssignModal(true)} style={{ backgroundColor: 'var(--secondary-accent)' }}>
            ASSIGN_ACCESS
          </button>
          <button className="brutalist-button primary" onClick={() => setShowAddUserModal(true)}>
            NEW_OPERATOR
          </button>
        </div>
      </header>

      <div className="grid-vault">
        {users.map((u) => (
          <div key={u._id} className="brutalist-card">
            <h3 style={{ marginBottom: '0.5rem' }}>{u.name}</h3>
            <p className="mono" style={{ fontSize: '0.8rem', wordWrap: 'break-word', marginBottom: '1.5rem', opacity: 0.8 }}>{u.email}</p>
            
            <div style={{ marginTop: 'auto' }}>
              <label className="mono" style={{ display: 'block', fontWeight: '800', marginBottom: '0.5rem', fontSize: '0.65rem' }}>SYSTEM_LEVEL_ROLE</label>
              <select 
                className="brutalist-input mono" 
                value={u.role}
                onChange={(e) => handleRoleChange(u._id, e.target.value)}
                style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.8rem' }}
              >
                <option value="Super_Admin">Super Admin</option>
                <option value="Senior_Engineer">Senior Engineer</option>
                <option value="Software_Engineer">Software Engineer</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* modal - create user */}
      {showAddUserModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(3px)' }}>
          <div className="brutalist-card" style={{ width: '450px' }}>
            <h2 className="mono" style={{ marginBottom: '2rem' }}>[INIT_NEW_USER]</h2>
            <form onSubmit={handleRegisterUser}>
              <div style={{ marginBottom: '1rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>LEGAL_NAME</label>
                <input type="text" className="brutalist-input" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} required />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>EMAIL_ADDRESS</label>
                <input type="email" className="brutalist-input" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} required />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>INIT_PASSWORD</label>
                <input type="password" className="brutalist-input" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} required minLength="8" />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>ASSIGNED_PERMISSION</label>
                <select className="brutalist-input mono" value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})}>
                  <option value="Senior_Engineer">Senior Engineer</option>
                  <option value="Software_Engineer">Software Engineer</option>
                  <option value="Super_Admin">Super Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="brutalist-button primary" style={{ flex: 1 }}>DEPLOY</button>
                <button type="button" className="brutalist-button" onClick={() => setShowAddUserModal(false)} style={{ flex: 1 }}>ABORT</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* modal - assign to project */}
      {showAssignModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(3px)' }}>
          <div className="brutalist-card" style={{ width: '450px' }}>
            <h2 className="mono" style={{ marginBottom: '2rem' }}>[ASSIGN_VAULT_ACCESS]</h2>
            <form onSubmit={handleAssignToProject}>
              <div style={{ marginBottom: '1rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>TARGET_USER</label>
                <select className="brutalist-input mono" value={assignData.userId} onChange={(e) => setAssignData({...assignData, userId: e.target.value})} required>
                  <option value="" disabled>-- SELECT_USER --</option>
                  {users.map(u => <option key={u._id} value={u._id}>{u.email}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>TARGET_CONTAINER</label>
                <select className="brutalist-input mono" value={assignData.projectId} onChange={(e) => setAssignData({...assignData, projectId: e.target.value})} required>
                  <option value="" disabled>-- SELECT_PROJECT --</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>LOCAL_ROLE</label>
                <select className="brutalist-input mono" value={assignData.role} onChange={(e) => setAssignData({...assignData, role: e.target.value})}>
                  <option value="Senior_Engineer">Senior Engineer</option>
                  <option value="Software_Engineer">Software Engineer</option>
                  <option value="Super_Admin">Super Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="brutalist-button primary" style={{ flex: 1 }}>AUTHORIZE</button>
                <button type="button" className="brutalist-button" onClick={() => setShowAssignModal(false)} style={{ flex: 1 }}>ABORT</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
