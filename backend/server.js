import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import pdf from 'pdf-parse';
import Anthropic from '@anthropic-ai/sdk';
import User from './models/User.js';
import Resume from './models/Resume.js';
import auth from './middleware/auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error('WARNING: MONGODB_URI is not set in environment variables.');
} else {
  mongoose.connect(mongoUri)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('MongoDB connection error:', err));
}

// Multer in-memory configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed.'));
    }
  }
});

// Resume Schema definition for prompt
const RESUME_SCHEMA_STR = `{
  "name": "string",
  "title": "string",
  "contact": {
    "phone": "",
    "email": "",
    "linkedin": "",
    "github": ""
  },
  "skills": ["string"],
  "experience": [
    {
      "role": "",
      "company": "",
      "dates": "",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "",
      "institution": "",
      "dates": "",
      "percentage": ""
    }
  ],
  "certifications": ["string"],
  "achievements": ["string"]
}`;

// Normalizes AI response to strictly follow the required schema structure
function normalizeResume(data) {
  if (!data || typeof data !== 'object') {
    data = {};
  }
  return {
    name: typeof data.name === 'string' ? data.name : '',
    title: typeof data.title === 'string' ? data.title : '',
    contact: {
      phone: (data.contact && typeof data.contact.phone === 'string') ? data.contact.phone : '',
      email: (data.contact && typeof data.contact.email === 'string') ? data.contact.email : '',
      linkedin: (data.contact && typeof data.contact.linkedin === 'string') ? data.contact.linkedin : '',
      github: (data.contact && typeof data.contact.github === 'string') ? data.contact.github : ''
    },
    skills: Array.isArray(data.skills) ? data.skills.filter(s => typeof s === 'string') : [],
    experience: Array.isArray(data.experience) ? data.experience.map(exp => ({
      role: typeof exp.role === 'string' ? exp.role : '',
      company: typeof exp.company === 'string' ? exp.company : '',
      dates: typeof exp.dates === 'string' ? exp.dates : '',
      bullets: Array.isArray(exp.bullets) ? exp.bullets.filter(b => typeof b === 'string') : []
    })) : [],
    education: Array.isArray(data.education) ? data.education.map(edu => ({
      degree: typeof edu.degree === 'string' ? edu.degree : '',
      institution: typeof edu.institution === 'string' ? edu.institution : '',
      dates: typeof edu.dates === 'string' ? edu.dates : '',
      percentage: typeof edu.percentage === 'string' ? edu.percentage : ''
    })) : [],
    certifications: Array.isArray(data.certifications) ? data.certifications.filter(c => typeof c === 'string') : [],
    achievements: Array.isArray(data.achievements) ? data.achievements.filter(a => typeof a === 'string') : []
  };
}

// Clean markdown tags if returned by Claude
function cleanAndParseJSON(text) {
  let cleaned = text.trim();
  
  // Remove markdown code blocks
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
    cleaned = cleaned.replace(/\s*```$/, '');
    cleaned = cleaned.trim();
  }
  
  // Handle case where response is wrapped in extra text
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  
  return JSON.parse(cleaned);
}

// GitHub OAuth Redirect Endpoint
app.get('/api/auth/github', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const frontendUrl = process.env.BASE_URL || 'http://localhost:5173';

  if (!clientId || clientId.startsWith('PLACEHOLDER')) {
    console.log('GitHub Client ID is not configured. Logging in with developer mode (username: dev_user)...');
     
    
    const jwtToken = jwt.sign(
      { id: 'dev_user_id', username: 'dev_user' },
      process.env.JWT_SECRET || 'fallbacksecret',
      { expiresIn: '7d' }
    );

    return res.redirect(`${frontendUrl}/auth-callback?token=${jwtToken}&username=dev_user`);
  }

  res.redirect(`https://github.com/login/oauth/authorize?client_id=${clientId}&scope=user`);
});


