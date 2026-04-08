const router = require('express').Router();
const { protect } = require('../middleware/auth');

// AI Medical Chatbot using OpenAI
router.post('/ai', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!process.env.OPENAI_API_KEY) {
      return res.json({
        reply: "AI service not configured. Please add your OpenAI API key to the .env file."
      });
    }
    const OpenAI = require('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `You are a helpful medical assistant for "Rhythm of Life" healthcare platform. 
          Provide general health information, symptom guidance, and wellness tips. 
          Always remind users to consult a real doctor for serious concerns. 
          Do not diagnose or prescribe medications.`
        },
        { role: 'user', content: message }
      ],
      max_tokens: 500
    });
    res.json({ reply: completion.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
