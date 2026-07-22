import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await api.get('/admin/logs');
        setLogs(response.data.data.logs);
      } catch (err) {
        console.error('Failed to fetch logs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  if (loading) return <div className="container"><h3>Retrieving System Ledger...</h3></div>;

  return (
    <div className="container">
      <header style={{ marginBottom: '3rem' }}>
        <span className="badge">SECURITY_AUDIT</span>
        <h1 style={{ fontSize: '3rem', marginTop: '1rem' }}>Access Ledger</h1>
        <p className="mono" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Non-repudiated record of all atomic vault operations.</p>
      </header>

      <div className="brutalist-card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--text-main)', color: '#fff' }}>
              <th className="mono" style={{ padding: '1.25rem', border: 'var(--border-thin)', fontSize: '0.8rem' }}>TIMESTAMP</th>
              <th className="mono" style={{ padding: '1.25rem', border: 'var(--border-thin)', fontSize: '0.8rem' }}>OPERATOR</th>
              <th className="mono" style={{ padding: '1.25rem', border: 'var(--border-thin)', fontSize: '0.8rem' }}>EVENT_TYPE</th>
              <th className="mono" style={{ padding: '1.25rem', border: 'var(--border-thin)', fontSize: '0.8rem' }}>RESOURCE</th>
              <th className="mono" style={{ padding: '1.25rem', border: 'var(--border-thin)', fontSize: '0.8rem' }}>LOG_METADATA</th>
            </tr>
          </thead>
          <tbody className="mono">
            {logs.map((log) => (
              <tr key={log._id} style={{ borderBottom: 'var(--border-thin)' }}>
                <td style={{ padding: '1rem', borderRight: 'var(--border-thin)', fontSize: '0.75rem' }}>
                  {new Date(log.createdAt).toLocaleString()}
                </td>
                <td style={{ padding: '1rem', borderRight: 'var(--border-thin)', fontSize: '0.85rem' }}>
                  {log.user?.email || 'SYSTEM_PROC'}
                  <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', marginTop: '4px', color: 'var(--primary-accent)' }}>
                    ROLE: {log.user?.role}
                  </div>
                </td>
                <td style={{ padding: '1rem', borderRight: 'var(--border-thin)' }}>
                  <span style={{ 
                    backgroundColor: log.action.includes('DELETE') ? 'var(--danger-accent)' : (log.action.includes('CREATE') ? 'var(--secondary-accent)' : 'var(--bg-color)'), 
                    padding: '4px 8px', 
                    fontWeight: '800', 
                    fontSize: '0.7rem',
                    border: '1px solid #000',
                    color: log.action.includes('DELETE') ? '#fff' : '#000'
                  }}>
                    {log.action}
                  </span>
                </td>
                <td style={{ padding: '1rem', borderRight: 'var(--border-thin)', fontSize: '0.8rem' }}>
                  {log.project?.name || 'GLOBAL_SCOPE'}
                </td>
                <td style={{ padding: '1rem', fontSize: '0.75rem', maxWidth: '300px', wordBreak: 'break-all' }}>
                  {log.details}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr><td colSpan="5" style={{ padding: '4rem', textAlign: 'center', fontWeight: '800' }}>LEDGER_EMPTY</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminLogs;
