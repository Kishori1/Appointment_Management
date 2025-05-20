import React, { useState } from 'react';
import axios from 'axios';

const FAQAutoResponder = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isOpen, setIsOpen] = useState(false); 

  const handleAsk = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/faq/get-answer', { question });
      setAnswer(res.data.answer);
    } catch (error) {
      console.error("Error fetching answer:", error);
      setAnswer("Sorry, we couldn't fetch an answer at the moment.");
    }
  };


  const toggleFAQ = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="faq-chat-widget">
      <button className="faq-toggle-btn" onClick={toggleFAQ}>?</button>
      
      
      {isOpen && (
        <div className="faq-box">
          <div className="faq-header">
            <h4>FAQ</h4>
            <button className="close-btn" onClick={toggleFAQ}>X</button>
          </div>
          <div className="faq-content">
            <div className="faq-item">
              <strong>How do I contact support?</strong>
              <p>You can contact support by emailing support@example.com</p>
            </div>
            <div className="faq-item">
              <strong>What is your refund policy?</strong>
              <p>We offer a 30-day refund policy. Please refer to our terms for more details.</p>
            </div>
            {/* Auto responder section */}
            <div className="faq-item">
              <input 
                type="text" 
                value={question} 
                onChange={(e) => setQuestion(e.target.value)} 
                placeholder="Ask a question" 
              />
              <button onClick={handleAsk}>Ask</button>
              {answer && <p><strong>Answer: </strong>{answer}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FAQAutoResponder;
