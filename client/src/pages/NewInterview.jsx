import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Brain, ChevronRight } from 'lucide-react';

const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Scientist', 'Default'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const COUNTS = [5, 7, 10];

const NewInterview = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ jobRole: 'Full Stack Developer', difficulty: 'Medium', questionCount: 5 });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleGenerate = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/interviews', form);
      navigate(`/interview/${data.interview._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create interview');
      setLoading(false);
    }
  };

  const diffColor = (d) => d === 'Hard' ? '#ef4444' : d === 'Medium' ? '#f59e0b' : '#10b981';

  return (
    <div style={{ padding: '2rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
          <span className="gradient-text">New Interview</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>Configure your AI-powered mock interview session</p>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.5rem', color: '#ef4444', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      <div className="glass" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Role */}
        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-subtle)', display: 'block', marginBottom: '0.75rem' }}>
            Job Role
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.65rem' }}>
            {ROLES.map(role => (
              <button key={role}
                onClick={() => setForm(p => ({ ...p, jobRole: role }))}
                style={{
                  padding: '0.75rem', borderRadius: 10, border: '1px solid',
                  borderColor: form.jobRole === role ? '#6366f1' : 'var(--border)',
                  background: form.jobRole === role ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                  color: form.jobRole === role ? '#a78bfa' : 'var(--text-subtle)',
                  cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                  transition: 'all 0.15s'
                }}>
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-subtle)', display: 'block', marginBottom: '0.75rem' }}>
            Difficulty
          </label>
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            {DIFFICULTIES.map(d => (
              <button key={d}
                onClick={() => setForm(p => ({ ...p, difficulty: d }))}
                style={{
                  flex: 1, padding: '0.75rem', borderRadius: 10, border: '1px solid',
                  borderColor: form.difficulty === d ? diffColor(d) : 'var(--border)',
                  background: form.difficulty === d ? `${diffColor(d)}18` : 'rgba(255,255,255,0.03)',
                  color: form.difficulty === d ? diffColor(d) : 'var(--text-subtle)',
                  cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.15s'
                }}>
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-subtle)', display: 'block', marginBottom: '0.75rem' }}>
            Number of Questions
          </label>
          <div style={{ display: 'flex', gap: '0.65rem' }}>
            {COUNTS.map(c => (
              <button key={c}
                onClick={() => setForm(p => ({ ...p, questionCount: c }))}
                style={{
                  flex: 1, padding: '0.75rem', borderRadius: 10, border: '1px solid',
                  borderColor: form.questionCount === c ? '#6366f1' : 'var(--border)',
                  background: form.questionCount === c ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                  color: form.questionCount === c ? '#a78bfa' : 'var(--text-subtle)',
                  cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.15s'
                }}>
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Brain size={22} color="#6366f1" />
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{form.jobRole}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{form.questionCount} questions · {form.difficulty} difficulty</p>
          </div>
        </div>

        <button className="btn-primary" onClick={handleGenerate} disabled={loading}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
          {loading ? 'Generating...' : <><Brain size={17} /> Generate Interview <ChevronRight size={17} /></>}
        </button>
      </div>
    </div>
  );
};

export default NewInterview;
