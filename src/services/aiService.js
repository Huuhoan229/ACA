const axios = require('axios');
const db = require('../models/database');

class AIService {
  constructor() {
    this.providers = {
      openai: {
        name: 'OpenAI',
        models: [
          { id: 'gpt-4o-mini', name: 'GPT-4o Mini', inputCost: 0.15, outputCost: 0.60 },
          { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', inputCost: 0.50, outputCost: 1.50 }
        ]
      },
      gemini: {
        name: 'Google Gemini',
        models: [
          { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', inputCost: 0.075, outputCost: 0.30 },
          { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', inputCost: 1.25, outputCost: 5.00 }
        ]
      },
      groq: {
        name: 'Groq',
        models: [
          { id: 'llama-3.1-70b-versatile', name: 'Llama 3.1 70B', inputCost: 0.59, outputCost: 0.79 },
          { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B', inputCost: 0.05, outputCost: 0.08 }
        ]
      }
    };
  }

  async getSettings() {
    return new Promise((resolve, reject) => {
      db.all('SELECT key, value FROM settings', (err, rows) => {
        if (err) reject(err);
        const settings = {};
        rows.forEach(row => {
          settings[row.key] = row.value;
        });
        resolve(settings);
      });
    });
  }

  async chat(messages, customerId, facebookId) {
    const settings = await this.getSettings();
    const provider = settings.ai_provider || 'gemini';
    const model = settings.ai_model || 'gemini-1.5-flash';

    let response;
    let inputTokens = 0;
    let outputTokens = 0;

    try {
      switch (provider) {
        case 'openai':
          response = await this.callOpenAI(messages, model);
          inputTokens = response.usage?.prompt_tokens || 0;
          outputTokens = response.usage?.completion_tokens || 0;
          break;
        case 'gemini':
          response = await this.callGemini(messages, model);
          inputTokens = response.usage?.promptTokens || 0;
          outputTokens = response.usage?.completionTokens || 0;
          break;
        case 'groq':
          response = await this.callGroq(messages, model);
          inputTokens = response.usage?.prompt_tokens || 0;
          outputTokens = response.usage?.completion_tokens || 0;
          break;
        default:
          throw new Error('Provider không hợp lệ');
      }

      // Tính chi phí
      const modelInfo = this.providers[provider].models.find(m => m.id === model);
      const costVnd = this.calculateCost(inputTokens, outputTokens, modelInfo);

      // Lưu thống kê
      await this.saveTokenUsage(customerId, facebookId, provider, model, inputTokens, outputTokens, costVnd);

      return {
        message: response.message,
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
        costVnd
      };
    } catch (error) {
      console.error('AI Error:', error);
      throw error;
    }
  }

  async callOpenAI(messages, model) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('OpenAI API key chưa được cấu hình');

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: model,
        messages: messages,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      message: response.data.choices[0].message.content,
      usage: response.data.usage
    };
  }

  async callGemini(messages, model) {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
    if (!apiKey) throw new Error('Gemini API key chưa được cấu hình');

    // Chuyển đổi format messages
    const contents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048
        }
      }
    );

    return {
      message: response.data.candidates[0].content.parts[0].text,
      usage: {
        promptTokens: response.data.usageMetadata?.promptTokenCount || 0,
        completionTokens: response.data.usageMetadata?.candidatesTokenCount || 0
      }
    };
  }

  async callGroq(messages, model) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error('Groq API key chưa được cấu hình');

    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: model,
        messages: messages,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      message: response.data.choices[0].message.content,
      usage: response.data.usage
    };
  }

  calculateCost(inputTokens, outputTokens, modelInfo) {
    if (!modelInfo) return 0;
    const inputCost = (inputTokens / 1000000) * modelInfo.inputCost;
    const outputCost = (outputTokens / 1000000) * modelInfo.outputCost;
    const totalUsd = inputCost + outputCost;
    // Chuyển đổi USD sang VND (tỷ giá ~24,000)
    return totalUsd * 24000;
  }

  async saveTokenUsage(customerId, facebookId, provider, model, inputTokens, outputTokens, costVnd) {
    return new Promise((resolve, reject) => {
      const totalTokens = inputTokens + outputTokens;
      db.run(
        `INSERT INTO token_usage (customer_id, facebook_id, provider, model, input_tokens, output_tokens, total_tokens, cost_vnd)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [customerId, facebookId, provider, model, inputTokens, outputTokens, totalTokens, costVnd],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  getProviders() {
    return this.providers;
  }
}

module.exports = new AIService();
