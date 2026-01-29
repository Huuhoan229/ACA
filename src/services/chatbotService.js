const db = require('../models/database');
const aiService = require('./aiService');

class ChatbotService {
  async processMessage(facebookId, message) {
    try {
      // Kiểm tra bot có bật không
      const botEnabled = await this.getSetting('bot_enabled');
      if (botEnabled !== 'true') {
        return null; // Bot đang tắt, không phản hồi
      }

      // Lấy hoặc tạo customer
      const customer = await this.getOrCreateCustomer(facebookId);

      // Lưu tin nhắn của khách hàng
      await this.saveMessage(customer.id, facebookId, message, 'user');

      // Lấy ngữ cảnh (10 tin nhắn gần nhất)
      const contextMessages = await this.getContextMessages(customer.id);

      // Lấy thông tin sản phẩm và cấu hình AI
      const products = await this.getProducts();
      const gifts = await this.getGifts();
      const settings = await this.getAllSettings();

      // Kiểm tra thông tin khách hàng còn thiếu
      const missingInfo = await this.checkMissingInfo(customer, settings);

      // Tạo system prompt
      const systemPrompt = this.buildSystemPrompt(settings, products, gifts, missingInfo);

      // Tạo messages cho AI
      const messages = [
        { role: 'system', content: systemPrompt },
        ...contextMessages
      ];

      // Gọi AI
      const aiResponse = await aiService.chat(messages, customer.id, facebookId);

      // Lưu phản hồi của bot
      await this.saveMessage(customer.id, facebookId, aiResponse.message, 'bot');

      // Trích xuất thông tin khách hàng từ cuộc hội thoại
      await this.extractCustomerInfo(customer.id, aiResponse.message, message);

      // Kiểm tra xem có cần gửi ảnh không
      const images = await this.findRelevantImages(message, products);

      return {
        text: aiResponse.message,
        images: images,
        usage: {
          inputTokens: aiResponse.inputTokens,
          outputTokens: aiResponse.outputTokens,
          totalTokens: aiResponse.totalTokens,
          costVnd: aiResponse.costVnd
        }
      };
    } catch (error) {
      console.error('Chatbot Error:', error);
      return {
        text: 'Xin lỗi, hiện tại hệ thống đang gặp sự cố. Vui lòng thử lại sau!',
        images: []
      };
    }
  }

  buildSystemPrompt(settings, products, gifts, missingInfo) {
    let prompt = settings.ai_prompt || 'Bạn là trợ lý AI chuyên nghiệp.';
    
    prompt += '\n\n## LUẬT THÉP (BẮT BUỘC TUÂN THỦ):';
    prompt += '\n' + (settings.iron_rules || 'Không được bịa đặt thông tin.');

    prompt += '\n\n## DANH SÁCH SẢN PHẨM:';
    if (products.length > 0) {
      products.forEach(p => {
        prompt += `\n- ${p.name}: ${p.price.toLocaleString('vi-VN')}đ`;
        prompt += `\n  Mô tả: ${p.description || 'Không có'}`;
        prompt += `\n  Freeship: ${p.freeship ? 'Có' : 'Không'}`;
        if (p.gifts) {
          prompt += `\n  Quà tặng: ${p.gifts}`;
        }
      });
    } else {
      prompt += '\nChưa có sản phẩm nào.';
    }

    if (gifts.length > 0) {
      prompt += '\n\n## DANH SÁCH QUÀ TẶNG:';
      gifts.forEach(g => {
        prompt += `\n- ${g.name}: ${g.description || 'Không có mô tả'}`;
      });
    }

    if (missingInfo.length > 0) {
      prompt += '\n\n## THÔNG TIN CẦN HỎI KHÁCH HÀNG:';
      prompt += '\nHãy khéo léo hỏi khách hàng các thông tin sau (nếu chưa có trong cuộc trò chuyện):';
      missingInfo.forEach(info => {
        prompt += `\n- ${info}`;
      });
    }

    return prompt;
  }

  async getContextMessages(customerId) {
    return new Promise((resolve, reject) => {
      const contextLimit = 10;
      db.all(
        `SELECT message, sender FROM chat_history 
         WHERE customer_id = ? 
         ORDER BY created_at DESC 
         LIMIT ?`,
        [customerId, contextLimit],
        (err, rows) => {
          if (err) reject(err);
          // Đảo ngược để có thứ tự từ cũ đến mới
          const messages = rows.reverse().map(row => ({
            role: row.sender === 'user' ? 'user' : 'assistant',
            content: row.message
          }));
          resolve(messages);
        }
      );
    });
  }

  async getOrCreateCustomer(facebookId) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM customers WHERE facebook_id = ?', [facebookId], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          resolve(row);
        } else {
          // Tạo customer mới
          db.run(
            'INSERT INTO customers (facebook_id) VALUES (?)',
            [facebookId],
            function(err) {
              if (err) reject(err);
              else resolve({ id: this.lastID, facebook_id: facebookId });
            }
          );
        }
      });
    });
  }

  async saveMessage(customerId, facebookId, message, sender) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO chat_history (customer_id, facebook_id, message, sender) VALUES (?, ?, ?, ?)',
        [customerId, facebookId, message, sender],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  async getProducts() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  async getGifts() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM gifts ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  async getSetting(key) {
    return new Promise((resolve, reject) => {
      db.get('SELECT value FROM settings WHERE key = ?', [key], (err, row) => {
        if (err) reject(err);
        else resolve(row ? row.value : null);
      });
    });
  }

  async getAllSettings() {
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

  async checkMissingInfo(customer, settings) {
    const missing = [];
    if (settings.ask_name === 'true' && !customer.name) {
      missing.push('Tên khách hàng');
    }
    if (settings.ask_phone === 'true' && !customer.phone) {
      missing.push('Số điện thoại');
    }
    if (settings.ask_address === 'true' && !customer.address) {
      missing.push('Địa chỉ giao hàng');
    }
    return missing;
  }

  async extractCustomerInfo(customerId, botMessage, userMessage) {
    // Tự động trích xuất SĐT từ tin nhắn (format: 0xxxxxxxxx hoặc +84xxxxxxxxx)
    const phoneRegex = /(?:0|\+84)\d{9,10}/g;
    const phones = userMessage.match(phoneRegex);
    
    if (phones && phones.length > 0) {
      await this.updateCustomer(customerId, { phone: phones[0] });
    }
  }

  async updateCustomer(customerId, data) {
    return new Promise((resolve, reject) => {
      const updates = [];
      const values = [];
      
      if (data.name) {
        updates.push('name = ?');
        values.push(data.name);
      }
      if (data.phone) {
        updates.push('phone = ?');
        values.push(data.phone);
      }
      if (data.address) {
        updates.push('address = ?');
        values.push(data.address);
      }

      if (updates.length === 0) {
        resolve();
        return;
      }

      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(customerId);

      db.run(
        `UPDATE customers SET ${updates.join(', ')} WHERE id = ?`,
        values,
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  async findRelevantImages(message, products) {
    return new Promise((resolve, reject) => {
      // Tìm ảnh có mô tả liên quan đến tin nhắn
      db.all(
        `SELECT ig.*, p.name as product_name 
         FROM image_gallery ig
         LEFT JOIN products p ON ig.product_id = p.id
         WHERE ig.description LIKE ?`,
        [`%${message}%`],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }
}

module.exports = new ChatbotService();
