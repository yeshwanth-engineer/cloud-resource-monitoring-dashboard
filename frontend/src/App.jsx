import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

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
      <div className="brand-lockup"><span className="brand-mark">N</span><span>Neocloud<span className="brand-light"> / OBSERVE</span></span></div>
      <div className="story-copy">
        <span className="eyebrow"><i className="live-dot"/> CLOUD OPERATIONS PLATFORM</span>
        <h1>Clarity for every<br/><em>cloud resource.</em></h1>
        <p>One workspace to inspect infrastructure, understand performance and keep your AWS resources in view.</p>
      </div>
      <div className="preview-window">
        <div className="preview-top"><span>INFRASTRUCTURE OVERVIEW</span><span className="preview-live">● DEMO PREVIEW</span></div>
        <div className="preview-metrics"><div><small>COMPUTE</small><b>EC2</b><span>Resource visibility</span></div><div><small>TELEMETRY</small><b>CloudWatch</b><span>Metric insights</span></div></div>
        <div className="preview-chart"><div className="chart-label">PERFORMANCE SIGNAL <span>3H WINDOW</span></div><svg viewBox="0 0 520 112" preserveAspectRatio="none"><defs><linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#6ee7c0" stopOpacity=".25"/><stop offset="100%" stopColor="#6ee7c0" stopOpacity="0"/></linearGradient></defs><path d="M0 83 C35 78 42 55 78 61 S124 88 158 68 S210 42 246 55 S294 76 330 45 S382 52 412 31 S470 43 520 12 L520 112 L0 112Z" fill="url(#areaFill)"/><path d="M0 83 C35 78 42 55 78 61 S124 88 158 68 S210 42 246 55 S294 76 330 45 S382 52 412 31 S470 43 520 12" fill="none" stroke="#6ee7c0" strokeWidth="2.5"/></svg></div>
      </div>
      <div className="story-footer"><span>BUILT FOR CLOUD VISIBILITY</span><span>01 / 01</span></div>
    </section>
    <section className="login-side">
      <form onSubmit={submit} className="login-card">
        <div className="mobile-brand"><span className="brand-mark">N</span> Neocloud / OBSERVE</div>
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in to your workspace</h2>
        <p className="login-subtitle">Enter your credentials to access your infrastructure dashboard.</p>
        <label>Username</label><input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter username" autoComplete="username"/>
        <label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" autoComplete="current-password"/>
        <button className="primary-button" type="submit">Continue to dashboard <span>→</span></button>
        {error && <div className="error">{error}</div>}
        <div className="secure-note"><span>▣</span> Secure session · Protected access</div>
      </form>
      <div className="login-bottom">DEMO ENVIRONMENT · SAMPLE METRICS <span>© 2026</span></div>
    </section>
  </div>;
}

function MetricCard({ label, value, detail, icon, tone = '' }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}>{icon}</span></div><strong>{value}</strong><small>{detail}</small></article>;
}

