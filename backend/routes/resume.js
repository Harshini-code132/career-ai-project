const express = require('express');
const router = express.Router();
const { analyzeResume, enhanceResumeSection } = require('../utils/aiService');
const { generateResumePDF } = require('../utils/pdfGenerator');

// POST /api/resume/analyze - Analyze resume text
router.post('/analyze', async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ error: 'Resume text must be at least 50 characters' });
    }
    const analysis = await analyzeResume(resumeText);
    res.json({ success: true, analysis });
  } catch (error) {
    console.error('Resume analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze resume', message: error.message });
  }
});

// POST /api/resume/enhance - Enhance a specific section
router.post('/enhance', async (req, res) => {
  try {
    const { section, content, targetRole } = req.body;
    if (!section || !content) {
      return res.status(400).json({ error: 'Section and content are required' });
    }
    const enhanced = await enhanceResumeSection(section, content, targetRole);
    res.json({ success: true, enhanced });
  } catch (error) {
    console.error('Resume enhance error:', error);
    res.status(500).json({ error: 'Failed to enhance section', message: error.message });
  }
});

// POST /api/resume/generate-pdf - Generate PDF from resume data
router.post('/generate-pdf', async (req, res) => {
  try {
    const { resumeData, template } = req.body;
    if (!resumeData) {
      return res.status(400).json({ error: 'Resume data is required' });
    }
    const pdfBytes = await generateResumePDF(resumeData, template || 'modern');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resumeData.personalInfo?.name || 'resume'}_resume.pdf"`);
    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF', message: error.message });
  }
});

// GET /api/resume/templates - Get available templates
router.get('/templates', (req, res) => {
  res.json({
    templates: [
      { id: 'modern', name: 'Modern', description: 'Clean, contemporary design with color accents', preview: '🎨' },
      { id: 'classic', name: 'Classic', description: 'Traditional professional layout', preview: '📄' },
      { id: 'minimal', name: 'Minimal', description: 'Simple, elegant, typography-focused', preview: '✨' },
      { id: 'tech', name: 'Tech Pro', description: 'Bold design for tech professionals', preview: '💻' }
    ]
  });
});

module.exports = router;
