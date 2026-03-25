import React, { useState, useRef } from 'react';
import {
  FileText, Download, Sparkles, Plus, Trash2,
  ChevronDown, ChevronUp, Eye, EyeOff, CheckCircle,
  AlertCircle, TrendingUp, Star, Loader, Wand2, Layout
} from 'lucide-react';
import { toast } from 'react-toastify';
import { analyzeResume, enhanceSection, generatePDF } from '../utils/api';
import './ResumeBuilderPage.css';

const TEMPLATES = [
  { id: 'modern', name: 'Modern', desc: 'Blue accents, contemporary', emoji: '🎨' },
  { id: 'classic', name: 'Classic', desc: 'Traditional professional', emoji: '📄' },
  { id: 'minimal', name: 'Minimal', desc: 'Clean typography-led', emoji: '✨' },
  { id: 'tech', name: 'Tech Pro', desc: 'Bold for tech roles', emoji: '💻' }
];

const emptyExp = () => ({ company: '', role: '', startDate: '', endDate: '', bullets: [''] });
const emptyEdu = () => ({ institution: '', degree: '', field: '', startYear: '', endYear: '', gpa: '' });
const emptyProj = () => ({ name: '', description: '', techStack: '' });
const emptySkillCat = () => ({ category: '', items: '' });

