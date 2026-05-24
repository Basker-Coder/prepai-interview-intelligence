import { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { FileText, Upload, Trash2, Download, CheckCircle, AlertCircle } from 'lucide-react';

const Resume = () => {
  const [resume,    setResume]    = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message,   setMessage]   = useState(null); // { type: 'success'|'error', text }

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadResume = async () => {
    try {
      const { data } = await api.get('/resume');
      setResume(data);
    } catch {
      setResume(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadResume(); }, []);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!acceptedFiles.length) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('resume', acceptedFiles[0]);
    try {
      await api.post('/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      showMsg('success', 'Resume uploaded successfully!');
      loadResume();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/msword': ['.doc'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
  });

  const handleDelete = async () => {
    if (!confirm('Delete your uploaded resume?')) return;
    try {
      await api.delete('/resume');
      setResume(null);
      showMsg('success', 'Resume deleted.');
    } catch {
      showMsg('error', 'Failed to delete resume.');
    }
  };

  if (loading) return <LoadingSpinner text="Loading resume..." />;

  return (
    <div style={{ padding: '2rem', maxWidth: 700, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}><span className="gradient-text">Resume</span></h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.3rem' }}>Upload your resume to personalise interview questions</p>
      </div>

      {/* Toast message */}
      {message && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.85rem 1.1rem', borderRadius: 10, marginBottom: '1.5rem',
          fontSize: '0.875rem', fontWeight: 500,
          background: message.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
          border: `1px solid ${message.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          color: message.type === 'success' ? '#10b981' : '#ef4444',
        }}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </div>
      )}

      {/* AI analysis */}
      {resume?.analysis && (
        <div className="glass" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <p style={{ fontWeight: 700, marginBottom: '0.75rem', color: '#6366f1' }}>
            AI Resume Analysis · ATS {resume.analysis.atsScore}/100
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            {resume.analysis.summary}
          </p>
          {resume.analysis.suggestions?.length > 0 && (
            <div style={{ marginBottom: '0.75rem' }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Suggestions</p>
              {resume.analysis.suggestions.slice(0, 4).map((s, i) => (
                <p key={i} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>• {s}</p>
              ))}
            </div>
          )}
          {resume.analysis.interviewTopics?.length > 0 && (
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <strong>Prep topics:</strong> {resume.analysis.interviewTopics.slice(0, 5).join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Existing resume */}
      {resume ? (
        <div className="glass" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: 'rgba(99,102,241,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <FileText size={26} color="#6366f1" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {resume.resumeName}
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Uploaded successfully</p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexShrink: 0 }}>
              <a href={resume.resumePath} target="_blank" rel="noopener noreferrer"
                style={{ textDecoration: 'none' }}>
                <button className="btn-ghost" style={{ padding: '0.5rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                  <Download size={14} /> View
                </button>
              </a>
              <button onClick={handleDelete}
                style={{
                  padding: '0.5rem 0.8rem', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)',
                  background: 'rgba(239,68,68,0.08)', color: '#ef4444',
                  cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Dropzone */}
      <div {...getRootProps()} style={{
        border: `2px dashed ${isDragActive ? '#6366f1' : 'var(--border)'}`,
        borderRadius: 16,
        padding: '3rem 2rem',
        textAlign: 'center',
        background: isDragActive ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        outline: 'none'
      }}
        onMouseEnter={e => { if (!isDragActive) e.currentTarget.style.borderColor = '#6366f1'; }}
        onMouseLeave={e => { if (!isDragActive) e.currentTarget.style.borderColor = 'var(--border)'; }}
      >
        <input {...getInputProps()} />
        <div style={{
          width: 64, height: 64, borderRadius: 16, margin: '0 auto 1.25rem',
          background: isDragActive ? 'rgba(99,102,241,0.2)' : 'rgba(99,102,241,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.2s'
        }}>
          <Upload size={28} color="#6366f1" />
        </div>
        {uploading ? (
          <p style={{ color: '#6366f1', fontWeight: 600 }}>Uploading...</p>
        ) : isDragActive ? (
          <p style={{ color: '#6366f1', fontWeight: 600 }}>Drop your resume here</p>
        ) : (
          <>
            <p style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
              {resume ? 'Replace Resume' : 'Upload Your Resume'}
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Drag & drop or click to browse
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Supports PDF, DOC, DOCX · Max 5MB
            </p>
          </>
        )}
      </div>

      {/* Tips */}
      <div className="glass" style={{ padding: '1.25rem', marginTop: '1.5rem' }}>
        <p style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', color: '#6366f1' }}>💡 Tips for a great resume</p>
        {[
          'Keep it to 1–2 pages and use clear section headers',
          'Quantify achievements (e.g. "Reduced load time by 40%")',
          'Tailor your resume to the job role you\'re targeting',
          'Use action verbs to start each bullet point',
        ].map((tip, i) => (
          <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem', paddingLeft: '0.5rem', borderLeft: '2px solid var(--border)' }}>
            {tip}
          </p>
        ))}
      </div>
    </div>
  );
};

export default Resume;
