import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { API_BASE_URL } from '../services/api';
import { UserContext } from '../context/UserContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useContext(UserContext);
  const [project, setProject] = useState(null);
  const [secrets, setSecrets] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [visibleSecrets, setVisibleSecrets] = useState({});
  const [showAddSecretModal, setShowAddSecretModal] = useState(false);

  const [newApiKeyName, setNewApiKeyName] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [generatedRawKey, setGeneratedRawKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedFetch, setCopiedFetch] = useState(false);
  const [copiedGuideCurl, setCopiedGuideCurl] = useState(false);
  const [copiedGuideFetch, setCopiedGuideFetch] = useState(false);
  const [copiedGuideZeroEnv, setCopiedGuideZeroEnv] = useState(false);
  const [integrationTab, setIntegrationTab] = useState('rest'); // 'rest' or 'zero-env'

  const copyToClipboard = async (text, setCopied) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Copy failed — please select and copy manually.');
    }
  };

  const fetchData = async () => {
    try {
      const [projRes, secRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/secrets/project/${id}`)
      ]);
      setProject(projRes.data.data.project);
      setSecrets(secRes.data.data.secrets);
    } catch (err) {
      console.error('Error fetching project details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddSecret = async (e) => {
    e.preventDefault();
    try {
      await api.post('/secrets', {
        key: newKey,
        value: newValue,
        projectId: id
      });
      setNewKey('');
      setNewValue('');
      setShowAddSecretModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to save secret');
    }
  };

  const toggleReveal = (secretId) => {
    setVisibleSecrets(prev => ({
      ...prev,
      [secretId]: !prev[secretId]
    }));
  };

  const deleteSecret = async (secretId) => {
    if (!window.confirm('PERMANENT_DELETE: Are you sure?')) return;
    try {
      await api.delete(`/secrets/${secretId}`);
      fetchData();
    } catch (err) {
      alert('Error deleting secret');
    }
  };

  const handleGenerateApiKey = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/projects/${id}/api-keys`, { name: newApiKeyName });
      setGeneratedRawKey(res.data.data.apiKey);
      setNewApiKeyName('');
      fetchData(); // refresh API keys list in project object
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating API key');
    }
  };

  const handleRevokeApiKey = async (keyId) => {
    if (!window.confirm('PERMANENT_REVOKE: Are you sure? This will break external applications using this key.')) return;
    try {
      await api.delete(`/projects/${id}/api-keys/${keyId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error revoking API key');
    }
  };

  const closeApiKeyModal = () => {
    setShowApiKeyModal(false);
    setGeneratedRawKey('');
  };

  if (loading) return <div className="container"><h3>Decrypting Vault Sequence...</h3></div>;
  if (!project) return <div className="container"><h3>PROJECT_NOT_FOUND</h3></div>;

  // canWrite: Super_Admin + Senior_Engineer have write access (secrets, members).
  // isAdmin: Super_Admin ONLY — can generate API keys.
  // Software_Engineer is read-only.
  const canWrite = user?.role === 'Super_Admin' || user?.role === 'Senior_Engineer';
  const isAdmin = user?.role === 'Super_Admin';
  const apiOrigin = API_BASE_URL.replace('/api/v1', '');

  return (
    <div className="container">
      <div style={{ marginBottom: '4rem', borderBottom: 'var(--border-thick)', paddingBottom: '2rem' }}>
        <Link to="/projects" className="mono" style={{ color: 'var(--primary-accent)', fontWeight: '700', textDecoration: 'none', fontSize: '0.8rem' }}>&lt; RETURN_TO_INDEX</Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '3.5rem' }}>{project.name}</h1>
            <p className="mono" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{project.description || 'VAULT_NO_DESCRIPTION'}</p>
          </div>
          <div className="badge" style={{ backgroundColor: 'var(--secondary-accent)', color: '#000' }}>STATUS: SECURE</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap-reverse' }}>
        {/* Secrets List */}
        <div style={{ flex: 2, minWidth: '320px' }}>
          <header style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
            <h2>Credentials</h2>
            <div style={{ height: '3px', flex: 1, backgroundColor: '#000' }}></div>
          </header>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {secrets.map((secret) => (
              <div key={secret._id} className="brutalist-card" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'var(--card-bg)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
                  <div>
                    <span className="mono" style={{ fontSize: '0.65rem', display: 'block', color: 'var(--text-muted)' }}>ENV_KEY</span>
                    <code className="mono" style={{ fontSize: '1.25rem', fontWeight: '800' }}>{secret.key}</code>
                    <div className="border-2 border-black bg-gray-100 font-mono font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mt-3 p-2 text-sm break-all">
                      {visibleSecrets[secret._id] ? secret.value : '••••••••••••••••'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {canWrite && (
                      <>
                        <button
                          className="brutalist-button"
                          style={{
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.75rem',
                            backgroundColor: visibleSecrets[secret._id] ? 'var(--warning-accent)' : 'var(--bg-color)'
                          }}
                          onClick={() => toggleReveal(secret._id)}
                        >
                          {visibleSecrets[secret._id] ? 'LOCK_VIEW' : 'REVEAL_VALUE'}
                        </button>
                        <button
                          className="brutalist-button danger"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                          onClick={() => deleteSecret(secret._id)}
                        >
                          DELETE
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {secrets.length === 0 && (
              <div className="brutalist-card" style={{ textAlign: 'center', border: '2px dashed #000', boxShadow: 'none' }}>
                <p className="mono">NO_CREDENTIALS_FOUND_IN_VAULT</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Sidebar */}
        <div style={{ flex: 1, minWidth: '320px' }}>
          {canWrite && (
            <button className="brutalist-button" style={{ width: '100%', marginBottom: '2rem', padding: '1rem' }} onClick={() => setShowAddSecretModal(true)}>
              + ADD_NEW_SECRET
            </button>
          )}

          <div className="brutalist-card">
            <h3>Access Control</h3>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>AUTHORIZED_PERSONNEL</div>
            <ul style={{ listStyle: 'none' }}>
              {project.members?.map(m => (
                <li key={m.user._id} style={{ marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: '700' }}>{m.user.name}</span>
                  <span className="badge" style={{ fontSize: '0.6rem' }}>{m.role}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="brutalist-card" style={{ marginTop: '2.5rem', backgroundColor: '#000', color: '#00ff00' }}>
            <h3 style={{ marginBottom: '1.5rem', color: '#00ff00' }}>Danger Zone</h3>
            <div className="mono" style={{ fontSize: '0.7rem', color: '#aaa', marginBottom: '1.5rem' }}>EXTERNAL_ACCESS_KEYS</div>

            <ul style={{ listStyle: 'none', marginBottom: '1.5rem' }}>
              {project.apiKeys?.map(keyObj => (
                <li key={keyObj._id} style={{ marginBottom: '1rem', borderBottom: '1px solid #333', paddingBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: '700', fontSize: '0.9rem' }}>{keyObj.name}</span>
                    <div className="mono" style={{ fontSize: '0.6rem', color: '#888', marginTop: '0.25rem' }}>
                      CREATED: {new Date(keyObj.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      className="brutalist-button danger"
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.6rem', border: '1px solid #000' }}
                      onClick={() => handleRevokeApiKey(keyObj._id)}
                    >
                      REVOKE
                    </button>
                  )}
                </li>
              ))}
              {(!project.apiKeys || project.apiKeys.length === 0) && (
                <li className="mono" style={{ fontSize: '0.8rem', color: '#666' }}>NO_ACTIVE_KEYS</li>
              )}
            </ul>

            {isAdmin && (
              <button
                className="brutalist-button"
                style={{ width: '100%', backgroundColor: 'var(--secondary-accent)', color: '#000', border: 'var(--border-thick)', fontWeight: 'bold' }}
                onClick={() => setShowApiKeyModal(true)}
              >
                GENERATE_NEW_KEY
              </button>
            )}
          </div>

          {/* ── Integration Guide (visible to ALL roles) ─────────────────── */}
          <div className="brutalist-card" style={{
            marginTop: '3.5rem',
            backgroundColor: '#ffffff',
            padding: '2.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <h2 style={{ margin: 0 }}>INTEGRATION_GUIDE</h2>
              <div style={{ flex: 1, height: '4px', backgroundColor: '#000' }} />
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2rem' }}>
              <button
                type="button"
                className="brutalist-button"
                onClick={() => setIntegrationTab('rest')}
                style={{
                  backgroundColor: integrationTab === 'rest' ? 'var(--secondary-accent)' : '#eee',
                  flex: 1, border: '2px solid #000'
                }}
              >
                REST_API
              </button>
              <button
                type="button"
                className="brutalist-button"
                onClick={() => setIntegrationTab('zero-env')}
                style={{
                  backgroundColor: integrationTab === 'zero-env' ? 'var(--secondary-accent)' : '#eee',
                  flex: 1, border: '2px solid #000'
                }}
              >
                ZERO_ENV
              </button>
            </div>
            
            {integrationTab === 'rest' && (
              <>
                    <div className="mono" style={{ fontSize: '0.65rem', color: '#888', marginBottom: '1.5rem' }}>Use an active API Key from above to fetch secrets in your application.</div>

                    {/* cURL */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch', marginBottom: '1.5rem' }}>
                      <div className="terminal-frame" style={{ flex: 1 }}>
                        <div style={{ color: 'var(--warning-accent)', marginBottom: '0.5rem', fontSize: '0.8rem' }}># cURL_REQUEST</div>
                        {`curl -H "x-api-key: <YOUR_API_KEY>" \\\n  ${apiOrigin}/api/v1/external/secrets`}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`curl -H "x-api-key: <YOUR_API_KEY>" \\\n  ${apiOrigin}/api/v1/external/secrets`, setCopiedGuideCurl)}
                        style={{
                          padding: '0.5rem 0.75rem', fontSize: '0.65rem', fontFamily: 'var(--font-mono)',
                          fontWeight: '700', border: '2px solid #6366f1', cursor: 'pointer',
                          backgroundColor: copiedGuideCurl ? '#6366f1' : 'transparent',
                          color: copiedGuideCurl ? '#fff' : '#6366f1',
                          whiteSpace: 'nowrap', transition: 'all 0.15s'
                        }}
                      >
                        {copiedGuideCurl ? 'COPIED ✓' : 'COPY'}
                      </button>
                    </div>

                    {/* JavaScript fetch */}
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
                      <div className="terminal-frame" style={{ flex: 1 }}>
                        <div style={{ color: 'var(--warning-accent)', marginBottom: '0.5rem', fontSize: '0.8rem' }}># JS_FETCH_INIT</div>
                        {`const res = await fetch(\n  '${apiOrigin}/api/v1/external/secrets',\n  { headers: { 'x-api-key': '<YOUR_API_KEY>' } }\n);\nconst { data } = await res.json();`}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`const res = await fetch(\n  '${apiOrigin}/api/v1/external/secrets',\n  { headers: { 'x-api-key': '<YOUR_API_KEY>' } }\n);\nconst { data } = await res.json();\nconsole.log(data.secrets);`, setCopiedGuideFetch)}
                        style={{
                          padding: '0.5rem 0.75rem', fontSize: '0.65rem', fontFamily: 'var(--font-mono)',
                          fontWeight: '700', border: '2px solid #6366f1', cursor: 'pointer',
                          backgroundColor: copiedGuideFetch ? '#6366f1' : 'transparent',
                          color: copiedGuideFetch ? '#fff' : '#6366f1',
                          whiteSpace: 'nowrap', transition: 'all 0.15s'
                        }}
                      >
                        {copiedGuideFetch ? 'COPIED ✓' : 'COPY'}
                      </button>
                    </div>
                  </>
                )}

                {integrationTab === 'zero-env' && (
                  <>
                    <div className="mono" style={{ fontSize: '0.65rem', color: '#888', marginBottom: '1.5rem' }}>
                      Eliminate \`.env\` files entirely by injecting secrets at runtime.<br />
                      Set <code style={{ backgroundColor: '#111', padding: '2px 4px', color: '#e2e8f0' }}>DEVVAULT_KEY</code> in your environment or platform secrets, then run this logic during environment start.
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch' }}>
                      <div className="terminal-frame" style={{ flex: 1 }}>
                        <div style={{ color: 'var(--warning-accent)', marginBottom: '0.5rem', fontSize: '0.8rem' }}># ZERO_ENV_BOOTSTRAP</div>
                        {`// Load this at the top of your entry file (e.g., index.js)
const res = await fetch('${apiOrigin}/api/v1/external/bootstrap', {
  headers: { 'x-api-key': process.env.DEVVAULT_KEY || '<YOUR_API_KEY>' }
});
const secrets = await res.json();
for (const [key, value] of Object.entries(secrets)) {
  process.env[key] = value;
}
console.log('[DevVault] Injected Zero-Env secrets into process.env!');`}
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`// Load this at the top of your entry file (e.g., index.js)\nconst res = await fetch('${apiOrigin}/api/v1/external/bootstrap', {\n  headers: { 'x-api-key': process.env.DEVVAULT_KEY || '<YOUR_API_KEY>' }\n});\nconst secrets = await res.json();\nfor (const [key, value] of Object.entries(secrets)) {\n  process.env[key] = value;\n}\nconsole.log('[DevVault] Injected Zero-Env secrets into process.env!');`, setCopiedGuideZeroEnv)}
                        style={{
                          padding: '0.5rem 0.75rem', fontSize: '0.65rem', fontFamily: 'var(--font-mono)',
                          fontWeight: '700', border: '2px solid #6366f1', cursor: 'pointer',
                          backgroundColor: copiedGuideZeroEnv ? '#6366f1' : 'transparent',
                          color: copiedGuideZeroEnv ? '#fff' : '#6366f1',
                          whiteSpace: 'nowrap', transition: 'all 0.15s'
                        }}
                      >
                        {copiedGuideZeroEnv ? 'COPIED ✓' : 'COPY'}
                      </button>
                    </div>
                  </>
                )}
          </div>

        </div>
      </div>

      {/* Add Secret Modal */ }
  {
    showAddSecretModal && (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(255, 255, 255, 0.9)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
        <div className="brutalist-card" style={{ width: '680px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', backgroundColor: 'var(--warning-accent)' }}>
          <h2 style={{ marginBottom: '2.5rem', fontSize: '2rem' }}>Inject New Credential</h2>
          <form onSubmit={handleAddSecret}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>IDENTIFIER</label>
              <input className="brutalist-input" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="AWS_SECRET_KEY" required />
            </div>
            <div style={{ marginBottom: '2rem' }}>
              <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>ENCRYPTED_VALUE</label>
              <textarea className="brutalist-input" rows="4" value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Enter raw value..." required />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="brutalist-button" style={{ flex: 1, backgroundColor: '#000', color: '#fff' }}>COMMIT_TO_VAULT</button>
              <button type="button" className="brutalist-button" onClick={() => setShowAddSecretModal(false)} style={{ flex: 1 }}>ABORT</button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  {/* API Key Modal */ }
  {
    showApiKeyModal && (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(3px)' }}>
        <div className="brutalist-card" style={{ width: '680px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto', backgroundColor: 'var(--primary-accent)', color: '#fff' }}>
          <h2 className="mono" style={{ marginBottom: '2rem' }}>[GENERATE_API_KEY]</h2>

          {generatedRawKey ? (
            <div>
              <div style={{ marginBottom: '1rem', padding: '0.75rem', display: 'block', textAlign: 'center', fontWeight: 'bold', backgroundColor: 'var(--warning-accent)', color: '#000', border: '2px solid #000', fontSize: '0.75rem' }}>
                ⚠ WARNING: STORE THIS KEY NOW. IT WILL NEVER BE SHOWN AGAIN.
              </div>

              {/* Raw Key Display + Copy */}
              <div className="mono" style={{ fontSize: '0.65rem', color: '#aaa', marginBottom: '0.4rem' }}>YOUR_API_KEY</div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch', marginBottom: '2rem' }}>
                <div style={{ flex: 1, padding: '0.75rem', backgroundColor: '#111', border: '2px solid #000', wordBreak: 'break-all', overflowX: 'auto' }}>
                  <code className="mono" style={{ fontSize: '0.8rem', color: 'var(--secondary-accent)' }}>{generatedRawKey}</code>
                </div>
                <button
                  type="button"
                  className="brutalist-button"
                  onClick={() => copyToClipboard(generatedRawKey, setCopiedKey)}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.7rem', backgroundColor: copiedKey ? 'var(--secondary-accent)' : '#fff', color: '#000', border: '2px solid #000', whiteSpace: 'nowrap' }}
                >
                  {copiedKey ? 'COPIED ✓' : 'COPY_KEY'}
                </button>
              </div>

              {/* Implementation Guide */}
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--secondary-accent)', marginBottom: '1rem', letterSpacing: '0.05em' }}>── IMPLEMENTATION_GUIDE ──</div>

              {/* cURL snippet */}
              <div className="mono" style={{ fontSize: '0.65rem', color: '#aaa', marginBottom: '0.4rem' }}>cURL</div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch', marginBottom: '1.25rem' }}>
                <pre style={{ flex: 1, margin: 0, padding: '0.75rem', backgroundColor: '#111', border: '2px solid #000', overflowX: 'auto', fontSize: '0.72rem', color: '#e2e8f0', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{`curl -H "x-api-key: ${generatedRawKey}" \
  ${API_BASE_URL}/external/secrets`}</pre>
                <button
                  type="button"
                  className="brutalist-button"
                  onClick={() => copyToClipboard(`curl -H "x-api-key: ${generatedRawKey}" \
  ${API_BASE_URL}/external/secrets`, setCopiedCurl)}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.7rem', backgroundColor: copiedCurl ? 'var(--secondary-accent)' : '#444', color: '#fff', border: '2px solid #000', whiteSpace: 'nowrap' }}
                >
                  {copiedCurl ? 'COPIED ✓' : 'COPY'}
                </button>
              </div>

              {/* JavaScript fetch snippet */}
              <div className="mono" style={{ fontSize: '0.65rem', color: '#aaa', marginBottom: '0.4rem' }}>JavaScript (fetch)</div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'stretch', marginBottom: '2rem' }}>
                <pre style={{ flex: 1, margin: 0, padding: '0.75rem', backgroundColor: '#111', border: '2px solid #000', overflowX: 'auto', fontSize: '0.72rem', color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{`const res = await fetch(
  '${API_BASE_URL}/external/secrets',
  { headers: { 'x-api-key': '${generatedRawKey}' } }
);
const { data } = await res.json();
console.log(data.secrets);`}</pre>
                <button
                  type="button"
                  className="brutalist-button"
                  onClick={() => copyToClipboard(`const res = await fetch(
  '${API_BASE_URL}/external/secrets',
  { headers: { 'x-api-key': '${generatedRawKey}' } }
);
const { data } = await res.json();
console.log(data.secrets);`, setCopiedFetch)}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.7rem', backgroundColor: copiedFetch ? 'var(--secondary-accent)' : '#444', color: '#fff', border: '2px solid #000', whiteSpace: 'nowrap' }}
                >
                  {copiedFetch ? 'COPIED ✓' : 'COPY'}
                </button>
              </div>

              <button type="button" className="brutalist-button" onClick={closeApiKeyModal} style={{ width: '100%', backgroundColor: '#fff', color: '#000', border: '2px solid #000', fontWeight: 'bold' }}>ACKNOWLEDGE &amp; CLOSE</button>
            </div>
          ) : (
            <form onSubmit={handleGenerateApiKey}>
              <div style={{ marginBottom: '2rem' }}>
                <label className="mono" style={{ display: 'block', fontSize: '0.75rem', marginBottom: '0.5rem' }}>KEY_IDENTIFIER_NAME</label>
                <input
                  type="text"
                  className="brutalist-input"
                  value={newApiKeyName}
                  onChange={(e) => setNewApiKeyName(e.target.value)}
                  placeholder="e.g. Production Web Server"
                  required
                  style={{ color: '#000' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="brutalist-button" style={{ flex: 1, backgroundColor: 'var(--secondary-accent)', color: '#000' }}>EXECUTE_GENERATION</button>
                <button type="button" className="brutalist-button" onClick={closeApiKeyModal} style={{ flex: 1, backgroundColor: '#333', color: '#fff', border: '2px solid #000' }}>ABORT</button>
              </div>
            </form>
          )}
        </div>
      </div>
    )
  }
    </div >
  );
};

export default ProjectDetails;
