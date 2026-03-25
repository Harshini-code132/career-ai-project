import React, { useState } from 'react';
import {
  Map, Loader, ChevronRight, Target, BookOpen,
  Award, TrendingUp, DollarSign, Users, Sparkles, ArrowRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import { generateRoadmap } from '../utils/api';
import './CareerRoadmapPage.css';

const QUICK_PAIRS = [
  { from: 'Software Engineer', to: 'Engineering Manager' },
  { from: 'Software Engineer', to: 'Product Manager' },
  { from: 'Data Analyst', to: 'Data Scientist' },
  { from: 'Frontend Developer', to: 'Full Stack Developer' },
  { from: 'Fresher (CS Graduate)', to: 'Software Engineer' },
  { from: 'Business Analyst', to: 'Product Manager' }
];

export default function CareerRoadmapPage() {
  const [form, setForm] = useState({ currentRole: '', targetRole: '', skills: '', experience: '' });
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedPhase, setExpandedPhase] = useState(0);

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const handleGenerate = async () => {
    if (!form.currentRole || !form.targetRole) {
      toast.error('Please fill in current and target role');
      return;
    }
    setLoading(true);
    setRoadmap(null);
    try {
      const { data } = await generateRoadmap(form);
      setRoadmap(data.roadmap);
      toast.success('Roadmap generated!');
    } catch {
      toast.error('Failed to generate roadmap. Check backend connection.');
    } finally { setLoading(false); }
  };

  const handleQuick = (pair) => {
    setForm(p => ({ ...p, currentRole: pair.from, targetRole: pair.to }));
  };

  return (
    <div className="roadmap-page">
      <div className="roadmap-hero">
        <div className="container">
          <div className="roadmap-hero-badge">
            <Map size={14} /> Career Roadmap Generator
          </div>
          <h1>Your Personalized <span className="title-gradient">Career Path</span></h1>
          <p>Enter your current role and dream job. Get an AI-generated step-by-step roadmap with timelines, resources, and salary insights.</p>
        </div>
      </div>

      <div className="container roadmap-container">
        {/* Form */}
        <div className="roadmap-form-card">
          <div className="roadmap-form-grid">
            <div className="input-group">
              <label>Current Role / Background</label>
              <input className="input" value={form.currentRole} onChange={e => set('currentRole', e.target.value)} placeholder="e.g. Software Engineer, Fresher (CS), Data Analyst" />
            </div>
            <div className="roadmap-arrow"><ArrowRight size={20} /></div>
            <div className="input-group">
              <label>Target Role / Dream Job</label>
              <input className="input" value={form.targetRole} onChange={e => set('targetRole', e.target.value)} placeholder="e.g. Product Manager, Data Scientist" />
            </div>
          </div>
          <div className="roadmap-form-row">
            <div className="input-group" style={{ flex: 2 }}>
              <label>Current Skills (optional)</label>
              <input className="input" value={form.skills} onChange={e => set('skills', e.target.value)} placeholder="Python, React, SQL, Communication..." />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Years of Experience</label>
              <input className="input" type="number" min="0" max="40" value={form.experience} onChange={e => set('experience', e.target.value)} placeholder="0" />
            </div>
          </div>

          {/* Quick picks */}
          <div className="quick-picks">
            <span className="quick-label">Quick picks:</span>
            {QUICK_PAIRS.map((p, i) => (
              <button key={i} className="quick-chip" onClick={() => handleQuick(p)}>
                {p.from} → {p.to}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={loading} style={{ marginTop: 16 }}>
            {loading ? <Loader size={18} className="spin" /> : <Sparkles size={18} />}
            {loading ? 'Generating Roadmap...' : 'Generate My Roadmap'}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="roadmap-loading fade-in">
            <div className="roadmap-loading-orbs">
              <div className="loading-orb" /><div className="loading-orb" /><div className="loading-orb" />
            </div>
            <p>CareerAI is building your personalized roadmap...</p>
            <span>Analyzing career paths, learning resources, and salary data</span>
          </div>
        )}

        {/* Results */}
        {!loading && roadmap && (
          <div className="roadmap-results fade-in">
            {/* Overview */}
            <div className="roadmap-overview">
              <div className="overview-main">
                <h2>{form.currentRole} <span>→</span> {form.targetRole}</h2>
                <p>{roadmap.overview}</p>
                <div className="overview-meta">
                  <span className="badge badge-blue"><TrendingUp size={12} /> {roadmap.timeframe}</span>
                  {roadmap.certifications?.length > 0 && (
                    <span className="badge badge-purple"><Award size={12} /> {roadmap.certifications.length} Certifications</span>
                  )}
                  {roadmap.phases?.length > 0 && (
                    <span className="badge badge-teal"><Map size={12} /> {roadmap.phases.length} Phases</span>
                  )}
                </div>
              </div>
            </div>

            {/* Phases */}
            <div className="phases-section">
              <h3>Learning Phases</h3>
              <div className="phases-list">
                {roadmap.phases?.map((phase, i) => (
                  <div key={i} className={`phase-card ${expandedPhase === i ? 'expanded' : ''}`}>
                    <button className="phase-header" onClick={() => setExpandedPhase(expandedPhase === i ? -1 : i)}>
                      <div className="phase-num">{String(phase.phase).padStart(2, '0')}</div>
                      <div className="phase-title-wrap">
                        <div className="phase-title">{phase.title}</div>
                        <div className="phase-duration">{phase.duration}</div>
                      </div>
                      <ChevronRight size={16} className={`phase-chevron ${expandedPhase === i ? 'rotated' : ''}`} />
                    </button>

                    {expandedPhase === i && (
                      <div className="phase-body fade-in">
                        <div className="phase-cols">
                          <div className="phase-col">
                            <h5><Target size={13} /> Goals</h5>
                            <ul>{phase.goals?.map((g, j) => <li key={j}>{g}</li>)}</ul>
                          </div>
                          <div className="phase-col">
                            <h5><ChevronRight size={13} /> Actions</h5>
                            <ul>{phase.actions?.map((a, j) => <li key={j}>{a}</li>)}</ul>
                          </div>
                          <div className="phase-col">
                            <h5><BookOpen size={13} /> Resources</h5>
                            <ul>{phase.resources?.map((r, j) => <li key={j}>{r}</li>)}</ul>
                          </div>
                        </div>
                        {phase.milestones?.length > 0 && (
                          <div className="phase-milestones">
                            <h5>🏆 Milestones</h5>
                            <div className="milestones-row">
                              {phase.milestones.map((m, j) => (
                                <span key={j} className="milestone-badge">{m}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Skills + Salary side by side */}
            <div className="roadmap-bottom-grid">
              {/* Skills to Learn */}
              {roadmap.skillsToLearn?.length > 0 && (
                <div className="roadmap-card">
                  <h4><BookOpen size={16} /> Skills to Learn</h4>
                  <div className="skills-list">
                    {roadmap.skillsToLearn.map((s, i) => (
                      <div key={i} className="skill-item">
                        <div className="skill-item-top">
                          <span className="skill-name">{s.skill}</span>
                          <span className={`badge badge-${s.priority === 'high' ? 'rose' : s.priority === 'medium' ? 'amber' : 'teal'}`}>
                            {s.priority}
                          </span>
                        </div>
                        {s.resources?.length > 0 && (
                          <div className="skill-resources">{s.resources.join(' • ')}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Salary progression */}
              {roadmap.salaryProgression?.length > 0 && (
                <div className="roadmap-card">
                  <h4><DollarSign size={16} /> Salary Progression</h4>
                  <div className="salary-list">
                    {roadmap.salaryProgression.map((s, i) => (
                      <div key={i} className="salary-item">
                        <span className="salary-phase">{s.phase}</span>
                        <span className="salary-range">{s.range}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Certifications */}
              {roadmap.certifications?.length > 0 && (
                <div className="roadmap-card">
                  <h4><Award size={16} /> Recommended Certifications</h4>
                  <ul className="cert-list">
                    {roadmap.certifications.map((c, i) => (
                      <li key={i}><Award size={13} /> {c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Networking */}
              {roadmap.networkingTips?.length > 0 && (
                <div className="roadmap-card">
                  <h4><Users size={16} /> Networking Tips</h4>
                  <ul className="cert-list">
                    {roadmap.networkingTips.map((t, i) => (
                      <li key={i}><ChevronRight size={13} /> {t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
