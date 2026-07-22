import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data.data.projects);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  if (loading) return <div className="container"><h3>Mapping Active Containers...</h3></div>;

  return (
    <div className="container">
      <header style={{ marginBottom: '4rem' }}>
        <span className="badge">CONTAINER_INDEX</span>
        <h1 style={{ fontSize: '3rem', marginTop: '1rem' }}>Project Vaults</h1>
        <p className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Select a secure resource to manage secrets.</p>
      </header>

      <div className="grid-vault">
        {projects.map((project) => (
          <div key={project._id} className="brutalist-card">
            <h2 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {project.name}
            </h2>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              UUID: {project._id.substring(0, 8)}...
            </div>
            <p style={{ marginBottom: '2.5rem', minHeight: '60px', color: 'var(--text-muted)' }}>
              {project.description || 'No specialized metadata provided for this vault.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #000', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="mono" style={{ fontSize: '0.6rem' }}>DATA_OWNER</span>
                <span style={{ fontWeight: '800', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  {project.owner?.name}
                </span>
              </div>
              <Link to={`/project/${project._id}`} className="brutalist-button primary" style={{ fontSize: '0.8rem' }}>
                /ENTER_VAULT
              </Link>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div className="brutalist-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '6rem' }}>
            <h3 className="mono">NO_VAULTS_FOUND</h3>
            <p style={{ marginTop: '1rem' }}>Initiate a project from the dashboard to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
