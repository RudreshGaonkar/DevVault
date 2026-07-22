import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { UserContext } from '../context/UserContext';

const Dashboard = () => {
  const { user } = useContext(UserContext);
  const [stats, setStats] = useState({ totalProjects: 0, totalSecrets: 0, totalKeys: 0 });
  const [loading, setLoading] = useState(true);

  // New Project Form State
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await api.get('/projects/stats');
        setStats(response.data.data.stats);
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', { name: newProjectName, description: newProjectDesc });
      setNewProjectName('');
      setNewProjectDesc('');
      setShowModal(false);
      window.location.href = '/projects'; 
    } catch (err) {
      alert('Error creating project');
    }
  };

  if (loading) return <div className="container"><h3>Analyzing Infrastructure...</h3></div>;

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem', borderBottom: 'var(--border-thick)', paddingBottom: '1.5rem' }}>
        <div>
          <span className="badge" style={{ marginBottom: '1rem' }}>SYSTEM_OVERVIEW</span>
          <h1 style={{ fontSize: '3.5rem' }}>Control Panel</h1>
        </div>
        {user?.role === 'Super_Admin' && (
          <button className="brutalist-button primary" onClick={() => setShowModal(true)}>
            [+] Initialize New Vault
          </button>
        )}
      </header>

      <div className="grid-vault">
        {/* Cyber-Industrial Stat Cards */}
        <div className="brutalist-card" style={{ backgroundColor: 'var(--warning-accent)' }}>
          <span className="badge">STAT_01</span>
          <h3 style={{ marginTop: '0.75rem' }}>Active Projects</h3>
          <p className="mono" style={{ fontSize: '5rem', fontWeight: '900', lineHeight: '1', marginTop: '1rem' }}>{stats.totalProjects}</p>
        </div>

        <div className="brutalist-card" style={{ backgroundColor: 'var(--secondary-accent)' }}>
          <span className="badge">STAT_02</span>
          <h3 style={{ marginTop: '0.75rem' }}>Total Secrets</h3>
          <p className="mono" style={{ fontSize: '5rem', fontWeight: '900', lineHeight: '1', marginTop: '1rem' }}>{stats.totalSecrets}</p>
        </div>

        <div className="brutalist-card" style={{ backgroundColor: 'var(--primary-accent)' }}>
           <span className="badge">STAT_03</span>
           <h3 style={{ marginTop: '0.75rem' }}>API Keys</h3>
           <p className="mono" style={{ fontSize: '5rem', fontWeight: '900', lineHeight: '1', marginTop: '1rem' }}>{stats.totalKeys}</p>
        </div>
      </div>

      {stats.totalProjects === 0 && (
        <div className="brutalist-card" style={{ marginTop: '3rem', textAlign: 'center', padding: '5rem 2rem', border: '4px dashed #000', boxShadow: 'none' }}>
           <h2 className="mono" style={{ fontSize: '3rem', marginBottom: '1rem' }}>[EMPTY]</h2>
           <p className="mono" style={{ fontSize: '1.2rem', fontWeight: '700' }}>No Vaults Available.</p>
        </div>
      )}

      <div style={{ marginTop: '5rem', display: 'flex', justifyContent: 'center' }}>
        <Link to="/projects" className="brutalist-button" style={{ padding: '1.5rem 4rem', fontSize: '1.25rem', backgroundColor: 'var(--primary-accent)', color: '#fff' }}>
          Enter Project Vaults →
        </Link>
      </div>

      {/* Admin Create Project Modal */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(255, 255, 255, 0.9)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="brutalist-card" style={{ width: '550px', maxWidth: '95vw' }}>
            <h2 style={{ marginBottom: '2.5rem', fontSize: '2.5rem' }}>Initialize Vault</h2>
            <form onSubmit={handleCreateProject}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="mono" style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>RESOURCE_NAME</label>
                <input 
                  type="text" 
                  className="brutalist-input" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="E-COMMERCE_PROD"
                  required
                />
              </div>
              <div style={{ marginBottom: '2rem' }}>
                <label className="mono" style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>RESOURCE_DESCRIPTION</label>
                <textarea 
                  className="brutalist-input" 
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="Primary production API credentials..."
                  rows="4"
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="brutalist-button primary" style={{ flex: 1 }}>Deploy Vault</button>
                <button type="button" className="brutalist-button" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Abort</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
