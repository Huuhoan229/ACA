#!/bin/bash

echo "🤖 Facebook AI Chatbot - Setup Script"
echo "======================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js chưa được cài đặt"
    echo "Vui lòng cài Node.js từ: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo "✅ NPM version: $(npm -v)"
echo ""

# Install dependencies
echo "📦 Đang cài đặt dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Lỗi khi cài đặt dependencies"
    exit 1
fi

echo "✅ Đã cài đặt dependencies thành công"
echo ""

# Create .env if not exists
if [ ! -f .env ]; then
    echo "📝 Đang tạo file .env..."
    cp .env.example .env
    echo "✅ Đã tạo file .env từ .env.example"
    echo ""
    echo "⚠️  LƯU Ý: Vui lòng sửa file .env với thông tin của bạn:"
    echo "   - FACEBOOK_APP_ID"
    echo "   - FACEBOOK_APP_SECRET"
    echo "   - GOOGLE_GEMINI_API_KEY (hoặc AI provider khác)"
    echo ""
else
    echo "✅ File .env đã tồn tại"
fi

# Create necessary directories
mkdir -p data uploads

echo "✅ Đã tạo thư mục data và uploads"
echo ""

# Check if database exists
if [ ! -f data/chatbot.db ]; then
    echo "💾 Database sẽ được tạo tự động khi khởi động server"
fi

echo "======================================"
echo "✨ Setup hoàn tất!"
echo ""
echo "📚 Các bước tiếp theo:"
echo "1. Sửa file .env với API keys của bạn"
echo "2. Chạy: npm start"
echo "3. Truy cập: http://localhost:3000/admin/dashboard"
echo ""
echo "📖 Xem thêm: README.md và QUICKSTART.md"
echo "======================================"
