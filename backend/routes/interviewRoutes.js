const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const User = require('../models/User');
const { generateMCQs, generateFeedback } = require('../services/aiService');

// Start a new mock interview
router.post('/start', async (req, res) => {
  try {
    const { uid } = req.body; // In real app, secure via middleware
    const user = await User.findOne({ uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const role = user.aimingRole || user.currentDesignation || 'Software Engineer';
    const level = user.type;

    // Generate questions using Gemini
    const questions = await generateMCQs('Technical', role, level);

    const interview = new Interview({
      userId: user._id,
      topic: 'Technical Interview',
      role,
      questions: questions.map(q => ({
        id: q.id,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer
      })),
      totalQuestions: questions.length
    });

    await interview.save();
    
    // Return interview without giving away correct answers simply by stripping them? 
    // Usually you don't send correct answers to the frontend, but for a mock app it's often done to grade immediately. Let's send them.
    res.json({ interview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to start interview' });
  }
});

// Submit interview answers
router.post('/:id/submit', async (req, res) => {
  try {
    const { answers } = req.body; // { q1: "option 1", q2: "option 2" }
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Interview not found' });

    let correctCount = 0;
    const qaPairForAI = [];

    interview.questions.forEach(q => {
      q.userAnswer = answers[q.id] || null;
      if (q.userAnswer === q.correctAnswer) {
        correctCount += 1;
      }
      qaPairForAI.push({
        question: q.question,
        userAnswer: q.userAnswer,
        correctAnswer: q.correctAnswer
      });
    });

    const score = Math.round((correctCount / interview.totalQuestions) * 100);
    interview.score = score;
    interview.status = 'completed';

    // Get qualitative feedback from Gemini
    const aiFeedback = await generateFeedback(qaPairForAI);
    interview.overallFeedback = aiFeedback.overallFeedback;
    interview.sentimentScore = aiFeedback.sentimentScore;

    await interview.save();

    res.json({ interview });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit interview' });
  }
});

// Get user performance history
router.get('/history/:uid', async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.params.uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const interviews = await Interview.find({ userId: user._id }).sort({ createdAt: -1 });
    res.json({ interviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Live Interactive AI Routes
router.post('/live/ask', async (req, res) => {
  try {
    const { role = 'Software Engineer', level = 'fresher', previousContext = [] } = req.body;
    const { generateLiveQuestion } = require('../services/aiService');
    const question = await generateLiveQuestion(role, level, previousContext);
    res.json({ question });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate live question' });
  }
});

router.post('/live/evaluate', async (req, res) => {
  try {
    const { question, userAnswer } = req.body;
    const { evaluateLiveAnswer } = require('../services/aiService');
    const evaluation = await evaluateLiveAnswer(question, userAnswer);
    res.json({ evaluation });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

router.post('/live/save', async (req, res) => {
  try {
    const { uid, role, topic, score, totalQuestions, overallFeedback } = req.body;
    let user = await User.findOne({ uid });
    
    // If user somehow doesn't exist in DB yet (e.g. they skipped onboarding), create a skeleton entry
    if (!user) {
      user = new User({ uid, type: 'fresher', email: 'guest@example.com' });
      await user.save();
    }

    const interview = new Interview({
      userId: user._id,
      role: role || 'Software Engineer',
      topic: topic || 'Live Dynamic AI',
      score: score || 0,
      totalQuestions: totalQuestions || 5,
      overallFeedback: overallFeedback || 'Completed live conversational module.',
      status: 'completed'
    });

    await interview.save();
    res.json({ success: true, interview });
  } catch (err) {
    console.error('Save Interview Error:', err);
    res.status(500).json({ error: 'Failed to permanently save interview' });
  }
});

module.exports = router;