app.get('/api/auth/github/callback', async (req, res) => {
  const { code } = req.query;
  const frontendUrl = process.env.BASE_URL || 'http://localhost:5173';

  if (!code) {
    return res.redirect(`${frontendUrl}?error=auth_failed_no_code`);
  }

  try {
    
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code
      })
    });

    const tokenData = await tokenResponse.json();
    if (tokenData.error) {
      console.error('OAuth token exchange error:', tokenData);
      return res.redirect(`${frontendUrl}?error=token_exchange_failed`);
    }

    const accessToken = tokenData.access_token;

    
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'User-Agent': 'Resumify-App'
      }
    });

    const userData = await userResponse.json();
    if (!userData.login) {
      console.error('Failed to retrieve GitHub profile info:', userData);
      return res.redirect(`${frontendUrl}?error=profile_fetch_failed`);
    }

    const githubId = userData.id.toString();
    const username = userData.login;
    const email = userData.email || '';
    const avatarUrl = userData.avatar_url || '';

    
    let user = await User.findOne({ githubId });
    if (!user) {
      user = new User({ githubId, username, email, avatarUrl });
    } else {
      user.username = username;
      user.email = email;
      user.avatarUrl = avatarUrl;
    }
    await user.save();

    const jwtToken = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || 'fallbacksecret',
      { expiresIn: '7d' }
    );

    // Redirect to frontend dashboard passing parameters
    res.redirect(`${frontendUrl}/auth-callback?token=${jwtToken}&username=${username}`);
  } catch (err) {
    console.error('Auth callback error:', err);
    res.redirect(`${frontendUrl}?error=server_error`);
  }
});

// Local regex-based resume parser fallback when no Claude API key is set.
// Extracts content strictly from the uploaded PDF text.
function parseResumeTextLocally(text) {
  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  const resume = {
    name: '',
    title: '',
    contact: { phone: '', email: '', linkedin: '', github: '' },
    skills: [],
    experience: [],
    education: [],
    certifications: [],
    achievements: []
  };

  if (lines.length === 0) return resume;

  resume.name = lines[0] || '';
  if (lines[1] && !lines[1].includes('@') && !lines[1].includes('/') && lines[1].length < 60) {
    resume.title = lines[1];
  }

  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phoneRegex = /(\+?\d{1,4}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}/g;
  const githubRegex = /(?:github\.com\/|github:\s*)([a-zA-Z0-9_-]+)/i;
  const linkedinRegex = /(?:linkedin\.com\/in\/|linkedin:\s*)([a-zA-Z0-9_-]+)/i;

  const emailMatch = text.match(emailRegex);
  if (emailMatch) resume.contact.email = emailMatch[0];

  const phoneMatch = text.match(phoneRegex);
  if (phoneMatch) resume.contact.phone = phoneMatch[0];

  const githubMatch = text.match(githubRegex);
  if (githubMatch) resume.contact.github = githubMatch[1];

  const linkedinMatch = text.match(linkedinRegex);
  if (linkedinMatch) resume.contact.linkedin = linkedinMatch[1];

  let currentSection = '';
  let tempExperience = null;

  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    const upperLine = line.toUpperCase();

    if (['SKILLS', 'TECHNICAL SKILLS', 'TECHNOLOGIES', 'SKILLS & TECHNOLOGIES'].some(h => upperLine.startsWith(h))) {
      currentSection = 'skills';
      continue;
    }
    if (['EXPERIENCE', 'WORK EXPERIENCE', 'PROFESSIONAL EXPERIENCE', 'EMPLOYMENT HISTORY'].some(h => upperLine.startsWith(h))) {
      currentSection = 'experience';
      continue;
    }
    if (['EDUCATION', 'ACADEMIC PROFILE', 'ACADEMICS'].some(h => upperLine.startsWith(h))) {
      currentSection = 'education';
      continue;
    }
    if (['CERTIFICATIONS', 'LICENSES', 'CERTIFICATES'].some(h => upperLine.startsWith(h))) {
      currentSection = 'certifications';
      continue;
    }
    if (['ACHIEVEMENTS', 'HONORS', 'AWARDS'].some(h => upperLine.startsWith(h))) {
      currentSection = 'achievements';
      continue;
    }

    if (currentSection === 'skills') {
      const parts = line.split(/[,;|•]/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 30);
      resume.skills.push(...parts);
    } 
    else if (currentSection === 'experience') {
      const isBullet = line.startsWith('•') || line.startsWith('-') || line.startsWith('*') || line.startsWith('▪') || line.startsWith('o ');
      if (isBullet) {
        const bulletText = line.replace(/^[•\-*▪o]\s*/, '').trim();
        if (tempExperience) {
          tempExperience.bullets.push(bulletText);
        }
      } else {
        const dateMatch = line.match(/(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+)?\d{4}\s*[-–—]\s*(?:Present|(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+)?\d{4})/i);
        const dates = dateMatch ? dateMatch[0] : '';
        
        if (tempExperience) {
          resume.experience.push(tempExperience);
        }
        
        tempExperience = {
          role: line.replace(dates, '').replace(/[,|@]/g, '').trim(),
          company: '',
          dates: dates,
          bullets: []
        };
        
        if (line.includes(' at ')) {
          const parts = line.split(' at ');
          tempExperience.role = parts[0].trim();
          tempExperience.company = parts[1].replace(dates, '').trim();
        } else if (line.includes('|')) {
          const parts = line.split('|');
          tempExperience.role = parts[0].trim();
          tempExperience.company = parts[1].replace(dates, '').trim();
        }
      }
    } 
    else if (currentSection === 'education') {
      const dateMatch = line.match(/\d{4}\s*[-–—]\s*\d{4}/);
      const dates = dateMatch ? dateMatch[0] : '';
      
      const percentageMatch = line.match(/(?:\d{1,2}(?:\.\d{1,2})?\s*%\s*)|(GPA:\s*\d\.\d)|(?:\d\.\d\s*\/\s*\d)/i);
      const percentage = percentageMatch ? percentageMatch[0] : '';

      const cleanLine = line.replace(dates, '').replace(percentage, '').trim();
      
      resume.education.push({
        degree: cleanLine.split(/[,-|]/)[0]?.trim() || 'Degree',
        institution: cleanLine.split(/[,-|]/)[1]?.trim() || 'Institution',
        dates,
        percentage
      });
    } 
    else if (currentSection === 'certifications') {
      resume.certifications.push(line.replace(/^[•\-*▪]\s*/, '').trim());
    } 
    else if (currentSection === 'achievements') {
      resume.achievements.push(line.replace(/^[•\-*▪]\s*/, '').trim());
    }
  }

  if (tempExperience) {
    resume.experience.push(tempExperience);
  }

  resume.skills = [...new Set(resume.skills)].slice(0, 25);
  return resume;
}

