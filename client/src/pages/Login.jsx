import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { UserContext } from '../context/UserContext';
import { jwtDecode } from 'jwt-decode';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      const { user } = response.data.data;
      const { token } = response.data;
      
      let userToStore = { ...user };
      if (token && typeof token === 'string') {
        try {
          const decoded = jwtDecode(token);
          userToStore = { ...userToStore, id: decoded.id, role: decoded.role };
        } catch (decodeErr) { console.error(decodeErr); }
      } else { throw new Error("VAULT_HANDSHAKE_FAILED"); }

      login(userToStore, token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'AUTH_FAILURE');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <form onSubmit={handleSubmit} className="brutalist-card" style={{ width: '100%', maxWidth: '480px' }}>
        <header style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge">SECURE_GATEWAY</span>
          <h2 style={{ marginTop: '1.5rem', fontSize: '3rem' }}>Operator Login</h2>
        </header>

        {error && (
          <div style={{ 
            backgroundColor: 'var(--danger-accent)', 
            color: '#000', 
            padding: '1.5rem', 
            border: 'var(--border-thick)', 
            marginBottom: '2.5rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.9rem',
            fontWeight: '800'
          }}>
            ERROR_LOG: {error}
          </div>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          <label className="mono" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>EMAIL_IDENTITY</label>
          <input 
            type="email" 
            className="brutalist-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="OPERATOR_EMAIL"
          />
        </div>

        <div style={{ marginBottom: '2.5rem' }}>
          <label className="mono" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>CREDENTIAL_STRING</label>
          <input 
            type="password" 
            className="brutalist-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••••••"
          />
        </div>

        <button 
          type="submit" 
          className="brutalist-button primary" 
          style={{ width: '100%', fontSize: '1.25rem', padding: '1.25rem' }}
          disabled={loading}
        >
          {loading ? 'VALIDATING...' : '/INITIATE_AUTH'}
        </button>
      </form>
    </div>
  );
};

export default Login;