function CpuPanel({ chartData, metrics, selectedInstance, latestCpu, peakCpu, averageCpu, hours }) {
  return <article className="surface performance-panel">
    <div className="section-heading"><div><span className="eyebrow">CLOUDWATCH TELEMETRY</span><h2>CPU performance</h2><p>{selectedInstance?.name || selectedInstance?.id || 'Select an instance'} · Last {hours} hours</p></div><span className="source-tag">{metrics?.source || 'AWS METRICS'}</span></div>
    <div className="chart-summary"><div><small>LATEST</small><b>{latestCpu === null ? '—' : `${latestCpu.toFixed(1)}%`}</b></div><div><small>PEAK</small><b>{peakCpu === null ? '—' : `${peakCpu.toFixed(1)}%`}</b></div><div><small>AVERAGE</small><b>{averageCpu === null ? '—' : `${averageCpu.toFixed(1)}%`}</b></div></div>
    <div className="main-chart">{chartData.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#287bff" stopOpacity={.22}/><stop offset="95%" stopColor="#287bff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#edf1f6" strokeDasharray="4 5" vertical={false}/><XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#929caf', fontSize: 11 }}/><YAxis unit="%" tickLine={false} axisLine={false} tick={{ fill: '#929caf', fontSize: 11 }}/><Tooltip contentStyle={{ border: '1px solid #e6eaf0', borderRadius: 10, boxShadow: '0 8px 24px #15233b12' }}/><Area type="monotone" dataKey="cpu" name="CPU utilization" stroke="#287bff" strokeWidth={2.5} fill="url(#cpuGradient)" activeDot={{ r: 5 }}/></AreaChart></ResponsiveContainer> : <div className="empty-state"><span>⌁</span><b>No CPU telemetry available</b><small>Select a running instance with CloudWatch metrics to view its performance history.</small></div>}</div>
  </article>;
}

function InstanceTable({ instances, selected, onSelect, loading }) {
  return <div className="table-wrap"><table><thead><tr><th>INSTANCE ID</th><th>RESOURCE NAME</th><th>INSTANCE TYPE</th><th>STATE</th><th>PRIVATE IP</th></tr></thead><tbody>{instances.map(i => <tr key={i.id} className={selected === i.id ? 'selected' : ''} onClick={() => onSelect(i.id)}><td className="instance-id">{i.id}</td><td>{i.name || 'Unnamed resource'}</td><td>{i.type || '—'}</td><td><span className={`state-pill ${i.state}`}><i/> {i.state || 'unknown'}</span></td><td>{i.privateIp || '—'}</td></tr>)}{!instances.length && <tr><td colSpan="5" className="table-empty">{loading ? 'Loading EC2 inventory…' : 'No EC2 instances returned. Verify AWS credentials and IAM permissions on the backend.'}</td></tr>}</tbody></table></div>;
}

export default function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem('token'));
  const [instances, setInstances] = useState([]);
  const [selected, setSelected] = useState('');
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState('overview');
  const [hours, setHours] = useState(3);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);
  const [resourceQuery, setResourceQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/monitoring/instances', auth());
      setInstances(Array.isArray(data) ? data : []);
      setSelected(s => s || data[0]?.id || '');
      setLastUpdated(new Date());
      setApiConnected(true);
      setError('');
    } catch (err) {
      setApiConnected(false);
      setError(err?.response?.data?.message || 'Unable to load instances. Check backend/AWS settings.');
    } finally { setLoading(false); }
  };

  const loadCpu = async (id, period = hours) => {
    if (!id) { setMetrics(null); return; }
    try {
      const { data } = await api.get(`/monitoring/instances/${encodeURIComponent(id)}/cpu?hours=${period}`, auth());
      setMetrics(data);
    } catch { setMetrics(null); }
  };

  useEffect(() => { if (logged) load(); }, [logged]);
  useEffect(() => { if (logged && selected) loadCpu(selected, hours); }, [logged, selected, hours]);
  const chartData = useMemo(() => metrics?.values && metrics?.timestamps ? metrics.values.map((v, i) => ({ time: new Date(metrics.timestamps[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), cpu: Number(Number(v).toFixed(2)) })) : [], [metrics]);
  if (!logged) return <Login onLogin={() => setLogged(true)}/>;

  const running = instances.filter(i => i.state === 'running').length;
  const otherStates = instances.length - running;
  const cpuValues = chartData.map(p => p.cpu);
  const averageCpu = cpuValues.length ? cpuValues.reduce((a, b) => a + b, 0) / cpuValues.length : null;
  const peakCpu = cpuValues.length ? Math.max(...cpuValues) : null;
  const latestCpu = cpuValues.length ? cpuValues[cpuValues.length - 1] : null;
  const selectedInstance = instances.find(i => i.id === selected);
  const filteredInstances = instances.filter(i => {
    const query = resourceQuery.trim().toLowerCase();
    const matchesQuery = !query || [i.id, i.name, i.type, i.privateIp].some(value => String(value || '').toLowerCase().includes(query));
    const matchesState = stateFilter === 'all' || i.state === stateFilter;
    return matchesQuery && matchesState;
  });
  const logout = () => { localStorage.removeItem('token'); setLogged(false); };
  const navItems = [
    { id: 'overview', label: 'Overview', icon: '▦' },
    { id: 'compute', label: 'Compute resources', icon: '◈' },
    { id: 'metrics', label: 'Performance metrics', icon: '⌁' }
  ];
  const titles = { overview: 'Overview', compute: 'Compute resources', metrics: 'Performance metrics' };

  return <div className="dashboard">
    <aside className="sidebar">
      <div className="brand-lockup"><span className="brand-mark">N</span><span>Neocloud<span className="brand-light"> / OBSERVE</span></span></div>
      <div className="nav-caption">WORKSPACE</div>
      {navItems.map(item => <button key={item.id} type="button" className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)} aria-current={page === item.id ? 'page' : undefined}><span>{item.icon}</span>{item.label}</button>)}
      <div className="sidebar-bottom"><div className="sidebar-status"><i className="live-dot"/> API workspace</div><div className="profile-row"><div className="avatar">A</div><div><b>Administrator</b><small>Cloud operator</small></div><button onClick={logout} className="logout-icon" title="Sign out">↗</button></div></div>
    </aside>
    <div className="dashboard-main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>{titles[page]}</b></div><div className="top-actions"><span className="region-pill">◉ AWS · ap-south-1</span><button className="refresh-button" onClick={page === 'metrics' && selected ? () => loadCpu(selected, hours) : load}>{loading ? 'Refreshing…' : '↻ Refresh data'}</button></div></header>
      <div className="content">
        <div className="page-heading"><div><span className="eyebrow">{page === 'compute' ? 'AWS RESOURCE MANAGEMENT' : page === 'metrics' ? 'CLOUDWATCH TELEMETRY' : 'INFRASTRUCTURE INTELLIGENCE'}</span><h1>{titles[page]}</h1><p>{page === 'compute' ? 'Inspect discovered EC2 resources, states and network details.' : page === 'metrics' ? 'Explore CPU utilization for a selected EC2 instance.' : 'Monitor your AWS compute resources and performance signals.'}</p></div><div className={`updated-label ${apiConnected ? 'is-connected' : 'is-disconnected'}`}><i className="live-dot"/>{apiConnected ? 'API connected' : 'API not verified'}<span className="sync-time">{lastUpdated ? `· Synced ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '· Awaiting sync'}</span></div></div>
        {error && <div className="error">{error}</div>}

        {page === 'overview' && <>
          <section className="stats-grid">
            <MetricCard label="Total instances" value={instances.length} detail="EC2 resources discovered" icon="▦"/>
            <MetricCard label="Running instances" value={running} detail="Active compute resources" icon="↗" tone="green"/>
            <MetricCard label="Other states" value={otherStates} detail="Stopped or transitioning" icon="◷" tone="amber"/>
            <MetricCard label="Average CPU" value={averageCpu === null ? '—' : `${averageCpu.toFixed(1)}%`} detail={`Selected instance · ${hours} hour window`} icon="⌁" tone="violet"/>
          </section>
          <section className="content-grid">
            <CpuPanel chartData={chartData} metrics={metrics} selectedInstance={selectedInstance} latestCpu={latestCpu} peakCpu={peakCpu} averageCpu={averageCpu} hours={hours}/>
            <article className="surface insight-panel">
              <div className="section-heading"><div><span className="eyebrow">RESOURCE INTELLIGENCE</span><h2>Instance insights</h2><p>Live inventory summary</p></div><span className="insight-icon">✳</span></div>
              <div className="health-block"><div className="health-ring"><div><b>{instances.length ? Math.round((running / instances.length) * 100) : 0}<small>%</small></b><span>RUNNING</span></div></div><div className="health-copy"><b>{instances.length ? 'Compute availability' : 'Awaiting inventory'}</b><p>{instances.length ? `${running} of ${instances.length} instances are currently running.` : 'No instance inventory has been returned yet.'}</p></div></div>
              <div className="insight-divider"/><div className="insight-row"><span><i className="legend-dot blue"/> Running</span><b>{running}</b></div><div className="insight-row"><span><i className="legend-dot grey"/> Other states</span><b>{otherStates}</b></div>
              <div className="insight-note"><b>Metric interpretation</b><p>CPU values are read from the selected instance's CloudWatch time series. Missing points are not treated as zero.</p></div>
            </article>
          </section>
          <section className="surface inventory-panel"><div className="section-heading"><div><span className="eyebrow">AWS COMPUTE</span><h2>EC2 instance inventory</h2><p>Select a resource to load its performance telemetry.</p></div><button className="text-action" onClick={() => setPage('compute')}>View all resources →</button></div><div className="resource-toolbar"><label className="search-field"><span>⌕</span><input value={resourceQuery} onChange={e => setResourceQuery(e.target.value)} placeholder="Search by name, ID, type or IP"/></label><span className="results-count">Showing {Math.min(filteredInstances.length, 5)} of {instances.length}</span></div><InstanceTable instances={filteredInstances.slice(0, 5)} selected={selected} onSelect={id => { setSelected(id); setPage('metrics'); }} loading={loading}/></section>
        </>}

        {page === 'compute' && <>
          <section className="stats-grid">
            <MetricCard label="Total instances" value={instances.length} detail="Discovered in AWS region" icon="▦"/>
            <MetricCard label="Running" value={running} detail="Currently active" icon="↗" tone="green"/>
            <MetricCard label="Other states" value={otherStates} detail="Stopped or transitioning" icon="◷" tone="amber"/>
            <MetricCard label="Selected resource" value={selected ? '1' : '0'} detail={selected || 'No instance selected'} icon="◎" tone="violet"/>
          </section>
          <section className="surface inventory-panel"><div className="section-heading"><div><span className="eyebrow">EC2 RESOURCE INVENTORY</span><h2>All compute resources</h2><p>Choose an instance to inspect its CloudWatch performance.</p></div><span className="count-tag">{filteredInstances.length} / {instances.length} RESOURCES</span></div><div className="resource-toolbar"><label className="search-field"><span>⌕</span><input value={resourceQuery} onChange={e => setResourceQuery(e.target.value)} placeholder="Search name, instance ID, type or IP"/></label><select className="filter-select" value={stateFilter} onChange={e => setStateFilter(e.target.value)}><option value="all">All states</option><option value="running">Running</option><option value="stopped">Stopped</option><option value="pending">Pending</option><option value="stopping">Stopping</option></select></div><InstanceTable instances={filteredInstances} selected={selected} onSelect={setSelected} loading={loading}/></section>
          {selectedInstance && <section className="surface resource-detail"><div className="section-heading"><div><span className="eyebrow">SELECTED RESOURCE</span><h2>{selectedInstance.name || selectedInstance.id}</h2><p>{selectedInstance.id}</p></div><span className={`state-pill ${selectedInstance.state}`}><i/>{selectedInstance.state}</span></div><div className="detail-grid"><div><small>INSTANCE TYPE</small><b>{selectedInstance.type || '—'}</b></div><div><small>PRIVATE IP</small><b>{selectedInstance.privateIp || '—'}</b></div><div><small>INSTANCE ID</small><b>{selectedInstance.id}</b></div><div><small>REGION</small><b>ap-south-1</b></div></div><button className="refresh-button detail-button" onClick={() => setPage('metrics')}>View performance metrics →</button></section>}
        </>}

        {page === 'metrics' && <>
          <section className="metrics-toolbar surface"><div><span className="eyebrow">METRIC CONFIGURATION</span><b>Choose resource and time range</b></div><div className="metrics-controls"><select aria-label="Select EC2 instance" value={selected} onChange={e => setSelected(e.target.value)}><option value="">Select an instance</option>{instances.map(i => <option key={i.id} value={i.id}>{i.name || i.id} · {i.id}</option>)}</select><select aria-label="Select metric time range" value={hours} onChange={e => setHours(Number(e.target.value))}><option value={3}>Last 3 hours</option><option value={6}>Last 6 hours</option><option value={12}>Last 12 hours</option><option value={24}>Last 24 hours</option></select></div></section>
          {!selected && <div className="surface metrics-empty"><span>⌁</span><b>Select an EC2 instance</b><p>Choose a resource above to request its CPU utilization data from CloudWatch.</p><button className="refresh-button" onClick={() => setPage('compute')}>Browse compute resources →</button></div>}
          {selected && <>
            <section className="stats-grid">
              <MetricCard label="Latest CPU" value={latestCpu === null ? '—' : `${latestCpu.toFixed(1)}%`} detail="Most recent datapoint" icon="◉"/>
              <MetricCard label="Peak CPU" value={peakCpu === null ? '—' : `${peakCpu.toFixed(1)}%`} detail={`Highest · ${hours} hour window`} icon="↗" tone="amber"/>
              <MetricCard label="Average CPU" value={averageCpu === null ? '—' : `${averageCpu.toFixed(1)}%`} detail={`Mean · ${hours} hour window`} icon="∿" tone="violet"/>
              <MetricCard label="Data points" value={chartData.length} detail="CloudWatch samples returned" icon="▤" tone="green"/>
            </section>
            <CpuPanel chartData={chartData} metrics={metrics} selectedInstance={selectedInstance} latestCpu={latestCpu} peakCpu={peakCpu} averageCpu={averageCpu} hours={hours}/>
            <section className="surface inventory-panel"><div className="section-heading"><div><span className="eyebrow">METRIC SOURCE</span><h2>Selected instance</h2><p>CloudWatch CPU utilization · {hours}-hour query window</p></div><span className="source-tag">{metrics?.source || 'AWS CLOUDWATCH'}</span></div><div className="detail-grid"><div><small>RESOURCE</small><b>{selectedInstance?.name || selectedInstance?.id || selected}</b></div><div><small>INSTANCE STATE</small><b>{selectedInstance?.state || 'Unknown'}</b></div><div><small>DATA POINTS</small><b>{chartData.length}</b></div><div><small>TIME WINDOW</small><b>{hours} hours</b></div></div></section>
          </>}
        </>}

        <footer className="footer-note">NEOCLOUD / OBSERVE <span>Infrastructure visibility · Powered by AWS CloudWatch</span></footer>
      </div>
    </div>
  </div>;
}
