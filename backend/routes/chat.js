const express = require('express');
const router = express.Router();
const { streamChatResponse, getChatResponse } = require('../utils/aiService');

// POST /api/chat/message - Stream a chat response
router.post('/message', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    // Validate messages format
    const validMessages = messages.filter(m => m.role && m.content);
    if (validMessages.length === 0) {
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    // Stream the response
    await streamChatResponse(validMessages, res);
  } catch (error) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to get AI response', message: error.message });
    }
  }
});

// POST /api/chat/quick - Get a quick non-streamed response
router.post('/quick', async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }
    const response = await getChatResponse(messages);
    res.json({ response });
  } catch (error) {
    console.error('Quick chat error:', error);
    res.status(500).json({ error: 'Failed to get AI response', message: error.message });
  }
});

// POST /api/chat/suggestions - Get suggested prompts based on context
router.post('/suggestions', async (req, res) => {
  try {
    const { context } = req.body;
    const suggestions = getSuggestions(context);
    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function getSuggestions(context) {
  const defaultSuggestions = [
    "What career paths suit someone with my background?",
    "Help me improve my resume summary",
    "What skills should I learn for a data science role?",
    "How do I prepare for a product manager interview?",
    "What's the salary range for a software engineer in India?",
    "How do I transition from engineering to management?",
    "Review my LinkedIn profile for improvements",
    "What are the top companies hiring freshers in 2025?"
  ];
  return defaultSuggestions;
}

module.exports = router;