// PDF Parsing & AI Text Processing Endpoint (DO NOT SAVE TO DB)
app.post('/api/resume/upload', upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No resume PDF file uploaded.' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;

  try {
    // 1. Extract raw text from PDF using pdf-parse
    const pdfData = await pdf(req.file.buffer);
    const extractedText = pdfData.text ? pdfData.text.trim() : '';

    if (!extractedText) {
      return res.status(422).json({ error: 'Failed to extract text from the PDF file. Ensure the PDF is not an image and contains readable text.' });
    }

    // 2. Check if API key is configured
    if (!apiKey || apiKey.startsWith('PLACEHOLDER') || apiKey.startsWith('YOUR_CLAUDE_')) {
      console.log('⚠️ Anthropic API key not configured. Using local parser...');
      const structuredResume = normalizeResume(parseResumeTextLocally(extractedText));
      return res.json(structuredResume);
    }

    // 3. Try Claude API, fall back to local parser on any error
    try {
      const anthropic = new Anthropic({ apiKey });

      const prompt = `Extract and structure the following resume text into the requested JSON schema.

STRICT RULES:
1. Do NOT generate any fake, sample, or placeholder resume data.
2. The output MUST always be based ONLY on the provided text.
3. NEVER create data that is not present in the resume.
4. DO NOT hallucinate missing sections.
5. Missing fields should be empty, not invented.
6. Return ONLY valid JSON matching this schema exactly.

Resume Schema:
${RESUME_SCHEMA_STR}

Extracted Resume Text:
${extractedText}`;

      const response = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4000,
        system: "Return ONLY valid JSON. No explanation. No markdown. No extra text. Follow the schema exactly.",
        messages: [{ role: 'user', content: prompt }]
      });

      const responseText = response.content[0].text;
      const parsedJSON = cleanAndParseJSON(responseText);
      const structuredResume = normalizeResume(parsedJSON);
      
      console.log('✅ Successfully parsed with Claude API');
      return res.json(structuredResume);

    } catch (claudeError) {
      // Claude API failed - fall back to local parser
      console.warn('⚠️ Claude API failed, falling back to local parser:', claudeError.message);
      const structuredResume = normalizeResume(parseResumeTextLocally(extractedText));
      return res.json(structuredResume);
    }

  } catch (err) {
    console.error('❌ Resume processing error:', err);
    res.status(500).json({ error: 'Failed to process resume: ' + err.message });
  }
});

