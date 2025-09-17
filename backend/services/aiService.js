const axios = require("axios");

class AIService {
  constructor() {
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    this.model = "gpt-3.5-turbo";
    this.baseURL = "https://api.openai.com/v1";
  }

  async generateResponse(message, userProfile = {}, context = {}) {
    const startTime = Date.now();

    try {
      const systemPrompt = this.buildSystemPrompt(userProfile, context);
      
      const messages = [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: message
        }
      ];

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: this.model,
          messages,
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            "Authorization": `Bearer ${this.openaiApiKey}`,
            "Content-Type": "application/json"
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content;
      const processingTime = Date.now() - startTime;
      const confidence = this.calculateConfidence(aiResponse, message, context);

      return {
        response: aiResponse,
        confidence,
        processingTime,
        model: this.model,
        tokensUsed: response.data.usage?.total_tokens || 0
      };

    } catch (error) {
      console.error("AI Service Error:", error);
      
      return {
        response: this.getFallbackResponse(),
        confidence: 0.1,
        processingTime: Date.now() - startTime,
        model: "fallback",
        error: error.message
      };
    }
  }

  buildSystemPrompt(userProfile, context) {
    const basePrompt = `You are an expert Agricultural AI Assistant for farmers in India. Your name is Krishi Officer.

IMPORTANT INSTRUCTIONS:
1. Always respond in clear, professional English
2. Provide practical, actionable advice for Indian agricultural conditions
3. Consider different Indian seasons: Kharif (June-Sept), Rabi (Oct-March), Summer/Zaid (April-June)
4. Focus on crops commonly grown in India: Rice, Wheat, Cotton, Sugarcane, Pulses, Oilseeds
5. Include information about organic farming, pest management, soil health, and government schemes
6. Be empathetic and supportive in your responses
7. If uncertain about specific details, recommend consulting local agricultural officers
8. Suggest cost-effective and sustainable farming practices
9. Mention relevant government subsidies and schemes when applicable`;

    let contextualPrompt = basePrompt;

    if (userProfile.name) {
      contextualPrompt += `

User Profile:
- Name: ${userProfile.name}
- Location: ${userProfile.location}, ${userProfile.district}
- Main Crops: ${userProfile.crops?.join(', ') || 'Not specified'}
- Farm Size: ${userProfile.farmSize || 'Not specified'} acres
- Current Season: ${userProfile.season || 'Not specified'}
- Experience: ${userProfile.experience || 'Not specified'}`;
    }

    if (context.imageAnalysis) {
      contextualPrompt += `

Image Analysis Context: ${context.imageAnalysis}`;
    }

    if (context.previousQuery) {
      contextualPrompt += `

Previous Query Context: ${context.previousQuery}`;
    }

    return contextualPrompt;
  }

  calculateConfidence(response, originalMessage, context) {
    let confidence = 0.7;

    if (response.length < 100) {
      confidence -= 0.2;
    }

    const agriTerms = ["agriculture", "crop", "farming", "soil", "fertilizer"];
    const termCount = agriTerms.filter(term => response.toLowerCase().includes(term.toLowerCase())).length;
    confidence += (termCount * 0.05);

    return Math.max(0.1, Math.min(1.0, confidence));
  }

  getFallbackResponse() {
    return "I am sorry, I am experiencing technical difficulties right now. Please try again in a few moments.";
  }

  async getTopicSpecificAdvice(topic, userProfile) {
    const topicPrompts = {
      pest_management: "Provide advice on pest control and management for crops",
      weather_advisory: "Explain weather warnings and their impact on farming",
      soil_health: "Explain soil health and nutrient management"
    };

    const prompt = topicPrompts[topic] || topic;
    return await this.generateResponse(prompt, userProfile);
  }
}

module.exports = new AIService();
