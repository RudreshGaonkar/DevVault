import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import api from '../services/api';

const Profile = () => {
  const { user, logout } = useContext(UserContext);
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.patch('/users/update-password', {
        currentPassword,
        newPassword
      });
      
      setSuccessMsg(res.data.message);
      
      // Force logout and redirect after a short delay for UX
      setTimeout(() => {
        logout();
        window.location.href = '/login';
      }, 1500);

    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error updating password');
    }
  };

  if (!user) return <div className="container"><h3>Verifying Authorization...</h3></div>;

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', borderBottom: 'var(--border-thick)', paddingBottom: '1.5rem' }}>
        <div>
          <span className="badge">USER_IDENTITY</span>
          <h1 style={{ fontSize: '3.5rem', marginTop: '1rem' }}>Operator Profile</h1>
        </div>
      </header>

      <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        
        {/* Profile Stats */}
        <div className="brutalist-card" style={{ flex: '1', minWidth: '300px', backgroundColor: 'var(--card-bg)' }}>
          <h2 style={{ marginBottom: '2rem' }}>Identity Data</h2>
          
          <div style={{ marginBottom: '1.5rem', borderBottom: '2px dashed #ccc', paddingBottom: '1rem' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>LEGAL_NAME</span>
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{user.name}</span>
          </div>

          <div style={{ marginBottom: '1.5rem', borderBottom: '2px dashed #ccc', paddingBottom: '1rem' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>EMAIL_ADDRESS</span>
            <span className="mono" style={{ fontSize: '1rem' }}>{user.email}</span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>SYSTEM_ROLE</span>
            <span className="badge" style={{ backgroundColor: 'var(--primary-accent)', color: '#fff', fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}>
              {user.role}
            </span>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="brutalist-card" style={{ flex: '1', minWidth: '300px', backgroundColor: '#1a1a1a', color: '#fff' }}>
          <h2 style={{ color: 'var(--secondary-accent)', marginBottom: '1.5rem' }}>Update Cipher</h2>
          
          {errorMsg && (
            <div className="badge warning" style={{ backgroundColor: 'var(--danger-accent)', color: '#fff', display: 'block', marginBottom: '1.5rem', padding: '0.5rem', fontSize: '0.8rem' }}>
              ERROR: {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="badge warning" style={{ backgroundColor: 'var(--secondary-accent)', color: '#000', display: 'block', marginBottom: '1.5rem', padding: '0.5rem', fontSize: '0.8rem' }}>
              SUCCESS: {successMsg}
            </div>
          )}

          <form onSubmit={handleUpdatePassword}>
            <div style={{ marginBottom: '1.5rem' }}>
               <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem', color: '#ccc' }}>CURRENT_PASSWORD</label>
               <input 
                 type="password" 
                 className="brutalist-input" 
                 value={currentPassword}
                 onChange={(e) => setCurrentPassword(e.target.value)}
                 required
                 style={{ backgroundColor: '#fff', color: '#000' }}
               />
            </div>

            <div style={{ marginBottom: '2.5rem' }}>
               <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem', color: '#ccc' }}>NEW_PASSWORD (MIN 8 CHARS)</label>
               <input 
                 type="password" 
                 className="brutalist-input" 
                 value={newPassword}
                 onChange={(e) => setNewPassword(e.target.value)}
                 required
                 minLength="8"
                 style={{ backgroundColor: '#fff', color: '#000' }}
               />
            </div>

            <button type="submit" className="brutalist-button" style={{ width: '100%', backgroundColor: 'var(--secondary-accent)', color: '#000', border: 'var(--border-thick)' }}>
              EXECUTE_OVERRIDE
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Profile;
