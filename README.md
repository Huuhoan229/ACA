# 🤖 AI Chatbot cho Facebook Messenger

Hệ thống chatbot AI hoàn chỉnh với web admin dashboard, tích hợp Facebook Messenger, hỗ trợ nhiều AI providers (OpenAI, Gemini, Groq).

## ✨ Tính năng

### 🎯 Core Features
- ✅ Kết nối Facebook Page qua OAuth (không cần nhập token thủ công)
- ✅ Chatbot AI thông minh với bộ nhớ ngữ cảnh (10 tin nhắn gần nhất)
- ✅ Training AI với System Prompt tùy chỉnh
- ✅ Luật Thép (Iron Rules) - Quy tắc bắt buộc AI phải tuân thủ
- ✅ Quản lý sản phẩm & quà tặng
- ✅ Kho ảnh - Bot tự động gửi ảnh phù hợp dựa trên mô tả
- ✅ Thu thập thông tin khách hàng (Tên, SĐT, Địa chỉ)
- ✅ Thống kê chi phí AI theo tokens & VNĐ
- ✅ Bật/tắt bot dễ dàng
- ✅ Responsive design - Hoạt động tốt trên mobile

### 🤖 AI Providers Hỗ Trợ
1. **Google Gemini** (Khuyên dùng - RẺ NHẤT)
   - Gemini 1.5 Flash: $0.075/$0.30 per 1M tokens
   - FREE tier: 15 requests/phút

2. **Groq** (NHANH NHẤT)
   - Llama 3.1 8B: $0.05/$0.08 per 1M tokens
   - Llama 3.1 70B: $0.59/$0.79 per 1M tokens

3. **OpenAI**
   - GPT-4o Mini: $0.15/$0.60 per 1M tokens
   - GPT-3.5 Turbo: $0.50/$1.50 per 1M tokens

## 🚀 Cài đặt & Triển khai

### 1️⃣ Chuẩn bị

#### Tạo Facebook App
1. Truy cập https://developers.facebook.com/apps
2. Tạo app mới, chọn loại "Business"
3. Thêm sản phẩm "Messenger"
4. Lấy App ID và App Secret
5. Trong phần Messenger Settings:
   - Tạo Page Access Token
   - Thêm Webhook (sẽ cấu hình sau)

#### Lấy API Keys
- **Gemini**: https://makersuite.google.com/app/apikey (FREE)
- **Groq**: https://console.groq.com/keys (FREE)
- **OpenAI**: https://platform.openai.com/api-keys (Trả phí)

### 2️⃣ Deploy lên Koyeb

#### Bước 1: Push code lên GitHub
```bash
# Tại thư mục dự án
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

#### Bước 2: Deploy trên Koyeb
1. Truy cập https://www.koyeb.com/
2. Đăng ký/Đăng nhập tài khoản
3. Click "Create App" → "Deploy from GitHub"
4. Chọn repository vừa push
5. Cấu hình:
   - **Builder**: Docker (hoặc Buildpack)
   - **Instance Type**: Free (hoặc Nano)
   - **Region**: Chọn gần Việt Nam (Singapore)
   - **Port**: 3000

#### Bước 3: Cấu hình Environment Variables
Trong phần Environment Variables, thêm:

```env
PORT=3000
NODE_ENV=production
SESSION_SECRET=random-secret-key-change-this

# Facebook
FACEBOOK_APP_ID=your-app-id
FACEBOOK_APP_SECRET=your-app-secret
FACEBOOK_VERIFY_TOKEN=random-verify-token-123

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password

# AI - Chọn một trong các options
# Option 1: Gemini (KHUYÊN DÙNG - RẺ)
GOOGLE_GEMINI_API_KEY=your-gemini-api-key
AI_PROVIDER=gemini
AI_MODEL=gemini-1.5-flash

# Option 2: Groq (NHANH)
GROQ_API_KEY=your-groq-api-key
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant

# Option 3: OpenAI
OPENAI_API_KEY=your-openai-api-key
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini
```

#### Bước 4: Deploy
- Click "Deploy"
- Đợi 2-3 phút để build & deploy
- Lấy URL public (ví dụ: `https://your-app-name.koyeb.app`)

### 3️⃣ Cấu hình Facebook Webhook

1. Quay lại Facebook Developer Console
2. Vào Messenger → Settings → Webhooks
3. Click "Add Callback URL":
   - **Callback URL**: `https://your-app-name.koyeb.app/api/webhook`
   - **Verify Token**: Token bạn đã đặt trong `FACEBOOK_VERIFY_TOKEN`
