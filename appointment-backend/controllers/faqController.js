const db = require('../db');
const natural = require('natural');
const tokenizer = new natural.WordTokenizer();

exports.getAnswer = async (req, res) => {
  const userQuestion = req.body.question;
  try {
    const [faqs] = await db.promise().query('SELECT * FROM faqs');
    let bestMatch = null;
    let maxScore = 0;

    faqs.forEach(faq => {
      const distance = natural.JaroWinklerDistance(userQuestion.toLowerCase(), faq.question.toLowerCase());
      if (distance > maxScore) {
        maxScore = distance;
        bestMatch = faq;
      }
    });

    if (maxScore > 0.8) {
      res.json({ answer: bestMatch.answer });
    } else {
      res.json({ answer: "Sorry, I couldn't find an answer to your question. Please contact support." });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addFAQ = async (req, res) => {
  const { question, answer } = req.body;
  await db.promise().query('INSERT INTO faqs (question, answer) VALUES (?, ?)', [question, answer]);
  res.json({ message: "FAQ added successfully" });
};
