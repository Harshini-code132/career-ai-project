import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
});

// ─── Chat ────────────────────────────────────────────────────
export async function streamChat(messages, onChunk, onDone, onError) {
  try {
    const response = await fetch(`${API_BASE}/chat/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.text) onChunk(data.text);
            if (data.done) onDone();
            if (data.error) onError(new Error(data.error));
          } catch {}
        }
      }
    }
  } catch (err) {
    onError(err);
  }
}

export const getChatSuggestions = () => api.get('/chat/suggestions');

// ─── Resume ──────────────────────────────────────────────────
export const analyzeResume = (resumeText) =>
  api.post('/resume/analyze', { resumeText });

export const enhanceSection = (section, content, targetRole) =>
  api.post('/resume/enhance', { section, content, targetRole });

export const getTemplates = () => api.get('/resume/templates');

export async function generatePDF(resumeData, template) {
  const response = await fetch(`${API_BASE}/resume/generate-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resumeData, template })
  });
  if (!response.ok) throw new Error('PDF generation failed');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${resumeData.personalInfo?.name || 'resume'}_resume.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Career ──────────────────────────────────────────────────
export const generateRoadmap = (data) => api.post('/career/roadmap', data);
export const generateInterviewQs = (data) => api.post('/career/interview-questions', data);
export const getIndustries = () => api.get('/career/industries');
export const getRoles = () => api.get('/career/roles');
export const healthCheck = () => api.get('/health');
