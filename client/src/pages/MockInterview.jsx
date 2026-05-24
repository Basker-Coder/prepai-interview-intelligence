import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckCircle, ChevronLeft, ChevronRight, Send, Star } from 'lucide-react';

const MockInterview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [interview, setInterview] = useState(null);
  const [current, setCurrent]     = useState(0);
  const [answer, setAnswer]       = useState('');
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone]           = useState(false);

  useEffect(() => {
    api.get(`/interviews/${id}`)
      .then(({ data }) => {
        setInterview(data);
        if (data.status === 'completed') setDone(true);
        // Resume from first unanswered
        const first = data.questions.findIndex(q => !q.answer);
        if (first !== -1) setCurrent(first);
      })
      .catch(() => navigate('/history'))
      .finally(() => setLoading(false));
  }, [id]);

  const currentQ = interview?.questions[current];

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/interviews/${id}/answer`, { questionIndex: current, answer });
      setInterview(data.interview);
      if (data.interview.status === 'completed') { setDone(true); return; }
      // Move to next unanswered
      const next = data.interview.questions.findIndex((q, i) => i > current && !q.answer);
      if (next !== -1) { setCurrent(next); setAnswer(''); }
      else { const any = data.interview.questions.findIndex(q => !q.answer); if (any !== -1) { setCurrent(any); setAnswer(''); } }
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingSpinner text="Loading interview..." />;
  if (!interview) return null;

  const answered = interview.questions.filter(q => q.answer).length;
  const progress = (answered / interview.totalQuestions) * 100;

  // Completed screen
  if (done) {
    const avg = interview.averageScore;
    const grade = avg >= 8 ? { label: 'Excellent', color: '#10b981' } : avg >= 6 ? { label: 'Good', color: '#6366f1' } : avg >= 4 ? { label: 'Fair', color: '#f59e0b' } : { label: 'Needs Work', color: '#ef4444' };

    return (
      <div style={{ padding: '2rem', maxWidth: 800, margin: '0 auto' }}>
        <div className="glass fade-up" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <CheckCircle size={56} color="#10b981" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Interview Complete!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{interview.title}</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2.5rem' }}>
            <div>
              <p style={{ fontSize: '2.5rem', fontWeight: 900, color: grade.color }}>{avg ?? '—'}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Score</p>
            </div>
            <div>
              <p style={{ fontSize: '2.5rem', fontWeight: 900, color: '#6366f1' }}>{answered}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Questions Done</p>
            </div>
            <div>
              <p style={{ fontSize: '1.5rem', fontWeight: 800, color: grade.color, paddingTop: '0.5rem' }}>{grade.label}</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Performance</p>
            </div>
          </div>

          <h2 style={{ fontWeight: 700, marginBottom: '1rem', textAlign: 'left' }}>Question Review</h2>
          {interview.questions.map((q, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem', marginBottom: '0.75rem', textAlign: 'left' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Q{i + 1}</p>
              <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{q.question}</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', marginBottom: '0.5rem' }}>{q.answer}</p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#6366f1', fontWeight: 700 }}>Score: {q.score}/10</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{q.feedback}</span>
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
            <button className="btn-ghost" onClick={() => navigate('/history')}>View History</button>
            <button className="btn-primary" onClick={() => navigate('/new-interview')}>New Interview</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn-ghost" onClick={() => navigate('/history')} style={{ padding: '0.5rem' }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontWeight: 800, fontSize: '1.1rem' }}>{interview.title}</h1>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{answered}/{interview.totalQuestions} answered</p>
        </div>
        <span style={{ fontWeight: 700, color: '#6366f1', fontSize: '0.9rem' }}>
          Q{current + 1}/{interview.totalQuestions}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: 5, background: 'var(--border)', borderRadius: 4, marginBottom: '1.75rem' }}>
        <div style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #6366f1, #a78bfa)', width: `${progress}%`, transition: 'width 0.4s ease' }} />
      </div>

      {/* Question nav dots */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {interview.questions.map((q, i) => (
          <button key={i} onClick={() => { setCurrent(i); setAnswer(q.answer || ''); }}
            style={{
              width: 32, height: 32, borderRadius: 8, border: '1px solid',
              cursor: 'pointer', fontWeight: 700, fontSize: '0.75rem', transition: 'all 0.15s',
              borderColor: i === current ? '#6366f1' : q.answer ? '#10b981' : 'var(--border)',
              background: i === current ? 'rgba(99,102,241,0.2)' : q.answer ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)',
              color: i === current ? '#6366f1' : q.answer ? '#10b981' : 'var(--text-muted)'
            }}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Question Card */}
      <div className="glass" style={{ padding: '2rem', marginBottom: '1.25rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Question {current + 1}
        </p>
        <p style={{ fontSize: '1.1rem', fontWeight: 600, lineHeight: 1.6 }}>{currentQ?.question}</p>

        {currentQ?.score !== null && (
          <div style={{ marginTop: '1rem', background: 'rgba(99,102,241,0.08)', borderRadius: 10, padding: '0.75rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Star size={16} color="#f59e0b" fill="#f59e0b" />
            <span style={{ fontSize: '0.85rem', color: '#6366f1', fontWeight: 700 }}>Score: {currentQ.score}/10</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{currentQ.feedback}</span>
          </div>
        )}
      </div>

      {/* Answer area */}
      {!currentQ?.answer ? (
        <div className="glass" style={{ padding: '1.5rem' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 600, display: 'block', marginBottom: '0.75rem' }}>
            Your Answer
          </label>
          <textarea
            className="input"
            rows={6}
            placeholder="Type your answer here... Be detailed and use examples."
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            style={{ resize: 'vertical', lineHeight: 1.6 }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn-primary" onClick={handleSubmit} disabled={submitting || !answer.trim()}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {submitting ? 'Submitting...' : <><Send size={16} /> Submit Answer</>}
            </button>
          </div>
        </div>
      ) : (
        <div className="glass" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600, marginBottom: '0.5rem' }}>✓ Answered</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-subtle)', lineHeight: 1.6 }}>{currentQ.answer}</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn-primary" onClick={() => {
              const next = interview.questions.findIndex((q, i) => i > current && !q.answer);
              if (next !== -1) { setCurrent(next); setAnswer(''); }
            }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Next Question <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
