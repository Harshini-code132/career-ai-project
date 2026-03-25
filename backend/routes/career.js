const express = require('express');
const router = express.Router();
const { generateCareerRoadmap, generateInterviewQuestions } = require('../utils/aiService');

// POST /api/career/roadmap - Generate career roadmap
router.post('/roadmap', async (req, res) => {
  try {
    const { currentRole, targetRole, skills, experience } = req.body;
    if (!currentRole || !targetRole) {
      return res.status(400).json({ error: 'Current role and target role are required' });
    }
    const roadmap = await generateCareerRoadmap(
      currentRole,
      targetRole,
      skills || 'Not specified',
      experience || 0
    );
    res.json({ success: true, roadmap });
  } catch (error) {
    console.error('Roadmap error:', error);
    res.status(500).json({ error: 'Failed to generate roadmap', message: error.message });
  }
});

// POST /api/career/interview-questions - Generate interview questions
router.post('/interview-questions', async (req, res) => {
  try {
    const { role, level, type } = req.body;
    if (!role) {
      return res.status(400).json({ error: 'Role is required' });
    }
    const data = await generateInterviewQuestions(
      role,
      level || 'mid-level',
      type || 'comprehensive'
    );
    res.json({ success: true, ...data });
  } catch (error) {
    console.error('Interview questions error:', error);
    res.status(500).json({ error: 'Failed to generate questions', message: error.message });
  }
});

// GET /api/career/industries - Get list of industries
router.get('/industries', (req, res) => {
  res.json({
    industries: [
      'Software Engineering', 'Data Science & AI/ML', 'Product Management',
      'UI/UX Design', 'DevOps & Cloud', 'Cybersecurity', 'Finance & Banking',
      'Marketing & Growth', 'Healthcare', 'Consulting', 'Entrepreneurship',
      'Human Resources', 'Legal', 'Education', 'Sales', 'Operations'
    ]
  });
});

// GET /api/career/roles - Get popular job roles
router.get('/roles', (req, res) => {
  res.json({
    roles: [
      { title: 'Software Engineer', industry: 'Tech', avgSalary: '₹8-25 LPA', demand: 'Very High' },
      { title: 'Data Scientist', industry: 'Tech', avgSalary: '₹10-30 LPA', demand: 'Very High' },
      { title: 'Product Manager', industry: 'Tech', avgSalary: '₹15-40 LPA', demand: 'High' },
      { title: 'UX Designer', industry: 'Design', avgSalary: '₹6-20 LPA', demand: 'High' },
      { title: 'DevOps Engineer', industry: 'Tech', avgSalary: '₹10-28 LPA', demand: 'Very High' },
      { title: 'Business Analyst', industry: 'Business', avgSalary: '₹6-18 LPA', demand: 'High' },
      { title: 'Full Stack Developer', industry: 'Tech', avgSalary: '₹7-22 LPA', demand: 'Very High' },
      { title: 'Cloud Architect', industry: 'Tech', avgSalary: '₹20-50 LPA', demand: 'High' }
    ]
  });
});

module.exports = router;
