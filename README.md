# 📚 EnglishGo - Học tiếng Anh dễ hiểu, từng bước mỗi ngày

**EnglishGo** là một trang web học tiếng Anh trực quan và thân thiện, được thiết kế giúp học sinh (đặc biệt là lớp 6–9) học tập dễ dàng, ghi nhớ nhanh chóng và tự ôn luyện hiệu quả qua từng bài học ngắn gọn.

---

## ✨ Tính năng chính

- 📖 **Bài học ngắn gọn**: Thiết kế thời lượng 5–10 phút, bám sát nội dung chương trình cốt lõi.
- 🎥 **Học trực quan qua Video & Tài liệu**: Tích hợp video minh họa sinh động cùng các tài liệu học tập phong phú.
- 📝 **Ghi chú thông minh**: Cho phép học sinh ghi chú, đánh dấu các từ vựng và cấu trúc quan trọng trong bài học.
- ✍️ **Luyện tập & Kiểm tra**: Các đề kiểm tra nhanh (15 phút, kiểm tra kết thúc Unit) kèm tính năng chấm điểm và sửa lỗi trực tiếp.
- ⚡ **Giao diện hiện đại & Mượt mà**: Responsive toàn diện trên thiết bị di động, tablet và máy tính. Tích hợp hiệu ứng cuộn trang động (Reveal) đẹp mắt.

---

## 📁 Cấu trúc thư mục dự án

```text
EnglishGo_Test15_ButtonIconsFixed/
├── 📂 icons/               # Chứa các icon SVG dùng cho giao diện
├── 📂 images/              # Chứa hình ảnh minh họa cho bài học và trang trí
├── 📂 videos/              # Chứa các video bài giảng (Ví dụ: unit-1-greetings.mp4)
├── 📄 index.html           # Trang chủ giới thiệu & bài học nổi bật
├── 📄 lessons.html         # Danh sách toàn bộ các bài học
├── 📄 unit-1.html          # Chi tiết bài học Unit 1 (Greetings)
├── 📄 tests.html           # Danh sách các đề kiểm tra
├── 📄 test-15-greetings.html # Giao diện làm bài kiểm tra 15 phút Unit 1
├── 📄 style.css            # Stylesheet chính chứa toàn bộ giao diện CSS
├── 📄 script.js            # Xử lý logic động (ghi chú, làm bài thi, menu điều hướng...)
└── 📄 README.md            # Tài liệu giới thiệu dự án (Tệp này)
```

---

## 🚀 Cách chạy dự án dưới máy cục bộ (Local)

Vì đây là dự án Web thuần (HTML/CSS/JS), bạn không cần cài đặt các môi trường chạy phức tạp:
1. Nhấp đúp chuột vào tệp [index.html](file:///c:/Users/84923/Downloads/EnglishGo_Test15_ButtonIconsFixed/index.html) để mở trang web bằng trình duyệt bất kỳ.
2. Hoặc sử dụng các công cụ hỗ trợ như extension **Live Server** trên VS Code để có trải nghiệm tải trang thời gian thực tốt nhất.

---

## 🛠️ Công nghệ sử dụng

- **HTML5 & CSS3** (Vanilla CSS với phong cách thiết kế hiện đại, responsive layout linh hoạt).
- **JavaScript ES6** (Vanilla JS xử lý tương tác DOM, lưu trữ trạng thái ghi chú bằng LocalStorage).
- **Font Awesome 6** & **Google Fonts** (Font chữ *Inter* thanh lịch).
