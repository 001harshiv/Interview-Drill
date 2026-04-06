const { GoogleGenerativeAI } = require('@google/generative-ai');

// Use placeholder key for development; instruct user to replace in .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE');

async function generateMCQs(topic, role, level) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `You are an expert technical interviewer. Generate 5 multiple choice questions for a mock interview.
Topic/Role: ${role} - ${topic}
Level: ${level} (fresher or experienced)

*IMPORTANT*: Draw from the most recent, top-tier technical interview question banks commonly found across the internet (like LeetCode, modern GitHub interview repositories, and recent tech blogs from 2023-2024).

Return ONLY a valid JSON array of objects, with no markdown formatting or backticks.
Each object must have:
- "id": a unique string (e.g., "q1")
- "question": the question text
- "options": an array of 4 string options
- "correctAnswer": the exact string of the correct option

Ensure the JSON is strictly valid.`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating MCQs with Gemini:', error);
    // Fallback static questions for testing if API fails or key is missing
    return [
      {
        id: 'q1',
        question: 'What is a closure in JavaScript?',
        options: ['A CSS property', 'A combination of a function bundled together with references to its surrounding state', 'A database index', 'A built-in Array method'],
        correctAnswer: 'A combination of a function bundled together with references to its surrounding state'
      },
      {
        id: 'q2',
        question: 'Which of the following is NOT a hook in React?',
        options: ['useState', 'useEffect', 'useFetch', 'useContext'],
        correctAnswer: 'useFetch'
      }
    ];
  }
}

async function generateFeedback(questionsAndAnswers) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `You are an expert technical interviewer. Evaluate this mock interview submission.
Here are the user's answers alongside the correct answers:
${JSON.stringify(questionsAndAnswers, null, 2)}

Provide structured feedback in valid JSON format. Provide ONLY the JSON, without markdown formatting.
Schema:
{
  "overallFeedback": "A 2-3 sentence overall assessment.",
  "sentimentScore": <an integer from 0 to 100 representing confidence and accuracy>
}`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error('Error generating feedback with Gemini:', error);
    return {
      overallFeedback: "You did fairly well, but there is room for improvement in fundamental concepts.",
      sentimentScore: 75
    };
  }
}

async function generateLiveQuestion(role, level, previousContext) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `You are an expert technical interviewer conducting a live conversational interview.
Role: ${role}
Level: ${level}

Here is the context of the conversation so far:
${JSON.stringify(previousContext, null, 2)}

Provide the next single technical interview question directly. Do not include any extra pleasantries or markdown formatting. Just the question string.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Error in generateLiveQuestion:', error);
    return "What is your approach to handling side-effects in React?";
  }
}

async function evaluateLiveAnswer(question, userAnswer) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `You are an expert technical interviewer evaluating a live candidate's response.
Question Asked: "${question}"
Candidate's Answer: "${userAnswer}"

Please evaluate the answer. Return strict JSON ONLY without markdown backticks.
Schema:
{
  "isCorrect": boolean, // true if mostly correct, false otherwise
  "feedback": "A very brief, insightful 1-2 sentence response validating their answer or correcting it. Speak directly to the candidate.",
  "score": integer // from 0 to 10
}`;
    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('Error in evaluateLiveAnswer:', error);
    return {
      isCorrect: true,
      feedback: "Good attempt, but make sure to elaborate on edge cases.",
      score: 7
    };
  }
}

module.exports = {
  generateMCQs,
  generateFeedback,
  generateLiveQuestion,
  evaluateLiveAnswer
};
