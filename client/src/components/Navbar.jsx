import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserContext } from '../context/UserContext';

const Navbar = () => {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ 
      borderBottom: 'var(--border-thick)', 
      boxShadow: 'var(--shadow-hard)',
      padding: '1.25rem 2rem', 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      backgroundColor: '#ffffff',
      marginBottom: '3rem',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <Link to="/" style={{ 
        textDecoration: 'none', 
        fontSize: '2rem', 
        fontFamily: 'var(--font-heading)',
        fontWeight: '900', 
        color: '#000000',
        textTransform: 'uppercase',
      }}>
        DevVault<span style={{ color: 'var(--primary-accent)' }}>_</span>
      </Link>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        {user ? (
          <>
            <Link to="/dashboard" style={{ textDecoration: 'none', fontWeight: '800', color: '#000', textTransform: 'uppercase', fontSize: '1rem' }}>Dashboard</Link>
            <Link to="/projects" style={{ textDecoration: 'none', fontWeight: '800', color: '#000', textTransform: 'uppercase', fontSize: '1rem' }}>Projects</Link>
            <Link to="/profile" style={{ textDecoration: 'none', fontWeight: '800', color: '#000', textTransform: 'uppercase', fontSize: '1rem' }}>Profile</Link>
            
            {user.role === 'Super_Admin' && (
              <>
                <Link to="/admin/logs" style={{ textDecoration: 'none', fontWeight: '800', color: '#000', textTransform: 'uppercase', fontSize: '1rem', borderBottom: '3px solid var(--warning-accent)' }}>Logs</Link>
                <Link to="/admin/team" style={{ textDecoration: 'none', fontWeight: '800', color: '#000', textTransform: 'uppercase', fontSize: '1rem', borderBottom: '3px solid var(--primary-accent)' }}>Team</Link>
              </>
            )}

            <button 
              onClick={handleLogout}
              className="brutalist-button danger" 
              style={{ padding: '0.5rem 1.25rem', fontSize: '0.8rem' }}
            >
              /Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="brutalist-button primary">Enter Vault</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
