# Portfolio Đoàn Công Khải

UI/UX Designer | B2B/SaaS. Web tĩnh (HTML/CSS/JS thuần, không build), dựng theo khung Figma "New port – new mindset" và token ZEN.Kaiz PRO, brand MyPFLO.

- `index.html`: Dự án (Electric Bird, BlueChain)
- `du-an/electricbird.html`, `du-an/bluechain.html`: trang chi tiết dự án
- `about.html`: Tóm tắt (kinh nghiệm, học vấn, tải CV)
- `playground.html`: Hoạt động 2021 – 2026
- `cv.html`: xem trước CV tiếng Việt và tiếng Anh
- `en/`: bản tiếng Anh đủ 6 trang (`en/index.html`, `about`, `playground`, `cv`, `en/projects/…`), dùng chung `assets/` với bản tiếng Việt; ảnh có chữ tiếng Anh ở `assets/img/en/`. Sửa chữ ở bản tiếng Việt thì sửa cả bản này. Nút VI | EN (dựng trong `assets/theme.js`) mở trang tương ứng theo `data-alt` của `<nav class="menu">` mỗi trang; thêm trang mới thì ghi `data-alt` ở cả hai bản

Tài nguyên:

- `assets/style.css`: toàn bộ giao diện (token CSS khai báo ở `:root` đầu file)
- `assets/mobile.css`: chỉnh riêng cho màn hình ≤ 900px, nạp sau `style.css`
- `assets/menu.js`: menu hamburger trên mobile | `assets/case-nav.js`: nút "Work" cố định khi cuộn ở trang dự án, mục lục đi theo khi đọc, lớp phủ khung demo
- `assets/img/`: ảnh webp; ảnh `*-600w.webp`, `*-960w.webp` là bản nhỏ cho `srcset`

Xem tại https://congkhaidoan.github.io