// PUT /api/resume/:username -> Save edited resume (Authorized)
app.put('/api/resume/:username', auth, async (req, res) => {
  const { username } = req.params;
  if (req.user.username !== username) {
    return res.status(403).json({ error: 'Forbidden: You cannot modify another user\'s resume.' });
  }

  try {
    const resumeData = normalizeResume(req.body);
    
    let resume = await Resume.findOne({ username });
    if (!resume) {
      resume = new Resume({ username, ...resumeData });
    } else {
      // Update fields
      resume.name = resumeData.name;
      resume.title = resumeData.title;
      resume.contact = resumeData.contact;
      resume.skills = resumeData.skills;
      resume.experience = resumeData.experience;
      resume.education = resumeData.education;
      resume.certifications = resumeData.certifications;
      resume.achievements = resumeData.achievements;
      resume.updatedAt = new Date();
    }

    await resume.save();
    res.json({ message: 'Resume saved successfully.', resume });
  } catch (err) {
    console.error('Error saving resume:', err);
    res.status(500).json({ error: 'Failed to save resume: ' + err.message });
  }
});

// POST /api/resume/:username/publish -> Mark resume public (Authorized)
app.post('/api/resume/:username/publish', auth, async (req, res) => {
  const { username } = req.params;
  if (req.user.username !== username) {
    return res.status(403).json({ error: 'Forbidden: You cannot publish another user\'s resume.' });
  }

  try {
    const resume = await Resume.findOne({ username });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found. Upload or save your resume details first.' });
    }

    resume.isPublished = true;
    resume.updatedAt = new Date();
    await resume.save();

    res.json({ message: 'Resume published successfully.', resume });
  } catch (err) {
    console.error('Error publishing resume:', err);
    res.status(500).json({ error: 'Failed to publish resume: ' + err.message });
  }
});

// GET /api/resume/:username -> Return published resume ONLY (Public)
app.get('/api/resume/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const resume = await Resume.findOne({ username });
    if (!resume || !resume.isPublished) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Return only the structured resume properties, matching schema
    const formatted = normalizeResume(resume);
    res.json(formatted);
  } catch (err) {
    console.error('Error getting public resume:', err);
    res.status(500).json({ error: 'Server error retrieving resume.' });
  }
});

// 404 handler for unmapped routes
app.use((req, res) => {
  console.warn(`404 Not Found: ${req.method} ${req.path}`);
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
});

// Fallback error handler for multer/cors/etc.
app.use((err, req, res, next) => {
  console.error('Uncaught error:', err);
  res.status(err.status || 500).json({ 
    error: err.message || 'An unknown error occurred.',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
========================================
✅ Backend server running on port ${PORT}
========================================
Environment Configuration:
- Node Environment: ${process.env.NODE_ENV || 'development'}
- MongoDB URI: ${mongoUri ? '✓ Configured' : '❌ NOT SET (using memory storage)'}
- GitHub OAuth: ${process.env.GITHUB_CLIENT_ID?.startsWith('PLACEHOLDER') ? '❌ Using Dev Mode' : '✓ Configured'}
- Anthropic API Key: ${process.env.ANTHROPIC_API_KEY?.startsWith('PLACEHOLDER') || !process.env.ANTHROPIC_API_KEY ? '❌ Using Local Parser' : '✓ Configured'}
- JWT Secret: ${process.env.JWT_SECRET ? '✓ Set' : '⚠ Using fallback'}
========================================
  `);
});
