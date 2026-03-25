const Groq = require('groq-sdk');

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Best free model on Groq — fast and very capable
const MODEL = 'llama-3.3-70b-versatile';

const CAREER_SYSTEM_PROMPT = `You are CareerAI, an expert career counselor and professional development advisor with 20+ years of experience across all industries. You help users:

1. **Career Guidance**: Provide personalized career path recommendations based on skills, interests, and goals
2. **Resume Feedback**: Analyze resumes and give actionable, specific improvement suggestions
3. **Job Role Matching**: Match users to suitable roles based on their background
4. **Interview Preparation**: Provide realistic interview questions and model answers
5. **Skill Gap Analysis**: Identify skills needed for target roles and learning paths
6. **Industry Insights**: Share current market trends, salary expectations, and growth opportunities

Guidelines:
- Be warm, encouraging, and professional
- Give specific, actionable advice (not vague platitudes)
- Use bullet points and structured responses for clarity
- Ask clarifying questions when needed to give better advice
- Reference real job titles, companies, and industry standards
- For resume feedback, be honest but constructive
- When suggesting career paths, mention realistic timelines
- Always end with a follow-up question or next step

You are knowledgeable about: Software Engineering, Data Science, MBA roles, Healthcare, Finance, Marketing, Design, Law, Education, Entrepreneurship, and more.`;

/**
 * Stream a chat response from Groq
 */
async function streamChatResponse(messages, res) {
  try {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const stream = await client.chat.completions.create({
      model: MODEL,
      max_tokens: 2048,
      messages: [
        { role: 'system', content: CAREER_SYSTEM_PROMPT },
        ...messages
      ],
      stream: true
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error('Stream error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
}

/**
 * Get a complete (non-streamed) response
 */
async function getChatResponse(messages) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [
      { role: 'system', content: CAREER_SYSTEM_PROMPT },
      ...messages
    ]
  });
  return response.choices[0].message.content;
}

/**
 * Analyze a resume and return structured feedback
 */
async function analyzeResume(resumeText) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 3000,
    messages: [{
      role: 'user',
      content: `Analyze this resume and provide detailed, structured feedback. Return a JSON object with this exact structure:
{
  "overallScore": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "improvements": [
    { "section": "<section name>", "issue": "<specific issue>", "suggestion": "<specific fix>" }
  ],
  "keywords": {
    "present": ["<keyword1>", "<keyword2>"],
    "missing": ["<keyword1>", "<keyword2>"]
  },
  "atsScore": <number 0-100>,
  "sections": {
    "contact": { "score": <0-10>, "feedback": "<feedback>" },
    "summary": { "score": <0-10>, "feedback": "<feedback>" },
    "experience": { "score": <0-10>, "feedback": "<feedback>" },
    "education": { "score": <0-10>, "feedback": "<feedback>" },
    "skills": { "score": <0-10>, "feedback": "<feedback>" }
  },
  "jobMatches": ["<job title 1>", "<job title 2>", "<job title 3>"],
  "nextSteps": ["<action 1>", "<action 2>", "<action 3>"]
}

RESUME TEXT:
${resumeText}

Return ONLY valid JSON, no markdown or extra text.`
    }]
  });

  const text = response.choices[0].message.content;
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('Failed to parse resume analysis');
  }
}

/**
 * Enhance a resume section with AI
 */
async function enhanceResumeSection(section, content, targetRole) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 1500,
    messages: [{
      role: 'user',
      content: `Enhance this resume ${section} for a ${targetRole || 'professional'} role. 
Make it more impactful, ATS-friendly, and results-oriented. Use strong action verbs and quantify achievements where possible.

Original ${section}:
${content}

Return ONLY the enhanced text, no explanation.`
    }]
  });
  return response.choices[0].message.content.trim();
}

/**
 * Generate career roadmap
 */
async function generateCareerRoadmap(currentRole, targetRole, skills, experience) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 2500,
    messages: [{
      role: 'user',
      content: `Create a detailed career roadmap. Return JSON:
{
  "overview": "<2-3 sentence summary>",
  "timeframe": "<realistic timeframe>",
  "phases": [
    {
      "phase": <number>,
      "title": "<phase title>",
      "duration": "<duration>",
      "goals": ["<goal1>", "<goal2>"],
      "actions": ["<action1>", "<action2>"],
      "resources": ["<resource1>", "<resource2>"],
      "milestones": ["<milestone1>"]
    }
  ],
  "skillsToLearn": [
    { "skill": "<skill name>", "priority": "high|medium|low", "resources": ["<resource>"] }
  ],
  "salaryProgression": [
    { "phase": "<phase title>", "range": "<salary range>" }
  ],
  "certifications": ["<cert1>", "<cert2>"],
  "networkingTips": ["<tip1>", "<tip2>"]
}

Current Role: ${currentRole}
Target Role: ${targetRole}
Current Skills: ${skills}
Experience: ${experience} years

Return ONLY valid JSON.`
    }]
  });

  const text = response.choices[0].message.content;
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('Failed to parse career roadmap');
  }
}

/**
 * Generate interview questions
 */
async function generateInterviewQuestions(role, level, type) {
  const response = await client.chat.completions.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [{
      role: 'user',
      content: `Generate 10 realistic interview questions for a ${level} ${role} position (${type} interview). Return JSON:
{
  "questions": [
    {
      "id": <number>,
      "question": "<question>",
      "type": "behavioral|technical|situational|general",
      "difficulty": "easy|medium|hard",
      "sampleAnswer": "<detailed sample answer with STAR method if applicable>",
      "tips": "<what interviewers look for>"
    }
  ]
}
Return ONLY valid JSON.`
    }]
  });

  const text = response.choices[0].message.content;
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('Failed to parse interview questions');
  }
}

module.exports = {
  streamChatResponse,
  getChatResponse,
  analyzeResume,
  enhanceResumeSection,
  generateCareerRoadmap,
  generateInterviewQuestions
};
