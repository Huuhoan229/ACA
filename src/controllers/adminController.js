const db = require('../models/database');
const aiService = require('../services/aiService');
const path = require('path');

class AdminController {
  // Dashboard
  async dashboard(req, res) {
    try {
      const stats = await this.getStats();
      const settings = await this.getSettings();
      const oauthUrl = req.app.locals.facebookController.getOAuthUrl(req);
      
      res.render('dashboard', { 
        stats, 
        settings,
        oauthUrl,
        page: 'dashboard'
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error loading dashboard');
    }
  }

  // Products
  async products(req, res) {
    const products = await this.getProducts();
    const gifts = await this.getGifts();
    res.render('products', { products, gifts, page: 'products' });
  }

  async addProduct(req, res) {
    const { name, price, description, freeship, gifts } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO products (name, price, description, image_url, freeship, gifts) VALUES (?, ?, ?, ?, ?, ?)`,
        [name, price, description, image_url, freeship === 'on' ? 1 : 0, gifts || null],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id: this.lastID });
          }
        }
      );
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  async updateProduct(req, res) {
    const { id } = req.params;
    const { name, price, description, freeship, gifts } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : undefined;

    let query = 'UPDATE products SET name = ?, price = ?, description = ?, freeship = ?, gifts = ?';
    let params = [name, price, description, freeship === 'on' ? 1 : 0, gifts || null];

    if (image_url) {
      query += ', image_url = ?';
      params.push(image_url);
    }

    query += ', updated_at = CURRENT_TIMESTAMP WHERE id = ?';
    params.push(id);

    return new Promise((resolve, reject) => {
      db.run(query, params, (err) => {
        if (err) reject(err);
        else resolve();
      });
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  async deleteProduct(req, res) {
    const { id } = req.params;
    
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM products WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  // Gifts
  async addGift(req, res) {
    const { name, description } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO gifts (name, description, image_url) VALUES (?, ?, ?)`,
        [name, description, image_url],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  async deleteGift(req, res) {
    const { id } = req.params;
    
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM gifts WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  // AI Settings
  async aiSettings(req, res) {
    const settings = await this.getSettings();
    const providers = aiService.getProviders();
    res.render('ai-settings', { settings, providers, page: 'ai-settings' });
  }

  async updateSettings(req, res) {
    const updates = req.body;

    try {
      for (const [key, value] of Object.entries(updates)) {
        await new Promise((resolve, reject) => {
          db.run(
            'UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?',
            [value, key],
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  }

  // Image Gallery
  async imageGallery(req, res) {
    const products = await this.getProducts();
    const images = await this.getAllImages();
    res.render('image-gallery', { products, images, page: 'image-gallery' });
  }

  async addImage(req, res) {
    const { product_id, description } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!image_url) {
      return res.status(400).json({ success: false, error: 'No image uploaded' });
    }

    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO image_gallery (product_id, image_url, description) VALUES (?, ?, ?)`,
        [product_id, image_url, description],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  async deleteImage(req, res) {
    const { id } = req.params;
    
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM image_gallery WHERE id = ?', [id], (err) => {
        if (err) reject(err);
        else resolve();
      });
    }).then(() => {
      res.json({ success: true });
    }).catch(err => {
      res.status(500).json({ success: false, error: err.message });
    });
  }

  // Customers
  async customers(req, res) {
    const customers = await this.getCustomers();
    res.render('customers', { customers, page: 'customers' });
  }

  // Billing
  async billing(req, res) {
    const { startDate, endDate } = req.query;
    const usage = await this.getTokenUsage(startDate, endDate);
    const summary = await this.getUsageSummary(startDate, endDate);
    res.render('billing', { usage, summary, startDate, endDate, page: 'billing' });
  }

  // Helper methods
  async getStats() {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT 
          (SELECT COUNT(*) FROM customers) as totalCustomers,
          (SELECT COUNT(*) FROM products) as totalProducts,
          (SELECT COUNT(*) FROM chat_history WHERE created_at >= date('now', '-7 days')) as messagesThisWeek,
          (SELECT SUM(cost_vnd) FROM token_usage WHERE created_at >= date('now', 'start of month')) as costThisMonth
        `,
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });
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

  async getAllImages() {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT ig.*, p.name as product_name 
         FROM image_gallery ig
         LEFT JOIN products p ON ig.product_id = p.id
         ORDER BY ig.created_at DESC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  async getCustomers() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM customers ORDER BY created_at DESC', (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  async getTokenUsage(startDate, endDate) {
    let query = 'SELECT * FROM token_usage';
    const params = [];

    if (startDate || endDate) {
      query += ' WHERE';
      if (startDate) {
        query += ' created_at >= ?';
        params.push(startDate);
      }
      if (endDate) {
        if (startDate) query += ' AND';
        query += ' created_at <= ?';
        params.push(endDate);
      }
    }

    query += ' ORDER BY created_at DESC';

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }

  async getUsageSummary(startDate, endDate) {
    let query = `SELECT 
      SUM(total_tokens) as totalTokens,
      SUM(input_tokens) as totalInputTokens,
      SUM(output_tokens) as totalOutputTokens,
      SUM(cost_vnd) as totalCost,
      COUNT(*) as totalRequests
    FROM token_usage`;
    
    const params = [];

    if (startDate || endDate) {
      query += ' WHERE';
      if (startDate) {
        query += ' created_at >= ?';
        params.push(startDate);
      }
      if (endDate) {
        if (startDate) query += ' AND';
        query += ' created_at <= ?';
        params.push(endDate);
      }
    }

    return new Promise((resolve, reject) => {
      db.get(query, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

module.exports = new AdminController();