export default function ResumeBuilderPage() {
  const [activeTab, setActiveTab] = useState('build');
  const [template, setTemplate] = useState('modern');
  const [generating, setGenerating] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [enhancing, setEnhancing] = useState(null);
  const [openSections, setOpenSections] = useState({ personal: true, summary: true, experience: true, education: true, skills: true, projects: false });

  const [resume, setResume] = useState({
    personalInfo: { name: '', title: '', email: '', phone: '', location: '', linkedin: '', website: '' },
    summary: '',
    experience: [emptyExp()],
    education: [emptyEdu()],
    skills: [emptySkillCat()],
    projects: [emptyProj()]
  });

  const toggleSection = (s) => setOpenSections(p => ({ ...p, [s]: !p[s] }));

  // ── Generic updaters ──────────────────────────────────────
  const setPersonal = (field, val) =>
    setResume(p => ({ ...p, personalInfo: { ...p.personalInfo, [field]: val } }));

  const setExp = (i, field, val) =>
    setResume(p => {
      const exp = [...p.experience];
      exp[i] = { ...exp[i], [field]: val };
      return { ...p, experience: exp };
    });

  const setBullet = (ei, bi, val) =>
    setResume(p => {
      const exp = [...p.experience];
      const bullets = [...exp[ei].bullets];
      bullets[bi] = val;
      exp[ei] = { ...exp[ei], bullets };
      return { ...p, experience: exp };
    });

  const addBullet = (ei) =>
    setResume(p => {
      const exp = [...p.experience];
      exp[ei] = { ...exp[ei], bullets: [...exp[ei].bullets, ''] };
      return { ...p, experience: exp };
    });

  const removeBullet = (ei, bi) =>
    setResume(p => {
      const exp = [...p.experience];
      exp[ei].bullets = exp[ei].bullets.filter((_, j) => j !== bi);
      return { ...p, experience: exp };
    });

  const setEdu = (i, field, val) =>
    setResume(p => {
      const education = [...p.education];
      education[i] = { ...education[i], [field]: val };
      return { ...p, education };
    });

  const setSkill = (i, field, val) =>
    setResume(p => {
      const skills = [...p.skills];
      skills[i] = { ...skills[i], [field]: val };
      return { ...p, skills };
    });

  const setProj = (i, field, val) =>
    setResume(p => {
      const projects = [...p.projects];
      projects[i] = { ...projects[i], [field]: val };
      return { ...p, projects };
    });

  // ── AI Enhance ────────────────────────────────────────────
  const handleEnhance = async (section, content, setter) => {
    if (!content.trim()) { toast.error('Add content first'); return; }
    setEnhancing(section);
    try {
      const { data } = await enhanceSection(section, content, resume.personalInfo.title);
      setter(data.enhanced);
      toast.success('Enhanced with AI!');
    } catch {
      toast.error('Enhancement failed. Check backend connection.');
    } finally { setEnhancing(null); }
  };

  // ── Analyze Resume ────────────────────────────────────────
  const handleAnalyze = async () => {
    const text = resumeToText(resume);
    if (text.trim().length < 100) { toast.error('Fill in more resume details first'); return; }
    setAnalyzing(true);
    setActiveTab('analysis');
    try {
      const { data } = await analyzeResume(text);
      setAnalysis(data.analysis);
      toast.success('Resume analyzed!');
    } catch {
      toast.error('Analysis failed. Check backend connection.');
    } finally { setAnalyzing(false); }
  };

  // ── Generate PDF ──────────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!resume.personalInfo.name) { toast.error('Add your name first'); return; }
    setGenerating(true);
    try {
      await generatePDF(resume, template);
      toast.success('PDF downloaded!');
    } catch {
      toast.error('PDF generation failed. Check backend connection.');
    } finally { setGenerating(false); }
  };

  // ── Convert resume to plain text for analysis ─────────────
  const resumeToText = (r) => {
    let t = `${r.personalInfo.name}\n${r.personalInfo.title}\n${r.personalInfo.email} | ${r.personalInfo.phone}\n\n`;
    if (r.summary) t += `SUMMARY\n${r.summary}\n\n`;
    if (r.experience.length) {
      t += 'EXPERIENCE\n';
      r.experience.forEach(e => {
        t += `${e.role} at ${e.company} (${e.startDate} - ${e.endDate})\n`;
        e.bullets.forEach(b => { if (b) t += `• ${b}\n`; });
        t += '\n';
      });
    }
    if (r.education.length) {
      t += 'EDUCATION\n';
      r.education.forEach(e => t += `${e.degree} in ${e.field} — ${e.institution} (${e.startYear}-${e.endYear})\n`);
      t += '\n';
    }
    if (r.skills.length) {
      t += 'SKILLS\n';
      r.skills.forEach(s => { if (s.category) t += `${s.category}: ${s.items}\n`; });
      t += '\n';
    }
    return t;
  };

  const ScoreRing = ({ score, size = 80 }) => {
    const r = (size / 2) - 8;
    const circ = 2 * Math.PI * r;
    const fill = (score / 100) * circ;
    const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#f43f5e';
    return (
      <div className="score-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-color)" strokeWidth="6" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
            strokeDasharray={`${fill} ${circ}`} strokeLinecap="round"
            style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dasharray 1s ease' }}
          />
        </svg>
        <div className="score-text">
          <span style={{ fontSize: size * 0.22, fontWeight: 700, color }}>{score}</span>
          <span style={{ fontSize: size * 0.13, color: 'var(--text-muted)' }}>/100</span>
        </div>
      </div>
    );
  };

  return (
    <div className="resume-page">
      {/* Page Header */}
      <div className="resume-header">
        <div className="container">
          <div className="resume-header-inner">
            <div>
              <h1>Resume Builder</h1>
              <p>Build an ATS-optimized resume with AI feedback</p>
            </div>
            <div className="resume-header-actions">
              <button className="btn btn-secondary" onClick={handleAnalyze} disabled={analyzing}>
                {analyzing ? <Loader size={15} className="spin" /> : <Sparkles size={15} />}
                {analyzing ? 'Analyzing...' : 'AI Analysis'}
              </button>
              <button className="btn btn-primary" onClick={handleDownloadPDF} disabled={generating}>
                {generating ? <Loader size={15} className="spin" /> : <Download size={15} />}
                {generating ? 'Generating...' : 'Download PDF'}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="resume-tabs">
            {['build', 'templates', 'analysis'].map(tab => (
              <button key={tab} className={`resume-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}>
                {tab === 'build' && <FileText size={14} />}
                {tab === 'templates' && <Layout size={14} />}
                {tab === 'analysis' && <TrendingUp size={14} />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'analysis' && analysis && (
                  <span className="tab-badge">{analysis.overallScore}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container resume-container">
        {/* BUILD TAB */}
        {activeTab === 'build' && (
          <div className="resume-form">

            {/* Personal Info */}
            <Section title="Personal Information" icon="👤" open={openSections.personal} onToggle={() => toggleSection('personal')}>
              <div className="grid-2">
                <Input label="Full Name *" value={resume.personalInfo.name} onChange={v => setPersonal('name', v)} placeholder="Your Full Name" />
                <Input label="Job Title / Headline" value={resume.personalInfo.title} onChange={v => setPersonal('title', v)} placeholder="Full Stack Developer" />
                <Input label="Email" value={resume.personalInfo.email} onChange={v => setPersonal('email', v)} placeholder="priya@email.com" type="email" />
                <Input label="Phone" value={resume.personalInfo.phone} onChange={v => setPersonal('phone', v)} placeholder="+91 9876543210" />
                <Input label="Location" value={resume.personalInfo.location} onChange={v => setPersonal('location', v)} placeholder="Hyderabad, India" />
                <Input label="LinkedIn" value={resume.personalInfo.linkedin} onChange={v => setPersonal('linkedin', v)} placeholder="linkedin.com/in/priyasharma" />
              </div>
            </Section>

            {/* Summary */}
            <Section title="Professional Summary" icon="📝" open={openSections.summary} onToggle={() => toggleSection('summary')}>
              <div className="input-group">
                <label>Summary</label>
                <textarea
                  className="textarea"
                  rows={4}
                  value={resume.summary}
                  onChange={e => setResume(p => ({ ...p, summary: e.target.value }))}
                  placeholder="Results-driven software engineer with 3+ years of experience in building scalable web applications..."
                />
              </div>
              <button className="btn btn-secondary btn-sm"
                onClick={() => handleEnhance('summary', resume.summary, v => setResume(p => ({ ...p, summary: v })))}
                disabled={enhancing === 'summary'}>
                {enhancing === 'summary' ? <Loader size={13} className="spin" /> : <Wand2 size={13} />}
                Enhance with AI
              </button>
            </Section>

            {/* Experience */}
            <Section title="Work Experience" icon="💼" open={openSections.experience} onToggle={() => toggleSection('experience')}>
              {resume.experience.map((exp, ei) => (
                <div key={ei} className="list-item">
                  <div className="list-item-header">
                    <span className="list-item-num">Experience {ei + 1}</span>
                    {resume.experience.length > 1 && (
                      <button className="btn-remove" onClick={() => setResume(p => ({ ...p, experience: p.experience.filter((_, j) => j !== ei) }))}>
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <div className="grid-2">
                    <Input label="Company" value={exp.company} onChange={v => setExp(ei, 'company', v)} placeholder="Google" />
                    <Input label="Role / Position" value={exp.role} onChange={v => setExp(ei, 'role', v)} placeholder="Software Engineer" />
                    <Input label="Start Date" value={exp.startDate} onChange={v => setExp(ei, 'startDate', v)} placeholder="Jan 2022" />
                    <Input label="End Date" value={exp.endDate} onChange={v => setExp(ei, 'endDate', v)} placeholder="Present" />
                  </div>
                  <div className="input-group">
                    <label>Key Responsibilities / Achievements</label>
                    {exp.bullets.map((b, bi) => (
                      <div key={bi} className="bullet-row">
                        <span className="bullet-dot">•</span>
                        <input className="input" value={b} onChange={e => setBullet(ei, bi, e.target.value)}
                          placeholder="Led development of microservices architecture, reducing latency by 40%" />
                        {exp.bullets.length > 1 && (
                          <button className="btn-remove" onClick={() => removeBullet(ei, bi)}><Trash2 size={12} /></button>
                        )}
                      </div>
                    ))}
                    <button className="btn btn-ghost btn-sm" onClick={() => addBullet(ei)}>
                      <Plus size={13} /> Add bullet
                    </button>
                  </div>
                  <button className="btn btn-secondary btn-sm"
                    onClick={() => handleEnhance('experience', exp.bullets.join('\n'), v => {
                      const lines = v.split('\n').filter(Boolean);
                      setExp(ei, 'bullets', lines);
                    })}
                    disabled={enhancing === `exp-${ei}`}>
                    {enhancing === `exp-${ei}` ? <Loader size={13} className="spin" /> : <Wand2 size={13} />}
                    Enhance bullets with AI
                  </button>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setResume(p => ({ ...p, experience: [...p.experience, emptyExp()] }))}>
                <Plus size={14} /> Add Experience
              </button>
            </Section>

            {/* Education */}
            <Section title="Education" icon="🎓" open={openSections.education} onToggle={() => toggleSection('education')}>
              {resume.education.map((edu, i) => (
                <div key={i} className="list-item">
                  <div className="list-item-header">
                    <span className="list-item-num">Education {i + 1}</span>
                    {resume.education.length > 1 && (
                      <button className="btn-remove" onClick={() => setResume(p => ({ ...p, education: p.education.filter((_, j) => j !== i) }))}><Trash2 size={13} /></button>
                    )}
                  </div>
                  <div className="grid-2">
                    <Input label="Institution" value={edu.institution} onChange={v => setEdu(i, 'institution', v)} placeholder="JNTU Hyderabad" />
                    <Input label="Degree" value={edu.degree} onChange={v => setEdu(i, 'degree', v)} placeholder="B.Tech" />
                    <Input label="Field of Study" value={edu.field} onChange={v => setEdu(i, 'field', v)} placeholder="Computer Science" />
                    <Input label="GPA / Percentage" value={edu.gpa} onChange={v => setEdu(i, 'gpa', v)} placeholder="8.5 / 10" />
                    <Input label="Start Year" value={edu.startYear} onChange={v => setEdu(i, 'startYear', v)} placeholder="2020" />
                    <Input label="End Year" value={edu.endYear} onChange={v => setEdu(i, 'endYear', v)} placeholder="2024" />
                  </div>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setResume(p => ({ ...p, education: [...p.education, emptyEdu()] }))}>
                <Plus size={14} /> Add Education
              </button>
            </Section>

            {/* Skills */}
            <Section title="Skills" icon="⚡" open={openSections.skills} onToggle={() => toggleSection('skills')}>
              {resume.skills.map((s, i) => (
                <div key={i} className="skill-row">
                  <input className="input" style={{ width: '180px', flexShrink: 0 }} value={s.category}
                    onChange={e => setSkill(i, 'category', e.target.value)} placeholder="Programming Languages" />
                  <input className="input" value={s.items}
                    onChange={e => setSkill(i, 'items', e.target.value)} placeholder="Python, JavaScript, Java, C++" />
                  {resume.skills.length > 1 && (
                    <button className="btn-remove" onClick={() => setResume(p => ({ ...p, skills: p.skills.filter((_, j) => j !== i) }))}><Trash2 size={13} /></button>
                  )}
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setResume(p => ({ ...p, skills: [...p.skills, emptySkillCat()] }))}>
                <Plus size={14} /> Add Skill Category
              </button>
            </Section>

            {/* Projects */}
            <Section title="Projects" icon="🚀" open={openSections.projects} onToggle={() => toggleSection('projects')}>
              {resume.projects.map((proj, i) => (
                <div key={i} className="list-item">
                  <div className="list-item-header">
                    <span className="list-item-num">Project {i + 1}</span>
                    {resume.projects.length > 1 && (
                      <button className="btn-remove" onClick={() => setResume(p => ({ ...p, projects: p.projects.filter((_, j) => j !== i) }))}><Trash2 size={13} /></button>
                    )}
                  </div>
                  <div className="grid-2">
                    <Input label="Project Name" value={proj.name} onChange={v => setProj(i, 'name', v)} placeholder="E-commerce Platform" />
                    <Input label="Tech Stack" value={proj.techStack} onChange={v => setProj(i, 'techStack', v)} placeholder="React, Node.js, MongoDB" />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <textarea className="textarea" rows={3} value={proj.description}
                      onChange={e => setProj(i, 'description', e.target.value)}
                      placeholder="Built a full-stack e-commerce platform with payment integration, serving 500+ users..." />
                  </div>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={() => setResume(p => ({ ...p, projects: [...p.projects, emptyProj()] }))}>
                <Plus size={14} /> Add Project
              </button>
            </Section>

          </div>
        )}

        {/* TEMPLATES TAB */}
        {activeTab === 'templates' && (
          <div className="templates-grid">
            {TEMPLATES.map(t => (
              <div key={t.id} className={`template-card ${template === t.id ? 'selected' : ''}`}
                onClick={() => setTemplate(t.id)}>
                <div className="template-preview">
                  <span className="template-emoji">{t.emoji}</span>
                  <TemplateMiniPreview templateId={t.id} />
                </div>
                <div className="template-info">
                  <div className="template-name">
                    {t.name}
                    {template === t.id && <span className="selected-badge"><CheckCircle size={14} /></span>}
                  </div>
                  <div className="template-desc">{t.desc}</div>
                </div>
              </div>
            ))}
            <div className="template-note">
              <Sparkles size={15} />
              <span>Select a template above then click <strong>Download PDF</strong> to get your resume.</span>
            </div>
          </div>
        )}

        {/* ANALYSIS TAB */}
        {activeTab === 'analysis' && (
          <div className="analysis-panel">
            {analyzing && (
              <div className="analysis-loading">
                <Loader size={32} className="spin" style={{ color: 'var(--accent-primary)' }} />
                <p>AI is analyzing your resume...</p>
                <span>This usually takes 10–15 seconds</span>
              </div>
            )}
            {!analyzing && !analysis && (
              <div className="analysis-empty">
                <TrendingUp size={48} />
                <h3>Get AI-Powered Resume Analysis</h3>
                <p>Fill in your resume details and click "AI Analysis" to receive a detailed score, feedback, and improvement suggestions.</p>
                <button className="btn btn-primary" onClick={handleAnalyze}>
                  <Sparkles size={16} /> Analyze My Resume
                </button>
              </div>
            )}
            {!analyzing && analysis && (
              <div className="analysis-results fade-in">
                {/* Score row */}
                <div className="score-row">
                  <div className="score-card">
                    <ScoreRing score={analysis.overallScore} size={100} />
                    <div>
                      <h3>Overall Score</h3>
                      <p>{analysis.summary}</p>
                    </div>
                  </div>
                  <div className="score-card">
                    <ScoreRing score={analysis.atsScore} size={100} />
                    <div>
                      <h3>ATS Score</h3>
                      <p>How well your resume passes automated tracking systems.</p>
                    </div>
                  </div>
                </div>

                {/* Sections scores */}
                {analysis.sections && (
                  <div className="analysis-card">
                    <h4>Section Scores</h4>
                    {Object.entries(analysis.sections).map(([key, val]) => (
                      <div key={key} className="section-score-row">
                        <span className="section-score-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${val.score * 10}%` }} />
                        </div>
                        <span className="section-score-val">{val.score}/10</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Strengths */}
                <div className="analysis-card">
                  <h4><CheckCircle size={16} /> Strengths</h4>
                  <ul className="analysis-list">
                    {analysis.strengths?.map((s, i) => (
                      <li key={i}><CheckCircle size={13} className="icon-green" /> {s}</li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="analysis-card">
                  <h4><AlertCircle size={16} /> Areas to Improve</h4>
                  {analysis.improvements?.map((imp, i) => (
                    <div key={i} className="improvement-item">
                      <div className="improvement-section">{imp.section}</div>
                      <div className="improvement-issue"><AlertCircle size={12} /> {imp.issue}</div>
                      <div className="improvement-suggestion">💡 {imp.suggestion}</div>
                    </div>
                  ))}
                </div>

                {/* Keywords */}
                <div className="keywords-row">
                  <div className="analysis-card">
                    <h4>✅ Keywords Found</h4>
                    <div className="keyword-list">
                      {analysis.keywords?.present?.map((k, i) => (
                        <span key={i} className="badge badge-green">{k}</span>
                      ))}
                    </div>
                  </div>
                  <div className="analysis-card">
                    <h4>❌ Missing Keywords</h4>
                    <div className="keyword-list">
                      {analysis.keywords?.missing?.map((k, i) => (
                        <span key={i} className="badge badge-rose">{k}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Job matches + next steps */}
                <div className="keywords-row">
                  <div className="analysis-card">
                    <h4><Star size={15} /> Matching Job Roles</h4>
                    {analysis.jobMatches?.map((j, i) => (
                      <div key={i} className="match-item"><span>{i + 1}.</span> {j}</div>
                    ))}
                  </div>
                  <div className="analysis-card">
                    <h4>🎯 Next Steps</h4>
                    <ul className="analysis-list">
                      {analysis.nextSteps?.map((s, i) => (
                        <li key={i}><span className="step-num-sm">{i + 1}</span> {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button className="btn btn-primary" onClick={handleDownloadPDF} disabled={generating} style={{ marginTop: 8 }}>
                  {generating ? <Loader size={15} className="spin" /> : <Download size={15} />}
                  Download Improved Resume PDF
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Small helper components ───────────────────────────────────
function Section({ title, icon, open, onToggle, children }) {
  return (
    <div className="form-section">
      <button className="form-section-header" onClick={onToggle}>
        <span className="form-section-title"><span>{icon}</span>{title}</span>
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {open && <div className="form-section-body">{children}</div>}
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div className="input-group">
      <label>{label}</label>
      <input className="input" type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function TemplateMiniPreview({ templateId }) {
  const colors = {
    modern: '#3b82f6', classic: '#374151', minimal: '#6b7280', tech: '#14b8a6'
  };
  const c = colors[templateId] || '#3b82f6';
  return (
    <div className="template-mini" style={{ '--tc': c }}>
      <div className="tm-header" />
      <div className="tm-line tm-line-lg" />
      <div className="tm-line" />
      <div className="tm-line tm-line-sm" />
      <div className="tm-divider" />
      <div className="tm-line" />
      <div className="tm-line tm-line-sm" />
      <div className="tm-line tm-line-sm" />
    </div>
  );
}
