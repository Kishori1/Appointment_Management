// import React, { useState } from 'react';
// import axios from 'axios';
// import { X } from 'lucide-react'; // optional: for close icon

// const FAQChatWidget = () => {
//   const [open, setOpen] = useState(false);
//   const [question, setQuestion] = useState('');
//   const [answer, setAnswer] = useState('');

//   const handleAsk = async () => {
//     if (question.trim()) {
//       const res = await axios.post('/api/faq/get-answer', { question });
//       setAnswer(res.data.answer);
//     }
//   };

//   return (
//     <>
//       {/* Floating button */}
//       <button
//         onClick={() => setOpen(true)}
//         className="fixed bottom-4 right-4 z-50 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg"
//       >
//         ❓
//       </button>

//       {/* Chat box */}
//       {open && (
//         <div className="fixed bottom-20 right-4 w-80 bg-white border shadow-xl rounded-xl p-4 z-50">
//           <div className="flex justify-between items-center mb-2">
//             <h3 className="text-lg font-semibold">Ask a Question</h3>
//             <button onClick={() => setOpen(false)}>
//               <X className="text-gray-500 hover:text-black" />
//             </button>
//           </div>

//           <input
//             type="text"
//             value={question}
//             onChange={(e) => setQuestion(e.target.value)}
//             placeholder="e.g. How to cancel appointment?"
//             className="w-full border rounded px-3 py-2 mb-2"
//           />
//           <button
//             onClick={handleAsk}
//             className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded"
//           >
//             Get Answer
//           </button>

//           {answer && (
//             <div className="mt-3 bg-gray-100 p-2 rounded">
//               <strong>Answer:</strong> <br /> {answer}
//             </div>
//           )}
//         </div>
//       )}
//     </>
//   );
// };

// export default FAQChatWidget;
