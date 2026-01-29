# 🚀 HƯỚNG DẪN KHỞI ĐỘNG NHANH

## Bước 1: Cài đặt Dependencies

```bash
npm install
```

## Bước 2: Cấu hình Environment

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Sửa file `.env` với thông tin của bạn:

### Facebook Configuration
```env
FACEBOOK_APP_ID=your-facebook-app-id-here
FACEBOOK_APP_SECRET=your-facebook-app-secret-here
FACEBOOK_VERIFY_TOKEN=my-custom-verify-token-123
```

### AI Configuration (Chọn 1 trong 3)

#### ⭐ KHUYÊN DÙNG: Google Gemini (RẺ & MẠNH)
```env
GOOGLE_GEMINI_API_KEY=your-gemini-api-key
AI_PROVIDER=gemini
AI_MODEL=gemini-1.5-flash
```

Lấy API key FREE tại: https://makersuite.google.com/app/apikey

#### Groq (NHANH NHẤT - FREE)
```env
GROQ_API_KEY=your-groq-api-key
AI_PROVIDER=groq
AI_MODEL=llama-3.1-8b-instant
```

Lấy API key FREE tại: https://console.groq.com/keys

#### OpenAI (TRẢ PHÍ)
```env
OPENAI_API_KEY=your-openai-api-key
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini
```

## Bước 3: Chạy Local

```bash
npm start
```

Hoặc với auto-reload:

```bash
npm run dev
```

Truy cập: http://localhost:3000/admin/dashboard

## Bước 4: Cấu hình Facebook Webhook (Sau khi deploy)

### A. Tạo Facebook App
1. Vào https://developers.facebook.com/apps
2. "Create App" → Chọn "Business"
3. Nhập tên app
4. Thêm sản phẩm "Messenger"

### B. Lấy thông tin
- App ID: Trong Settings → Basic
- App Secret: Trong Settings → Basic (Show)

### C. Cấu hình Webhook
1. Messenger → Settings → Webhooks
2. Click "Add Callback URL"
3. Điền:
   - Callback URL: `https://YOUR-DOMAIN.com/api/webhook`
   - Verify Token: Giống FACEBOOK_VERIFY_TOKEN trong .env
4. Subscribe to: messages, messaging_postbacks

### D. Thêm Page
1. Messenger → Settings
2. "Add or Remove Pages" → Chọn page
3. Lấy Page Access Token

## Bước 5: Kết nối Facebook Page

1. Vào Dashboard: http://localhost:3000/admin/dashboard
2. Click "Đăng nhập với Facebook"
3. Chọn Page muốn kết nối
4. Done! 🎉

## Bước 6: Test Bot

1. Nhắn tin vào Page Facebook
2. Bot sẽ tự động trả lời
3. Xem logs trong console

## 📦 Deploy lên Koyeb

### 1. Push code lên GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

### 2. Deploy trên Koyeb

1. Vào https://www.koyeb.com
2. "Create App" → "Deploy from GitHub"
3. Chọn repo vừa tạo
4. Cấu hình:
   - Port: 3000
   - Instance: Free hoặc Nano
   - Region: Singapore

5. Thêm Environment Variables (copy từ .env)

6. Click "Deploy"

### 3. Update Webhook URL

Sau khi deploy xong, update Callback URL trong Facebook:
- Old: http://localhost:3000/api/webhook
- New: https://YOUR-APP.koyeb.app/api/webhook

## 🎯 Checklist sau khi setup

- [ ] Bot trả lời được tin nhắn Facebook
- [ ] Dashboard hiển thị thống kê
- [ ] Thêm được sản phẩm
- [ ] Bot tư vấn về sản phẩm
- [ ] Thống kê chi phí hoạt động

## ⚠️ Lưu ý quan trọng

1. **Facebook Verify Token**: Phải GIỐNG NHAU giữa .env và Facebook Webhook
2. **Callback URL**: Phải là HTTPS (production), HTTP chỉ dùng local test
3. **Page Access Token**: Lấy từ Facebook hoặc dùng OAuth login trong dashboard
4. **AI API Key**: Kiểm tra đã kích hoạt và có credit

## 🐛 Troubleshooting

### Bot không trả lời
```bash
# Kiểm tra logs
npm start

# Xem database
sqlite3 data/chatbot.db
SELECT * FROM settings;
```

### Webhook verification failed
- Kiểm tra verify token khớp
- Kiểm tra URL đúng format: /api/webhook
- Đảm bảo server đang chạy

### Lỗi AI API
- Kiểm tra API key hợp lệ
- Kiểm tra provider và model name đúng
- Xem logs để biết lỗi cụ thể

## 📚 Tài liệu thêm

- [README.md](README.md) - Hướng dẫn đầy đủ
- [Facebook Messenger Platform](https://developers.facebook.com/docs/messenger-platform)
- [Google Gemini API](https://ai.google.dev/)
- [Groq API](https://console.groq.com/docs)

---

Chúc bạn thành công! 🚀
