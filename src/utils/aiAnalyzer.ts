import { ChatMessage } from '../types';

export const analyzeDocumentContent = (content: string, question: string): string => {
  // Simulate AI analysis of document content
  const contentLower = content.toLowerCase();
  const questionLower = question.toLowerCase();
  
  // Extract key topics from document
  const topics = extractTopics(content);
  const relevantSections = findRelevantSections(content, question);
  
  // Generate contextual response based on question type
  if (questionLower.includes('what') || questionLower.includes('define')) {
    return generateDefinitionResponse(relevantSections, topics);
  } else if (questionLower.includes('how') || questionLower.includes('explain')) {
    return generateExplanationResponse(relevantSections, topics);
  } else if (questionLower.includes('why')) {
    return generateReasoningResponse(relevantSections, topics);
  } else if (questionLower.includes('list') || questionLower.includes('enumerate')) {
    return generateListResponse(relevantSections, topics);
  } else if (questionLower.includes('compare') || questionLower.includes('difference')) {
    return generateComparisonResponse(relevantSections, topics);
  } else {
    return generateGeneralResponse(relevantSections, topics, question);
  }
};

const extractTopics = (content: string): string[] => {
  // Extract key topics and concepts from the document
  const sentences = content.split(/[.!?]+/);
  const topics: string[] = [];
  
  sentences.forEach(sentence => {
    // Look for capitalized terms that might be important concepts
    const matches = sentence.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g);
    if (matches) {
      topics.push(...matches.filter(match => match.length > 3));
    }
  });
  
  return [...new Set(topics)].slice(0, 10); // Return unique topics, limit to 10
};

const findRelevantSections = (content: string, question: string): string[] => {
  const questionWords = question.toLowerCase().split(/\s+/).filter(word => word.length > 3);
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  const relevantSections = sentences
    .map(sentence => ({
      text: sentence.trim(),
      relevance: calculateRelevance(sentence.toLowerCase(), questionWords)
    }))
    .filter(section => section.relevance > 0)
    .sort((a, b) => b.relevance - a.relevance)
    .slice(0, 3)
    .map(section => section.text);
    
  return relevantSections;
};

const calculateRelevance = (text: string, questionWords: string[]): number => {
  let score = 0;
  questionWords.forEach(word => {
    if (text.includes(word.toLowerCase())) {
      score += 1;
    }
  });
  return score;
};

const generateDefinitionResponse = (sections: string[], topics: string[]): string => {
  if (sections.length === 0) {
    return "I couldn't find specific information about that topic in the document. Could you try rephrasing your question or asking about one of these topics I found: " + topics.slice(0, 5).join(', ');
  }
  
  return `Based on the document, here's what I found:\n\n${sections[0]}\n\nKey related concepts mentioned in the document include: ${topics.slice(0, 3).join(', ')}.`;
};

const generateExplanationResponse = (sections: string[], topics: string[]): string => {
  if (sections.length === 0) {
    return "I don't see detailed explanation about that specific topic in the document. However, the document covers these main areas: " + topics.slice(0, 5).join(', ');
  }
  
  let response = "Here's how the document explains this:\n\n";
  sections.slice(0, 2).forEach((section, index) => {
    response += `${index + 1}. ${section}\n\n`;
  });
  
  return response + `This relates to other concepts in the document such as: ${topics.slice(0, 3).join(', ')}.`;
};

const generateReasoningResponse = (sections: string[], topics: string[]): string => {
  if (sections.length === 0) {
    return "The document doesn't explicitly explain the reasoning for that particular aspect. You might want to ask about: " + topics.slice(0, 5).join(', ');
  }
  
  return `According to the document, the reasoning appears to be:\n\n${sections[0]}\n\nThis is connected to the broader context of ${topics.slice(0, 2).join(' and ')} discussed in the material.`;
};

const generateListResponse = (sections: string[], topics: string[]): string => {
  if (sections.length === 0) {
    return "I couldn't find a specific list for that topic. The document does cover these main topics: " + topics.slice(0, 8).join(', ');
  }
  
  // Try to extract list items from the relevant sections
  const listItems: string[] = [];
  sections.forEach(section => {
    const items = section.match(/(?:^|\n)\s*[-•*]\s*(.+)/g);
    if (items) {
      listItems.push(...items.map(item => item.replace(/^[\n\s]*[-•*]\s*/, '')));
    }
  });
  
  if (listItems.length > 0) {
    return "Based on the document, here are the key points:\n\n" + 
           listItems.map((item, index) => `${index + 1}. ${item}`).join('\n');
  }
  
  return `From the document content:\n\n${sections[0]}\n\nRelated topics include: ${topics.slice(0, 3).join(', ')}.`;
};

const generateComparisonResponse = (sections: string[], topics: string[]): string => {
  if (sections.length < 2) {
    return "The document doesn't provide enough information for a detailed comparison. It does mention these related concepts: " + topics.slice(0, 5).join(', ');
  }
  
  return `Based on the document, here's the comparison:\n\n**First aspect:**\n${sections[0]}\n\n**Second aspect:**\n${sections[1]}\n\nBoth relate to the broader topics of ${topics.slice(0, 2).join(' and ')}.`;
};

const generateGeneralResponse = (sections: string[], topics: string[], question: string): string => {
  if (sections.length === 0) {
    return `I couldn't find specific information about "${question}" in the document. However, the document covers these topics that might be related: ${topics.slice(0, 5).join(', ')}. Could you try asking about one of these areas?`;
  }
  
  let response = "Based on the document content, here's what I found relevant to your question:\n\n";
  sections.slice(0, 2).forEach((section, index) => {
    response += `${section}\n\n`;
  });
  
  if (topics.length > 0) {
    response += `This information relates to other topics covered in the document: ${topics.slice(0, 3).join(', ')}.`;
  }
  
  return response;
};

export const generateWelcomeMessage = (documentName: string): string => {
  return `Hello! I've analyzed your document "${documentName}" and I'm ready to answer questions about its content. You can ask me about:

• Key concepts and definitions
• Explanations of topics covered
• Comparisons between different ideas
• Lists of important points
• Analysis of specific sections

What would you like to know about the document?`;
};