import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const api = axios.create({ baseURL: API });
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { username, password });
      localStorage.setItem('token', data.token);
      onLogin();
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;
      if (status === 401) setError(message || 'Username or password was rejected by the backend.');
      else if (!err?.response) setError('Cannot reach the backend. Check the API URL or browser CORS error.');
      else setError(`Login request failed (${status}): ${message || 'Unexpected server error'}`);
    }
  };
  return <div className="login-shell">
    <section className="login-story">
      <div className="brand-lockup"><span className="brand-mark">N</span><span>Nimbus<span className="brand-light"> / OBSERVE</span></span></div>
      <div className="story-copy">
        <span className="eyebrow"><i className="live-dot"/> CLOUD OPERATIONS PLATFORM</span>
        <h1>Clarity for every<br/><em>cloud resource.</em></h1>
        <p>One workspace to inspect infrastructure, understand performance and keep your AWS resources in view.</p>
      </div>
      <div className="preview-window">
        <div className="preview-top"><span>INFRASTRUCTURE OVERVIEW</span><span className="preview-live">● LIVE VIEW</span></div>
        <div className="preview-metrics"><div><small>COMPUTE</small><b>EC2</b><span>Resource visibility</span></div><div><small>TELEMETRY</small><b>CloudWatch</b><span>Metric insights</span></div></div>
        <div className="preview-chart"><div className="chart-label">PERFORMANCE SIGNAL <span>3H WINDOW</span></div><svg viewBox="0 0 520 112" preserveAspectRatio="none"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6ee7c0" stopOpacity=".25"/><stop offset="100%" stopColor="#6ee7c0" stopOpacity="0"/></linearGradient></defs><path d="M0 83 C35 78 42 55 78 61 S124 88 158 68 S210 42 246 55 S294 76 330 45 S382 52 412 31 S470 43 520 12 L520 112 L0 112Z" fill="url(#areaFill)"/><path d="M0 83 C35 78 42 55 78 61 S124 88 158 68 S210 42 246 55 S294 76 330 45 S382 52 412 31 S470 43 520 12" fill="none" stroke="#6ee7c0" strokeWidth="2.5"/></svg></div>
      </div>
      <div className="story-footer"><span>BUILT FOR CLOUD VISIBILITY</span><span>01 / 01</span></div>
    </section>
    <section className="login-side">
      <form onSubmit={submit} className="login-card">
        <div className="mobile-brand"><span className="brand-mark">N</span> Nimbus / OBSERVE</div>
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in to your workspace</h2>
        <p className="login-subtitle">Enter your credentials to access your infrastructure dashboard.</p>
        <label>Username</label><input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter username" autoComplete="username"/>
        <label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" autoComplete="current-password"/>
        <button className="primary-button" type="submit">Continue to dashboard <span>→</span></button>
        {error && <div className="error">{error}</div>}
        <div className="secure-note"><span>▣</span> Secure session · Protected access</div>
      </form>
      <div className="login-bottom">CLOUD RESOURCE MONITORING <span>© 2026</span></div>
    </section>
  </div>;
}

