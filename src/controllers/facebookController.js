const axios = require('axios');
const chatbotService = require('../services/chatbotService');
const db = require('../models/database');

class FacebookController {
  // Webhook verification
  async verify(req, res) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    const verifyToken = process.env.FACEBOOK_VERIFY_TOKEN || 'your-verify-token';

    if (mode && token === verifyToken) {
      console.log('Webhook verified');
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  }

  // Webhook handler
  async handleWebhook(req, res) {
    const body = req.body;

    if (body.object === 'page') {
      // Xử lý từng entry
      for (const entry of body.entry) {
        // Xử lý messaging events
        if (entry.messaging) {
          for (const event of entry.messaging) {
            await this.handleMessagingEvent(event);
          }
        }
      }
      res.status(200).send('EVENT_RECEIVED');
    } else {
      res.sendStatus(404);
    }
  }

  async handleMessagingEvent(event) {
    const senderId = event.sender.id;
    
    if (event.message && event.message.text) {
      const messageText = event.message.text;
      console.log(`Received message from ${senderId}: ${messageText}`);

      try {
        // Xử lý tin nhắn qua chatbot service
        const response = await chatbotService.processMessage(senderId, messageText);

        if (response) {
          // Gửi text response
          await this.sendMessage(senderId, response.text);

          // Gửi ảnh nếu có
          if (response.images && response.images.length > 0) {
            for (const image of response.images) {
              await this.sendImage(senderId, image.image_url);
            }
          }
        }
      } catch (error) {
        console.error('Error processing message:', error);
        await this.sendMessage(senderId, 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại!');
      }
    }
  }

  async sendMessage(recipientId, text) {
    const pageAccessToken = await this.getPageToken();
    if (!pageAccessToken) {
      console.error('Page access token not configured');
      return;
    }

    const messageData = {
      recipient: { id: recipientId },
      message: { text: text }
    };

    try {
      await axios.post(
        `https://graph.facebook.com/v18.0/me/messages?access_token=${pageAccessToken}`,
        messageData
      );
      console.log('Message sent successfully');
    } catch (error) {
      console.error('Error sending message:', error.response?.data || error.message);
    }
  }

  async sendImage(recipientId, imageUrl) {
    const pageAccessToken = await this.getPageToken();
    if (!pageAccessToken) return;

    const messageData = {
      recipient: { id: recipientId },
      message: {
        attachment: {
          type: 'image',
          payload: { url: imageUrl }
        }
      }
    };

    try {
      await axios.post(
        `https://graph.facebook.com/v18.0/me/messages?access_token=${pageAccessToken}`,
        messageData
      );
    } catch (error) {
      console.error('Error sending image:', error.response?.data || error.message);
    }
  }

  async getPageToken() {
    return new Promise((resolve, reject) => {
      db.get('SELECT value FROM settings WHERE key = ?', ['facebook_page_token'], (err, row) => {
        if (err) reject(err);
        else resolve(row ? row.value : null);
      });
    });
  }

  // OAuth callback để lấy token từ Facebook
  async handleOAuthCallback(req, res) {
    const code = req.query.code;
    
    if (!code) {
      return res.status(400).send('Authorization code not found');
    }

    try {
      // Exchange code for access token
      const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
        params: {
          client_id: process.env.FACEBOOK_APP_ID,
          client_secret: process.env.FACEBOOK_APP_SECRET,
          redirect_uri: `${req.protocol}://${req.get('host')}/api/facebook/callback`,
          code: code
        }
      });

      const accessToken = tokenResponse.data.access_token;

      // Get page info
      const pagesResponse = await axios.get('https://graph.facebook.com/v18.0/me/accounts', {
        params: { access_token: accessToken }
      });

      const pages = pagesResponse.data.data;
      
      if (pages && pages.length > 0) {
        // Lấy page đầu tiên (có thể cho user chọn sau)
        const page = pages[0];
        
        // Lưu token và page ID
        await this.saveFacebookConfig(page.access_token, page.id, page.name);

        res.send(`
          <html>
            <head><title>Kết nối thành công</title></head>
            <body style="font-family: Arial; text-align: center; padding: 50px;">
              <h2>✅ Kết nối Facebook Page thành công!</h2>
              <p>Page: <strong>${page.name}</strong></p>
              <p>Page ID: ${page.id}</p>
              <a href="/admin/dashboard">Quay lại Dashboard</a>
            </body>
          </html>
        `);
      } else {
        res.status(400).send('No pages found');
      }
    } catch (error) {
      console.error('OAuth error:', error.response?.data || error.message);
      res.status(500).send('Error connecting to Facebook');
    }
  }

  async saveFacebookConfig(token, pageId, pageName) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('UPDATE settings SET value = ? WHERE key = ?', [token, 'facebook_page_token']);
        db.run('UPDATE settings SET value = ? WHERE key = ?', [pageId, 'facebook_page_id']);
        db.run('UPDATE settings SET value = ? WHERE key = ?', [pageName, 'facebook_page_name'], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    });
  }

  // Generate OAuth URL
  getOAuthUrl(req) {
    const redirectUri = `${req.protocol}://${req.get('host')}/api/facebook/callback`;
    const scope = 'pages_messaging,pages_read_engagement,pages_manage_metadata';
    
    return `https://www.facebook.com/v18.0/dialog/oauth?client_id=${process.env.FACEBOOK_APP_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`;
  }
}

module.exports = new FacebookController();
