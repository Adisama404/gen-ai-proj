import { DeepSeekAPI } from './deepseekApi';

export const extractTextFromPDF = async (file: File): Promise<string> => {
  // Simulate PDF text extraction - in a real app, you'd use pdf-parse or similar
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Simulate extracted text content
      const sampleContent = `
        This is a sample extracted content from the PDF file: ${file.name}
        
        Chapter 1: Introduction to Machine Learning
        Machine learning is a subset of artificial intelligence that focuses on the development of algorithms and statistical models that enable computer systems to improve their performance on a specific task through experience.
        
        Key Concepts:
        - Supervised Learning: Learning with labeled data
        - Unsupervised Learning: Finding patterns in unlabeled data
        - Reinforcement Learning: Learning through interaction with an environment
        
        Chapter 2: Neural Networks
        Neural networks are computing systems inspired by biological neural networks. They consist of interconnected nodes (neurons) that process and transmit information.
        
        Important Topics:
        - Activation Functions
        - Backpropagation
        - Gradient Descent
        - Overfitting and Regularization
      `;
      resolve(sampleContent);
    };
    reader.readAsText(file);
  });
};

export const generateQuestions = async (content: string, type: Question['type']): Promise<Question[]> => {
  const apiKey = localStorage.getItem('deepseek_api_key');
  
  if (apiKey) {
    try {
      const deepSeekApi = new DeepSeekAPI(apiKey);
      const generatedQuestions = await deepSeekApi.generateQuestions(content, type);
      
      return generatedQuestions.map((questionText, index) => ({
        id: (Date.now() + index).toString(),
        type,
        question: questionText,
        difficulty: 'medium' as const
      }));
    } catch (error) {
      console.error('Error generating questions with DeepSeek:', error);
      // Fall back to sample questions
    }
  }
  
  // Fallback sample questions if API is not available
  const questions: Question[] = [];
  
  switch (type) {
    case 'important-topics':
      questions.push({
        id: Date.now().toString(),
        type,
        question: 'What are the three main types of machine learning?',
        answer: 'The three main types of machine learning are: 1) Supervised Learning - learning with labeled data, 2) Unsupervised Learning - finding patterns in unlabeled data, and 3) Reinforcement Learning - learning through interaction with an environment.',
        difficulty: 'medium'
      });
      break;
      
    case 'long-answer':
      questions.push({
        id: Date.now().toString(),
        type,
        question: 'Explain the concept of neural networks and their key components in detail.',
        answer: 'Neural networks are computing systems inspired by biological neural networks. They consist of interconnected nodes called neurons that process and transmit information. Key components include: 1) Input Layer - receives data, 2) Hidden Layers - process information, 3) Output Layer - produces results, 4) Weights and Biases - determine connection strength, 5) Activation Functions - introduce non-linearity.',
        difficulty: 'hard'
      });
      break;
      
    case 'short-answer':
      questions.push({
        id: Date.now().toString(),
        type,
        question: 'Define overfitting in machine learning.',
        answer: 'Overfitting occurs when a model learns the training data too well, including noise and random fluctuations, resulting in poor performance on new, unseen data.',
        difficulty: 'medium'
      });
      break;
      
    case 'mcq':
      questions.push({
        id: Date.now().toString(),
        type,
        question: 'Which algorithm is commonly used to train neural networks?',
        options: ['Linear Regression', 'Backpropagation', 'K-Means Clustering', 'Decision Trees'],
        correctAnswer: 1,
        difficulty: 'medium'
      });
      break;
      
    case 'pyq-analysis':
      questions.push({
        id: Date.now().toString(),
        type,
        question: 'Based on previous year patterns, what topics are most frequently asked about neural networks?',
        answer: 'Analysis shows that activation functions (35%), backpropagation algorithm (28%), and network architectures (22%) are the most frequently tested topics in neural networks. Other important areas include optimization techniques (10%) and regularization methods (5%).',
        difficulty: 'hard'
      });
      break;
  }
  
  return questions;
};