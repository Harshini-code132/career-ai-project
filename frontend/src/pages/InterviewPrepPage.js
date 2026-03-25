import React, { useState } from 'react';
import {
  Briefcase, Loader, ChevronDown, ChevronUp,
  Lightbulb, MessageSquare, Star, Sparkles, Eye, EyeOff
} from 'lucide-react';
import { toast } from 'react-toastify';
import { generateInterviewQs } from '../utils/api';
import './InterviewPrepPage.css';

const LEVELS = ['Fresher / Entry-level', 'Mid-level (2-5 yrs)', 'Senior (5+ yrs)', 'Lead / Manager'];
const TYPES = ['Comprehensive', 'Technical Only', 'Behavioral Only', 'HR Round'];
const ROLES_LIST = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'Machine Learning Engineer', 'Product Manager', 'UX Designer',
  'DevOps Engineer', 'Business Analyst', 'Data Analyst', 'Cybersecurity Analyst'
];

const TYPE_COLORS = {
  behavioral: 'blue', technical: 'purple', situational: 'teal', general: 'amber'
};
const DIFFICULTY_COLORS = { easy: 'green', medium: 'amber', hard: 'rose' };

export default function InterviewPrepPage() {
  const [role, setRole] = useState('');
  const [level, setLevel] = useState(LEVELS[0]);
  const [type, setType] = useState(TYPES[0]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedQ, setExpandedQ] = useState(null);
  const [showAnswers, setShowAnswers] = useState({});
  const [filter, setFilter] = useState('all');

  const handleGenerate = async () => {
    if (!role.trim()) { toast.error('Enter a job role'); return; }
    setLoading(true);
    setQuestions([]);
    setExpandedQ(null);
    try {
      const { data } = await generateInterviewQs({ role, level, type });
      setQuestions(data.questions || []);
      toast.success(`${data.questions?.length || 0} questions generated!`);
    } catch {
      toast.error('Failed to generate questions. Check backend connection.');
    } finally { setLoading(false); }
  };

  const toggleAnswer = (id) => {
    setShowAnswers(p => ({ ...p, [id]: !p[id] }));
  };

  const filteredQs = filter === 'all'
    ? questions
    : questions.filter(q => q.type === filter || q.difficulty === filter);

  const types = [...new Set(questions.map(q => q.type))];

  return (
    <div className="interview-page">
      {/* Hero */}
      <div className="interview-hero">
        <div className="container">
          <div className="interview-hero-badge"><Briefcase size={14} /> Interview Preparation</div>
          <h1>Ace Your <span className="title-gradient">Next Interview</span></h1>
          <p>Generate role-specific interview questions with detailed sample answers and expert tips — powered by AI.</p>
        </div>
      </div>

      <div className="container interview-container">
        {/* Form */}
        <div className="interview-form-card">
          <div className="interview-form-grid">
            <div className="input-group" style={{ flex: 2 }}>
              <label>Job Role / Position *</label>
              <div className="role-input-wrap">
                <input className="input" value={role} onChange={e => setRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Product Manager, Data Scientist"
                  onKeyDown={e => e.key === 'Enter' && handleGenerate()} />
                <div className="role-suggestions">
                  {ROLES_LIST.map(r => (
                    <button key={r} className={`role-chip ${role === r ? 'selected' : ''}`} onClick={() => setRole(r)}>{r}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="input-group">
              <label>Experience Level</label>
              <select className="select" value={level} onChange={e => setLevel(e.target.value)}>
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label>Interview Type</label>
              <select className="select" value={type} onChange={e => setType(e.target.value)}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={loading}>
            {loading ? <Loader size={18} className="spin" /> : <Sparkles size={18} />}
            {loading ? 'Generating Questions...' : 'Generate Interview Questions'}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="interview-loading fade-in">
            <div className="loading-dots"><span /><span /><span /></div>
            <p>Crafting personalized interview questions for <strong>{role}</strong>...</p>
          </div>
        )}

        {/* Questions */}
        {!loading && questions.length > 0 && (
          <div className="questions-section fade-in">
            {/* Filters */}
            <div className="questions-header">
              <div>
                <h3>{questions.length} Questions for <span className="text-accent">{role}</span></h3>
                <p className="questions-meta">{level} · {type}</p>
              </div>
              <div className="filter-chips">
                <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
                  All ({questions.length})
                </button>
                {types.map(t => (
                  <button key={t} className={`filter-chip ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="questions-list">
              {filteredQs.map((q, i) => (
                <div key={q.id} className={`question-card ${expandedQ === q.id ? 'expanded' : ''}`}>
                  <button className="question-header" onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)}>
                    <div className="question-num">{String(i + 1).padStart(2, '0')}</div>
                    <div className="question-main">
                      <div className="question-text">{q.question}</div>
                      <div className="question-meta">
                        <span className={`badge badge-${TYPE_COLORS[q.type] || 'blue'}`}>{q.type}</span>
                        <span className={`badge badge-${DIFFICULTY_COLORS[q.difficulty] || 'amber'}`}>{q.difficulty}</span>
                      </div>
                    </div>
                    {expandedQ === q.id ? <ChevronUp size={16} className="q-chevron" /> : <ChevronDown size={16} className="q-chevron" />}
                  </button>

                  {expandedQ === q.id && (
                    <div className="question-body fade-in">
                      {/* Tips */}
                      {q.tips && (
                        <div className="q-tips">
                          <div className="q-tips-header"><Lightbulb size={14} /> What interviewers look for</div>
                          <p>{q.tips}</p>
                        </div>
                      )}

                      {/* Sample Answer */}
                      <div className="q-answer-section">
                        <button className="btn btn-secondary btn-sm" onClick={() => toggleAnswer(q.id)}>
                          {showAnswers[q.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                          {showAnswers[q.id] ? 'Hide' : 'Show'} Sample Answer
                        </button>
                        {showAnswers[q.id] && (
                          <div className="q-answer fade-in">
                            <div className="q-answer-header"><MessageSquare size={13} /> Sample Answer</div>
                            <p>{q.sampleAnswer}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tips box */}
            <div className="interview-tips-box">
              <h4><Star size={16} /> General Interview Tips</h4>
              <div className="tips-grid">
                {[
                  { tip: 'Use STAR method for behavioral questions', detail: 'Situation, Task, Action, Result' },
                  { tip: 'Research the company thoroughly', detail: 'Products, culture, recent news' },
                  { tip: 'Prepare 3-5 questions to ask', detail: 'Shows genuine interest' },
                  { tip: 'Practice out loud, not just mentally', detail: 'Builds confidence and fluency' },
                  { tip: 'Quantify your achievements', detail: 'Numbers make impact tangible' },
                  { tip: 'Dress one level above the company culture', detail: 'When in doubt, overdress' }
                ].map((t, i) => (
                  <div key={i} className="tip-item">
                    <div className="tip-text">{t.tip}</div>
                    <div className="tip-detail">{t.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
