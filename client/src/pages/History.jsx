import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { Brain, Trash2, ChevronRight, Search } from 'lucide-react';

const History = () => {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('all');

  const load = async () => {
    try {
      const { data } = await api.get('/interviews');
      setInterviews(data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this interview?')) return;
    await api.delete(`/interviews/${id}`);
    setInterviews(prev => prev.filter(i => i._id !== id));
  };

  const statusColor = { completed: '#10b981', 'in-progress': '#f59e0b', pending: '#64748b' };
  const diffColor   = { Hard: '#ef4444', Medium: '#f59e0b', Easy: '#10b981' };

  const filtered = interviews
    .filter(i => filter === 'all' || i.status === filter)
    .filter(i => i.title.toLowerCase().includes(search.toLowerCase()) || i.jobRole.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <LoadingSpinner text="Loading history..." />;

  return (
    <div style={{ padding: '2rem', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}><span className="gradient-text">Interview History</span></h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>{interviews.length} total session{interviews.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input" placeholder="Search interviews..." style={{ paddingLeft: '2.25rem' }}
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {['all', 'completed', 'in-progress', 'pending'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={filter === s ? 'btn-primary' : 'btn-ghost'}
            style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass" style={{ padding: '3rem', textAlign: 'center' }}>
          <Brain size={44} style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-muted)' }}>{interviews.length === 0 ? 'No interviews yet.' : 'No results found.'}</p>
          {interviews.length === 0 && (
            <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/new-interview')}>
              Start Your First Interview
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map(iv => (
            <div key={iv._id}
              onClick={() => navigate(`/interview/${iv._id}`)}
              style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '1.1rem 1.25rem', borderRadius: 12,
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                cursor: 'pointer', transition: 'all 0.15s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}
            >
              {/* Status dot */}
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusColor[iv.status] || '#64748b', flexShrink: 0 }} />

              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{iv.title}</p>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                  <span style={{ color: diffColor[iv.difficulty] }}>{iv.difficulty}</span>
                  <span>{iv.totalQuestions} questions</span>
                  <span>{new Date(iv.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexShrink: 0 }}>
                {iv.averageScore !== null && (
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '1.3rem', fontWeight: 900, color: '#6366f1' }}>{iv.averageScore}</p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>/ 10</p>
                  </div>
                )}
                <button onClick={(e) => handleDelete(iv._id, e)}
                  style={{ padding: '0.4rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', borderRadius: 6, transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}>
                  <Trash2 size={15} />
                </button>
                <ChevronRight size={16} color="var(--text-muted)" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
