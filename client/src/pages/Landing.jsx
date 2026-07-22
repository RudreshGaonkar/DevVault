import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="container" style={{ textAlign: 'center', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <header style={{ marginBottom: '5rem' }}>
        <div className="badge" style={{ marginBottom: '2rem' }}>v1.0_STABLE</div>
        <h1 style={{ fontSize: '5rem', marginBottom: '1.5rem', lineHeight: '0.9' }}>
          INDUSTRIAL_GRADE <br /> 
          <span style={{ color: 'var(--primary-accent)' }}>SECRET_STORAGE</span>
        </h1>
        <p style={{ fontSize: '1.25rem', fontWeight: '500', maxWidth: '700px', margin: '0 auto 3rem auto', color: 'var(--text-muted)' }}>
          DevVault delivers an immutable, encrypted environment for enterprise key management. 
          Engineered for teams that prioritize architectural integrity.
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
          <Link to="/login" className="brutalist-button primary" style={{ fontSize: '1.25rem', padding: '1.25rem 3.5rem' }}>
            /INITIATE_SESSION
          </Link>
          <a href="#features" className="brutalist-button" style={{ fontSize: '1.25rem', padding: '1.25rem 3.5rem' }}>
            VIEW_SPECS
          </a>
        </div>
      </header>

      <div id="features" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
        <div className="brutalist-card">
          <span className="mono" style={{ fontSize: '0.7rem' }}>[MODULE_01]</span>
          <h3 style={{ margin: '1rem 0' }}>AES_256_CBC</h3>
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>State-of-the-art encryption at rest. Every sequence is salted and layered.</p>
        </div>
        <div className="brutalist-card">
          <span className="mono" style={{ fontSize: '0.7rem' }}>[MODULE_02]</span>
          <h3 style={{ margin: '1rem 0' }}>AUDIT_TRAIL</h3>
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Complete ledger of access events. Non-repudiated monitoring of all containers.</p>
        </div>
        <div className="brutalist-card">
          <span className="mono" style={{ fontSize: '0.7rem' }}>[MODULE_03]</span>
          <h3 style={{ margin: '1rem 0' }}>RBAC_SYSTEM</h3>
          <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Granular permission trees. Role-aware UI prevents unauthorized data exposure.</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
