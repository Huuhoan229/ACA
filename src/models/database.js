const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Tạo thư mục data nếu chưa có
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DATABASE_PATH || path.join(dataDir, 'chatbot.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Lỗi kết nối database:', err);
  } else {
    console.log('Đã kết nối database SQLite');
    initDatabase();
  }
});

function initDatabase() {
  db.serialize(() => {
    // Bảng cấu hình
    db.run(`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Bảng sản phẩm
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT,
      image_url TEXT,
      freeship BOOLEAN DEFAULT 0,
      gifts TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Bảng quà tặng
    db.run(`CREATE TABLE IF NOT EXISTS gifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Bảng kho ảnh
    db.run(`CREATE TABLE IF NOT EXISTS image_gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER,
      image_url TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )`);

    // Bảng khách hàng
    db.run(`CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      facebook_id TEXT UNIQUE,
      name TEXT,
      phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Bảng lịch sử chat
    db.run(`CREATE TABLE IF NOT EXISTS chat_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      facebook_id TEXT,
      message TEXT,
      sender TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    )`);

    // Bảng thống kê token
    db.run(`CREATE TABLE IF NOT EXISTS token_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      facebook_id TEXT,
      provider TEXT,
      model TEXT,
      input_tokens INTEGER,
      output_tokens INTEGER,
      total_tokens INTEGER,
      cost_vnd REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    )`);

    // Khởi tạo các cấu hình mặc định
    const defaultSettings = [
      { key: 'bot_enabled', value: 'true' },
      { key: 'ai_provider', value: 'gemini' },
      { key: 'ai_model', value: 'gemini-1.5-flash' },
      { key: 'ai_prompt', value: 'Bạn là trợ lý AI chuyên nghiệp, nhiệt tình tư vấn sản phẩm cho khách hàng.' },
      { key: 'iron_rules', value: 'Luôn trả lời dựa trên thông tin sản phẩm có sẵn. Không bịa đặt thông tin. Không thay đổi giá sản phẩm.' },
      { key: 'ask_name', value: 'true' },
      { key: 'ask_phone', value: 'true' },
      { key: 'ask_address', value: 'true' },
      { key: 'facebook_page_token', value: '' },
      { key: 'facebook_page_id', value: '' },
      { key: 'context_messages', value: '10' }
    ];

    const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    defaultSettings.forEach(setting => {
      insertSetting.run(setting.key, setting.value);
    });
    insertSetting.finalize();

    console.log('Database initialized successfully');
  });
}

module.exports = db;
