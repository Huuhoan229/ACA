# 📊 TỔNG QUAN HỆ THỐNG AI CHATBOT

## 🎯 Mục tiêu dự án
Xây dựng hệ thống chatbot AI hoàn chỉnh cho Facebook Messenger với web admin dashboard chuyên nghiệp, giúp doanh nghiệp tự động hóa việc tư vấn sản phẩm và chăm sóc khách hàng 24/7.

## ✨ Điểm nổi bật

### 1. Kết nối Facebook dễ dàng
- **OAuth Login**: Chỉ cần click "Đăng nhập với Facebook", không cần copy-paste token
- **Tự động setup**: Webhook tự động cấu hình
- **Multi-page support**: Có thể kết nối nhiều page (nếu mở rộng)

### 2. AI thông minh
- **3 AI Providers**: OpenAI, Gemini, Groq - Chọn theo budget
- **Bộ nhớ ngữ cảnh**: Nhớ 10 tin nhắn gần nhất để trả lời có맥락
- **Training linh hoạt**: System Prompt + Iron Rules
- **Chi phí tối ưu**: Gemini Flash chỉ $0.075/1M tokens

### 3. Quản lý sản phẩm chuyên nghiệp
- Upload ảnh, mô tả chi tiết
- Freeship & Quà tặng
- Kho ảnh riêng - Bot tự động gửi ảnh phù hợp
- Bulk actions (thêm hàng loạt)

### 4. Thu thập data khách hàng
- Tự động lưu Facebook ID
- Hỏi thông tin: Tên, SĐT, Địa chỉ
- Export data (future feature)

### 5. Thống kê chi tiết
- Token usage theo thời gian
- Chi phí quy đổi VNĐ
- Filter theo ngày/tháng/năm
- Dashboard tổng quan

### 6. Giao diện đẹp mắt
- Modern gradient design
- Smooth animations
- Responsive - Mobile friendly
- Dark sidebar với accent màu
- Professional color scheme

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────┐
│  Facebook User  │
└────────┬────────┘
         │ Messenger
         ▼
┌─────────────────┐
│ Facebook Graph  │
│      API        │
└────────┬────────┘
         │ Webhook
         ▼
┌─────────────────────────────────┐
│      Node.js Backend            │
│  ┌──────────────────────────┐  │
│  │  Express.js Server       │  │
│  │  - Webhook Handler       │  │
│  │  - OAuth Controller      │  │
│  │  - Admin API             │  │
│  └──────────┬───────────────┘  │
│             │                   │
│  ┌──────────▼───────────────┐  │
│  │  Chatbot Service         │  │
│  │  - Context Memory        │  │
│  │  - Customer Info Extract │  │
│  │  - Image Matching        │  │
│  └──────────┬───────────────┘  │
│             │                   │
│  ┌──────────▼───────────────┐  │
│  │  AI Service              │  │
│  │  - OpenAI Integration    │  │
│  │  - Gemini Integration    │  │
│  │  - Groq Integration      │  │
│  │  - Token Tracking        │  │
│  └──────────┬───────────────┘  │
│             │                   │
│  ┌──────────▼───────────────┐  │
│  │  SQLite Database         │  │
│  │  - Products              │  │
│  │  - Customers             │  │
│  │  - Chat History          │  │
│  │  - Token Usage           │  │
│  │  - Settings              │  │
│  └──────────────────────────┘  │
└─────────────────────────────────┘
         │
         ▼
