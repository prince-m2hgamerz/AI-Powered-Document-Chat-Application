import { HfInference } from '@huggingface/inference';

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

export class AIService {
  constructor() {
    this.model = 'microsoft/DialoGPT-medium';
    this.maxTokens = 500;
  }

  async generateResponse(query, context, chatHistory = []) {
    try {
      // Prepare context and conversation history
      const contextText = context.map(chunk => chunk.content).join('\n\n');
      const historyText = chatHistory
        .slice(-6) // Last 6 messages for context
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');

      const prompt = this.buildPrompt(query, contextText, historyText);

      // Try different models in order of preference
      const models = [
        'microsoft/DialoGPT-medium',
        'facebook/blenderbot-400M-distill',
        'microsoft/DialoGPT-small'
      ];

      let response = null;
      let lastError = null;

      for (const model of models) {
        try {
          response = await hf.textGeneration({
            model: model,
            inputs: prompt,
            parameters: {
              max_new_tokens: this.maxTokens,
              temperature: 0.7,
              do_sample: true,
              top_p: 0.9,
              repetition_penalty: 1.1
            }
          });
          
          if (response && response.generated_text) {
            break;
          }
        } catch (error) {
          lastError = error;
          console.warn(`Model ${model} failed:`, error.message);
          continue;
        }
      }

      if (!response || !response.generated_text) {
        throw lastError || new Error('All models failed to generate response');
      }

      // Clean up the response
      let generatedText = response.generated_text;
      
      // Remove the original prompt from the response
      if (generatedText.includes(prompt)) {
        generatedText = generatedText.replace(prompt, '').trim();
      }

      // Clean up common artifacts
      generatedText = generatedText
        .replace(/^(Assistant:|AI:|Bot:)\s*/i, '')
        .replace(/\n\s*\n/g, '\n')
        .trim();

      if (!generatedText) {
        generatedText = "I understand your question, but I'm having trouble generating a detailed response right now. Could you try rephrasing your question?";
      }

      return generatedText;
    } catch (error) {
      console.error('AI response generation error:', error);
      throw new Error(`Failed to generate AI response: ${error.message}`);
    }
  }

  buildPrompt(query, context, history) {
    return `Context from documents:
${context}

${history ? `Previous conversation:
${history}

` : ''}Question: ${query}

Please provide a helpful and accurate answer based on the provided context. If the context doesn't contain enough information to answer the question, please say so clearly.

Answer:`;
  }

  async summarizeDocument(text) {
    try {
      const prompt = `Please provide a brief summary of the following text:

${text.substring(0, 2000)}

Summary:`;

      const response = await hf.textGeneration({
        model: 'facebook/bart-large-cnn',
        inputs: prompt,
        parameters: {
          max_new_tokens: 150,
          temperature: 0.3,
          do_sample: true
        }
      });

      return response.generated_text?.replace(prompt, '').trim() || 'Summary not available';
    } catch (error) {
      console.error('Document summarization error:', error);
      return 'Summary not available';
    }
  }
}