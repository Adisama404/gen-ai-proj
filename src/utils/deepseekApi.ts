interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface DeepSeekResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
}

export class DeepSeekAPI {
  private apiKey: string;
  private baseUrl = 'https://api.deepseek.com/v1/chat/completions';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async analyzeDocument(documentContent: string, question: string): Promise<string> {
    try {
      const messages: DeepSeekMessage[] = [
        {
          role: 'system',
          content: `You are an AI tutor assistant. You have been provided with a document and need to answer questions based on its content. 

IMPORTANT INSTRUCTIONS:
- Only answer based on the provided document content
- If the question cannot be answered from the document, clearly state that the information is not available in the document
- Provide detailed, educational responses that help the user learn
- When explaining concepts, break them down into understandable parts
- Include relevant examples from the document when possible
- If asked for lists, provide well-structured bullet points or numbered lists
- For definitions, provide clear and concise explanations
- For comparisons, highlight key differences and similarities

Document Content:
${documentContent}

Please analyze this document and answer questions based solely on its content.`
        },
        {
          role: 'user',
          content: question
        }
      ];

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-reasoner',
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
          stream: false
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`DeepSeek API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data: DeepSeekResponse = await response.json();
      
      if (!data.choices || data.choices.length === 0) {
        throw new Error('No response from DeepSeek API');
      }

      return data.choices[0].message.content;
    } catch (error) {
      console.error('DeepSeek API Error:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('401')) {
          return 'Error: Invalid API key. Please check your DeepSeek API key in the settings.';
        } else if (error.message.includes('429')) {
          return 'Error: API rate limit exceeded. Please try again in a moment.';
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          return 'Error: Network connection issue. Please check your internet connection and try again.';
        }
      }
      
      return `Error: Unable to analyze the document. ${error instanceof Error ? error.message : 'Unknown error occurred'}`;
    }
  }

  async generateQuestions(documentContent: string, questionType: string): Promise<string[]> {
    try {
      const prompts = {
        'important-topics': 'Generate 3-5 questions about the most important topics and key concepts covered in this document.',
        'long-answer': 'Generate 2-3 detailed long-answer questions that require comprehensive explanations based on the document content.',
        'short-answer': 'Generate 4-6 short-answer questions that test understanding of specific facts and concepts from the document.',
        'mcq': 'Generate 3-4 multiple choice questions with 4 options each, based on the document content. Format as: Question? A) Option 1 B) Option 2 C) Option 3 D) Option 4 [Correct: A/B/C/D]',
        'pyq-analysis': 'Analyze this document and identify patterns that would commonly appear in previous year questions. Generate 2-3 questions in the style typically asked in exams.'
      };

      const prompt = prompts[questionType as keyof typeof prompts] || prompts['important-topics'];

      const messages: DeepSeekMessage[] = [
        {
          role: 'system',
          content: `You are an expert question generator for educational content. Generate high-quality questions based on the provided document content.

Document Content:
${documentContent}

Generate questions that are:
- Directly based on the document content
- Educationally valuable
- Appropriate for the specified question type
- Clear and well-structured`
        },
        {
          role: 'user',
          content: prompt
        }
      ];

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-reasoner',
          messages: messages,
          temperature: 0.8,
          max_tokens: 1500,
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`DeepSeek API error: ${response.status}`);
      }

      const data: DeepSeekResponse = await response.json();
      const content = data.choices[0].message.content;
      
      // Split the response into individual questions
      return content.split('\n').filter(line => line.trim().length > 0);
    } catch (error) {
      console.error('Question generation error:', error);
      return ['Error generating questions. Please try again.'];
    }
  }

  async generateWelcomeMessage(documentName: string, documentContent: string): Promise<string> {
    try {
      const messages: DeepSeekMessage[] = [
        {
          role: 'system',
          content: `You are an AI tutor assistant. A user has uploaded a document and you need to provide a welcoming introduction that shows you've analyzed their document.

Document: ${documentName}
Content Preview: ${documentContent.substring(0, 500)}...

Create a brief, friendly welcome message that:
- Welcomes the user
- Shows you've analyzed their document
- Mentions 2-3 key topics you identified
- Invites them to ask questions
- Keep it concise (2-3 sentences)`
        },
        {
          role: 'user',
          content: 'Generate a welcome message for this document.'
        }
      ];

      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'deepseek-reasoner',
          messages: messages,
          temperature: 0.7,
          max_tokens: 300,
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`DeepSeek API error: ${response.status}`);
      }

      const data: DeepSeekResponse = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Welcome message generation error:', error);
      return `Hello! I've analyzed your document "${documentName}" and I'm ready to answer questions about its content. What would you like to know?`;
    }
  }
}