┌─────────────────┐
│  Web Dashboard  │
│  (EJS + CSS)    │
└─────────────────┘
```

## 📂 Cấu trúc Database

### Tables

#### 1. settings
- Cấu hình hệ thống
- AI provider & model
- System prompt & Iron rules
- Facebook credentials
- Bot on/off status

#### 2. products
- Thông tin sản phẩm
- Giá, mô tả, ảnh
- Freeship, quà tặng

#### 3. gifts
- Danh sách quà tặng
- Mô tả, ảnh

#### 4. image_gallery
- Kho ảnh sản phẩm
- Link với product_id
- Mô tả để AI match

#### 5. customers
- Thông tin khách hàng
- Facebook ID (unique)
- Tên, SĐT, Địa chỉ
- Timestamps

#### 6. chat_history
- Lịch sử chat
- Link với customer
- Tin nhắn user & bot
- Dùng cho context memory

#### 7. token_usage
- Thống kê chi phí
- Input/Output tokens
- Cost in VND
- Provider & model info

## 🎨 Design System

### Colors
- **Primary**: #6366f1 (Indigo)
- **Secondary**: #10b981 (Green)
- **Danger**: #ef4444 (Red)
- **Warning**: #f59e0b (Orange)
- **Dark**: #1f2937
- **Sidebar**: #111827 (Almost black)

### Typography
- **Display**: Space Mono (monospace, tech feel)
- **Body**: Work Sans (clean, professional)

### Components
- Gradient cards với hover effects
- Smooth animations (0.3s ease)
- Rounded corners (12-16px)
- Subtle shadows
- Status indicators với pulse animation

## 🔒 Security

### Implemented
- Session-based authentication
- Environment variables for secrets
- Input validation
- SQL injection prevention (prepared statements)
- Rate limiting ready

### To Add (Future)
- Admin login system
- CSRF protection
- Password hashing (bcrypt)
- API rate limiting
- Request logging

## 📈 Scalability

### Current
- SQLite database (good for small-medium scale)
- Single instance deployment
- File-based uploads

### Future Improvements
- Migrate to PostgreSQL/MySQL
- Redis for session & cache
- S3/Cloud storage for uploads
- Load balancing
- Microservices architecture

## 💰 Cost Analysis

### Gemini (Khuyên dùng)
- **Input**: $0.075 / 1M tokens (~1,800đ)
- **Output**: $0.30 / 1M tokens (~7,200đ)
- **FREE Tier**: 15 requests/minute
- **Example**: 1000 conversations/day ≈ 50,000đ/month

### Groq (Llama 3.1 8B)
- **Input**: $0.05 / 1M tokens (~1,200đ)
- **Output**: $0.08 / 1M tokens (~1,920đ)
- **FREE with rate limits**
- Fastest response time

### OpenAI (GPT-4o Mini)
- **Input**: $0.15 / 1M tokens (~3,600đ)
- **Output**: $0.60 / 1M tokens (~14,400đ)
- Best quality but more expensive

### Monthly Cost Estimate
**Gemini Flash với 1000 conversations/day:**
- Average tokens: 500 input + 200 output per conversation
- Monthly: 1000 × 30 = 30,000 conversations
- Input: 30k × 500 = 15M tokens × $0.075 = $1.13
- Output: 30k × 200 = 6M tokens × $0.30 = $1.80
- **Total: ~$3/month (~72,000đ)**

## 🚀 Deployment Options

### 1. Koyeb (Khuyên dùng)
- ✅ FREE tier available
- ✅ Auto-deploy from GitHub
- ✅ Easy SSL/HTTPS
- ✅ Good performance
- Limit: 512MB RAM, 1 vCPU

### 2. Heroku
- ✅ Popular, easy to use
- ❌ No free tier anymore
- Starting: $7/month

### 3. Railway
- ✅ $5 free credit
- ✅ Easy setup
- After credit: Pay as you go

### 4. Render
- ✅ Free tier available
- ✅ Auto-deploy
- Slower than Koyeb

### 5. VPS (DigitalOcean, Vultr)
- ✅ Full control
- ✅ Better performance
- ❌ Need to manage server
- Starting: $4-5/month

## 📱 Mobile Support
- Responsive design
- Touch-friendly buttons
- Collapsible sidebar
- Mobile menu
- Optimized images

## 🎓 Learning Resources

### Technologies Used
- **Backend**: Node.js + Express.js
- **Database**: SQLite3
- **View Engine**: EJS
- **AI**: OpenAI API, Gemini API, Groq API
- **Frontend**: Vanilla JS + CSS3
- **Deployment**: Docker, Koyeb

### Recommended Learning
1. Node.js basics
2. Express.js routing & middleware
3. RESTful API design
4. OAuth 2.0 flow
5. Facebook Graph API
6. Prompt engineering for AI
7. SQL basics
8. Docker containerization

## 🔮 Future Enhancements

### Phase 2
- [ ] Admin login system
- [ ] Multi-user support
- [ ] CSV import/export products
- [ ] Analytics dashboard
- [ ] Conversation search

### Phase 3
- [ ] Instagram integration
- [ ] Zalo integration
- [ ] CRM features
- [ ] Order management
- [ ] Payment integration

### Phase 4
- [ ] Voice messages
- [ ] Video responses
- [ ] Multi-language support
- [ ] Sentiment analysis
- [ ] A/B testing prompts

## 🤝 Contributing
Dự án mở để học tập và phát triển. Mọi đóng góp đều được chào đón!

## 📄 License
MIT License - Tự do sử dụng cho mục đích thương mại.

---

**Version**: 1.0.0
**Last Updated**: January 2026
**Author**: Created with Claude AI
