import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Brain, CheckCircle, Clock, TrendingUp, ChevronRight, Plus } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [analytics,  setAnalytics]  = useState(null);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [intRes, anRes] = await Promise.all([
          api.get('/interviews'),
          api.get('/analytics'),
        ]);
        setInterviews(intRes.data.slice(0, 5));
        setAnalytics(anRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statusBadge = (status) => {
    const map = { completed: 'badge-success', 'in-progress': 'badge-warning', pending: 'badge-muted' };
    return <span className={`badge ${map[status] || 'badge-muted'}`}>{status}</span>;
  };

  const diffColor = (d) =>
    d === 'Hard' ? '#ef4444' : d === 'Medium' ? '#f59e0b' : '#10b981';

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const s = analytics?.summary || {};

  return (
    <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'},{' '}
          <span className="gradient-text">{user?.name?.split(' ')[0]} 👋</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>
          Here's an overview of your interview progress
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Brain}       label="Total Interviews"  value={s.total      ?? 0}   color="#6366f1" />
        <StatCard icon={CheckCircle} label="Completed"         value={s.completed  ?? 0}   color="#10b981" />
        <StatCard icon={Clock}       label="In Progress"       value={s.inProgress ?? 0}   color="#f59e0b" />
        <StatCard icon={TrendingUp}  label="Avg Score"         value={s.avgScore   ?? '—'} sub="out of 10" color="#38bdf8" />
      </div>

      {/* Content grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Recent Interviews */}
        <div className="glass" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Interviews</h2>
            <button className="btn-ghost" style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}
              onClick={() => navigate('/history')}>
              View all
            </button>
          </div>

          {interviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
              <Brain size={40} style={{ marginBottom: '0.75rem', opacity: 0.3 }} />
              <p style={{ marginBottom: '1rem' }}>No interviews yet. Start your first one!</p>
              <button className="btn-primary" onClick={() => navigate('/new-interview')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={15} /> New Interview
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {interviews.map((iv) => (
                <div key={iv._id}
                  onClick={() => navigate(`/interview/${iv._id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.9rem 1rem', borderRadius: 10,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer', transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'rgba(99,102,241,0.05)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                >
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.3rem' }}>{iv.title}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                      {statusBadge(iv.status)}
                      <span style={{ fontSize: '0.72rem', color: diffColor(iv.difficulty), fontWeight: 600 }}>
                        {iv.difficulty}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {new Date(iv.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {iv.averageScore !== null && (
                      <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#6366f1' }}>
                        {iv.averageScore}
                      </span>
                    )}
                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar widgets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Quick start */}
          <div style={{
            padding: '1.75rem 1.5rem', textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(167,139,250,0.08))',
            border: '1px solid rgba(99,102,241,0.25)',
            borderRadius: 16
          }}>
            <Brain size={34} color="#6366f1" style={{ marginBottom: '0.85rem' }} />
            <h3 style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '0.95rem' }}>Start a Mock Interview</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.1rem', lineHeight: 1.5 }}>
              AI-powered questions tailored to your target role
            </p>
            <button className="btn-primary" onClick={() => navigate('/new-interview')}
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Plus size={15} /> New Interview
            </button>
          </div>

          {/* Role breakdown */}
          {analytics?.roleDistribution?.length > 0 && (
            <div className="glass" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-subtle)' }}>
                Roles Practiced
              </h3>
              {analytics.roleDistribution.map(({ role, count }) => (
                <div key={role} style={{ marginBottom: '0.65rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-subtle)' }}>{role}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{count}</span>
                  </div>
                  <div style={{ height: 4, background: 'var(--border)', borderRadius: 4 }}>
                    <div style={{
                      height: '100%', borderRadius: 4,
                      background: 'linear-gradient(90deg, #6366f1, #a78bfa)',
                      width: `${(count / (s.total || 1)) * 100}%`,
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