4. Subscribe to fields:
   - `messages`
   - `messaging_postbacks`
   - `message_deliveries`
   - `message_reads`
5. Click "Verify and Save"

### 4️⃣ Kết nối Facebook Page

1. Truy cập dashboard: `https://your-app-name.koyeb.app/admin/dashboard`
2. Click "Đăng nhập với Facebook"
3. Chọn Page bạn muốn kết nối
4. Cấp quyền cần thiết
5. Hoàn tất!

## 📖 Sử dụng

### Dashboard
- Xem thống kê tổng quan
- Bật/tắt bot
- Kết nối/Ngắt kết nối Facebook Page

### Quản lý Sản phẩm
1. Vào "Chat AI" → "Sản phẩm & Quà tặng"
2. Click "Thêm sản phẩm"
3. Điền thông tin:
   - Tên sản phẩm
   - Giá
   - Mô tả
   - Upload ảnh
   - Chọn Freeship
   - Chọn quà tặng kèm theo
4. Click "Lưu"

### Training AI
1. Vào "Chat AI" → "Cấu hình AI"
2. Phần "Training AI - System Prompt":
   - Viết hướng dẫn cho AI về cách trả lời
   - Ví dụ: "Bạn là nhân viên bán hàng chuyên nghiệp, thân thiện..."
3. Phần "Luật Thép":
   - Viết các quy tắc AI KHÔNG được vi phạm
   - Ví dụ: "Không được bịa giá sản phẩm"

### Kho ảnh
1. Vào "Chat AI" → "Kho ảnh"
2. Chọn sản phẩm
3. Upload ảnh
4. Viết mô tả (ví dụ: "hướng dẫn sử dụng", "kích thước chi tiết")
5. Bot sẽ tự động gửi ảnh khi khách hỏi về nội dung liên quan

### Thống kê chi phí
- Vào "Chat AI" → "Thống kê chi phí"
- Xem chi tiết tokens & chi phí
- Lọc theo ngày/tháng/năm

## 🔧 Development (Local)

```bash
# Clone repo
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd facebook-chatbot-ai

# Install dependencies
npm install

# Copy và cấu hình .env
cp .env.example .env
# Sửa file .env với thông tin của bạn

# Run
npm start

# hoặc với nodemon (auto-reload)
npm run dev
```

## 📁 Cấu trúc thư mục

```
facebook-chatbot-ai/
├── src/
│   ├── controllers/      # Logic xử lý
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   └── server.js        # Entry point
├── views/               # EJS templates
├── public/              # CSS, JS, images
├── uploads/             # Uploaded files
├── data/                # SQLite database
├── package.json
└── README.md
```

## 🎨 UI/UX Features

- ✨ Modern gradient design
- 🎭 Smooth animations
- 📱 Fully responsive
- 🌙 Professional color scheme
- 🎯 Intuitive navigation
- ⚡ Fast & lightweight

## 💡 Tips & Best Practices

### Chi phí tối ưu
1. **Dùng Gemini 1.5 Flash** cho chi phí thấp nhất
2. Giới hạn "Bộ nhớ ngữ cảnh" ở 5-10 tin nhắn
3. Viết System Prompt ngắn gọn
4. Theo dõi thống kê hàng ngày

### Training AI hiệu quả
1. **System Prompt** nên:
   - Rõ ràng, cụ thể
   - Mô tả tính cách bot
   - Đưa ví dụ cách trả lời

2. **Luật Thép** nên:
   - Liệt kê những gì KHÔNG được làm
   - Ngắn gọn, dễ hiểu
   - Ưu tiên các quy tắc quan trọng

3. **Mô tả sản phẩm**:
   - Chi tiết, đầy đủ
   - Có thông tin giá, tính năng
   - Mention freeship/quà tặng

## 🐛 Troubleshooting

### Bot không trả lời
- Kiểm tra bot có BẬT không
- Kiểm tra Facebook Page đã kết nối chưa
- Xem logs trong Koyeb dashboard
- Kiểm tra API key AI có hợp lệ không

### Webhook verification failed
- Kiểm tra FACEBOOK_VERIFY_TOKEN khớp với Facebook
- Kiểm tra Callback URL đúng format
- Đảm bảo app đang chạy (Koyeb status = Running)

### Chi phí cao
- Giảm bộ nhớ ngữ cảnh
- Dùng model rẻ hơn (Gemini Flash)
- Viết System Prompt ngắn gọn hơn

## 📞 Support

- GitHub Issues: [Link to repo issues]
- Email: your-email@example.com

## 📄 License

MIT License - Tự do sử dụng cho mục đích thương mại và cá nhân.

---

Được tạo bởi Claude AI 🤖
