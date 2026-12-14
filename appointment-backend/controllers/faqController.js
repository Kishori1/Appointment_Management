const natural = require("natural");
const Faq = require("../models/Faq");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const getAnswer = asyncHandler(async (req, res) => {
  const userQuestion = req.body?.question;
  if (typeof userQuestion !== "string" || !userQuestion.trim()) {
    throw new AppError("Question is required", 400);
  }

  const faqs = await Faq.findAll();
  let bestMatch = null;
  let maxScore = 0;

  faqs.forEach((faq) => {
    const distance = natural.JaroWinklerDistance(
      userQuestion.trim().toLowerCase(),
      faq.question.toLowerCase()
    );
    if (distance > maxScore) {
      maxScore = distance;
      bestMatch = faq;
    }
  });

  if (bestMatch && maxScore > 0.75) {
    return res.json({ answer: bestMatch.answer });
  }

  return res.json({
    answer: "Sorry, I couldn't find an answer to your question. Please contact support.",
  });
});

const addFAQ = asyncHandler(async (req, res) => {
  const { question, answer } = req.body;
  if (!question?.trim() || !answer?.trim()) {
    throw new AppError("Question and answer are required", 400);
  }

  const created = await Faq.create(question.trim(), answer.trim());
  res.status(201).json({ message: "FAQ added successfully", faq: created });
});

module.exports = { getAnswer, addFAQ };