export default function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem('token'));
  const [instances, setInstances] = useState([]);
  const [selected, setSelected] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/monitoring/instances', auth());
      setInstances(data);
      setSelected(s => s || data[0]?.id || '');
      setError('');
    } catch { setError('Unable to load instances. Check backend/AWS settings.'); }
    finally { setLoading(false); }
  };
  const loadCpu = async id => {
    if (!id) return;
    try { const { data } = await api.get(`/monitoring/instances/${id}/cpu?hours=3`, auth()); setMetrics(data); }
    catch { setMetrics(null); }
  };
  useEffect(() => { if (logged) load(); }, [logged]);
  useEffect(() => { if (logged) loadCpu(selected); }, [logged, selected]);
  const chartData = useMemo(() => metrics ? metrics.values.map((v, i) => ({ time: new Date(metrics.timestamps[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), cpu: Number(v.toFixed(2)) })) : [], [metrics]);
  if (!logged) return <Login onLogin={() => setLogged(true)}/>;
  const running = instances.filter(i => i.state === 'running').length;
  const cpuValues = chartData.map(p => p.cpu);
  const averageCpu = cpuValues.length ? cpuValues.reduce((a, b) => a + b, 0) / cpuValues.length : null;
  const peakCpu = cpuValues.length ? Math.max(...cpuValues) : null;
  const latestCpu = cpuValues.length ? cpuValues[cpuValues.length - 1] : null;
  const selectedInstance = instances.find(i => i.id === selected);
  const logout = () => { localStorage.removeItem('token'); setLogged(false); };
  return <div className="dashboard">
    <aside className="sidebar">
      <div className="brand-lockup"><span className="brand-mark">N</span><span>Nimbus<span className="brand-light"> / OBSERVE</span></span></div>
      <div className="nav-caption">WORKSPACE</div>
      <div className="nav-item active"><span>▦</span> Overview</div>
      <div className="nav-item"><span>◈</span> Compute resources</div>
      <div className="nav-item"><span>⌁</span> Performance metrics</div>
      <div className="sidebar-bottom"><div className="sidebar-status"><i className="live-dot"/> API workspace</div><div className="profile-row"><div className="avatar">A</div><div><b>Administrator</b><small>Cloud operator</small></div><button onClick={logout} className="logout-icon" title="Sign out">↗</button></div></div>
    </aside>
    <div className="dashboard-main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><span className="region-pill">◉ AWS · ap-south-1</span><button className="refresh-button" onClick={load}>{loading ? 'Refreshing…' : '↻ Refresh data'}</button></div></header>
      <div className="content">
        <div className="page-heading"><div><span className="eyebrow">INFRASTRUCTURE INTELLIGENCE</span><h1>Overview</h1><p>Monitor your AWS compute resources and performance signals.</p></div><div className="updated-label"><i className="live-dot"/> Connected workspace</div></div>
        {error && <div className="error">{error}</div>}
        <section className="stats-grid">
          <article className="metric-card"><div className="metric-top"><span>Total instances</span><span className="metric-icon">▦</span></div><strong>{instances.length}</strong><small>EC2 resources discovered</small></article>
          <article className="metric-card"><div className="metric-top"><span>Running instances</span><span className="metric-icon green">↗</span></div><strong>{running}</strong><small><i className="live-dot"/> Active compute resources</small></article>
          <article className="metric-card"><div className="metric-top"><span>Other states</span><span className="metric-icon amber">◷</span></div><strong>{instances.length - running}</strong><small>Stopped or transitioning</small></article>
          <article className="metric-card"><div className="metric-top"><span>Average CPU</span><span className="metric-icon violet">⌁</span></div><strong>{averageCpu === null ? '—' : `${averageCpu.toFixed(1)}%`}</strong><small>Selected instance · 3 hour window</small></article>
        </section>
        <section className="content-grid">
          <article className="surface performance-panel">
            <div className="section-heading"><div><span className="eyebrow">CLOUDWATCH TELEMETRY</span><h2>CPU performance</h2><p>{selectedInstance?.name || selected || 'Select an instance'} · Last 3 hours</p></div><span className="source-tag">{metrics?.source || 'AWS METRICS'}</span></div>
            <div className="chart-summary"><div><small>LATEST</small><b>{latestCpu === null ? '—' : `${latestCpu.toFixed(1)}%`}</b></div><div><small>PEAK</small><b>{peakCpu === null ? '—' : `${peakCpu.toFixed(1)}%`}</b></div><div><small>AVERAGE</small><b>{averageCpu === null ? '—' : `${averageCpu.toFixed(1)}%`}</b></div></div>
            <div className="main-chart">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#287bff" stopOpacity={.22}/><stop offset="95%" stopColor="#287bff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf1f6" strokeDasharray="4 5" vertical={false}/><XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#929caf', fontSize: 11 }}/><YAxis unit="%" tickLine={false} axisLine={false} tick={{ fill: '#929caf', fontSize: 11 }}/><Tooltip contentStyle={{ border: '1px solid #e6eaf0', borderRadius: 10, boxShadow: '0 8px 24px #15233b12' }}/><Area type="monotone" dataKey="cpu" name="CPU utilization" stroke="#287bff" strokeWidth={2.5} fill="url(#cpuGradient)" activeDot={{ r: 5 }}/></AreaChart></ResponsiveContainer> : <div className="empty-state"><span>⌁</span><b>No CPU telemetry available</b><small>Select a running instance with CloudWatch metrics to view its performance history.</small></div>}</div>
          </article>
          <article className="surface insight-panel">
            <div className="section-heading"><div><span className="eyebrow">RESOURCE INTELLIGENCE</span><h2>Instance insights</h2><p>Live inventory summary</p></div><span className="insight-icon">✳</span></div>
            <div className="health-block"><div className="health-ring"><div><b>{instances.length ? Math.round((running / instances.length) * 100) : 0}<small>%</small></b><span>RUNNING</span></div></div><div className="health-copy"><b>{instances.length ? 'Compute availability' : 'Awaiting inventory'}</b><p>{instances.length ? `${running} of ${instances.length} instances are currently running.` : 'No instance inventory has been returned yet.'}</p></div></div>
            <div className="insight-divider"/>
            <div className="insight-row"><span><i className="legend-dot blue"/> Running</span><b>{running}</b></div><div className="insight-row"><span><i className="legend-dot grey"/> Other states</span><b>{instances.length - running}</b></div>
            <div className="insight-note"><b>Metric interpretation</b><p>CPU values are read from the selected instance's CloudWatch time series. Missing points are not treated as zero.</p></div>
          </article>
        </section>
        <section className="surface inventory-panel">
          <div className="section-heading"><div><span className="eyebrow">AWS COMPUTE</span><h2>EC2 instance inventory</h2><p>Select a resource to load its performance telemetry.</p></div><span className="count-tag">{instances.length} RESOURCES</span></div>
          <div className="table-wrap"><table><thead><tr><th>INSTANCE ID</th><th>RESOURCE NAME</th><th>INSTANCE TYPE</th><th>STATE</th><th>PRIVATE IP</th></tr></thead><tbody>{instances.map(i => <tr key={i.id} className={selected === i.id ? 'selected' : ''} onClick={() => setSelected(i.id)}><td className="instance-id">{i.id}</td><td>{i.name || 'Unnamed resource'}</td><td>{i.type}</td><td><span className={`state-pill ${i.state}`}><i/> {i.state}</span></td><td>{i.privateIp || '—'}</td></tr>)}{!instances.length && !loading && <tr><td colSpan="5" className="table-empty">No EC2 instances returned. Verify AWS credentials and IAM permissions on the backend.</td></tr>}</tbody></table></div>
        </section>
        <footer className="footer-note">NIMBUS / OBSERVE <span>Infrastructure visibility · Powered by AWS CloudWatch</span></footer>
      </div>
    </div>
  </div>;
}
