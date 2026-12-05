# AKIBA STORE — Japanese Pop Culture E-Commerce Platform

Khóa luận tốt nghiệp chuyên ngành Công nghệ thông tin:  
**Thiết kế và Xây dựng Nền tảng Thương mại Điện tử Kinh doanh Sản phẩm Văn hóa Đại chúng Nhật Bản**

[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2014%20%7C%20Vercel-000000?logo=vercel)](https://akiba-store.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Express.js%20%7C%20Render-46E3B7?logo=render)](https://japanese-pop-culture-ecommerce.onrender.com/api/health)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20Supabase-3ECF8E?logo=supabase)](https://supabase.com)
[![ORM](https://img.shields.io/badge/ORM-Prisma%205-2D3748?logo=prisma)](https://www.prisma.io)

---

## Mục lục

1. [Giới thiệu đề tài](#1-giới-thiệu-đề-tài)
2. [Liên kết triển khai trực tuyến](#2-liên-kết-triển-khai-trực-tuyến)
3. [Giao diện demo hệ thống](#3-giao-diện-demo-hệ-thống)
4. [Kiến trúc và công nghệ sử dụng](#4-kiến-trúc-và-công-nghệ-sử-dụng)
5. [Cấu trúc thư mục dự án](#5-cấu-trúc-thư-mục-dự-án)
6. [Cơ sở dữ liệu](#6-cơ-sở-dữ-liệu)
7. [Hướng dẫn cài đặt và chạy cục bộ](#7-hướng-dẫn-cài-đặt-và-chạy-cục-bộ)
8. [Danh sách API (RESTful Endpoints)](#8-danh-sách-api-restful-endpoints)
9. [Triển khai trên môi trường thực tế](#9-triển-khai-trên-môi-trường-thực-tế)

---

## 1. Giới thiệu đề tài

**Akiba Store** là nền tảng thương mại điện tử chuyên biệt dành cho cộng đồng yêu thích văn hóa đại chúng Nhật Bản (Anime, Manga, Light Novel, Figure, Gunpla và phụ kiện sưu tầm). Hệ thống giải quyết bài toán phân loại sản phẩm theo từng bộ truyện (Series), nhân vật, hãng sản xuất, tình trạng hàng có sẵn hoặc đặt trước (Pre-order), đồng thời tích hợp quy trình mua sắm trực tuyến khép kín từ tìm kiếm đến thanh toán và quản trị vận hành.

### Phân hệ khách hàng
- **Xác thực và bảo mật tài khoản:** Đăng ký, đăng nhập bằng Email/Mật khẩu hoặc Google OAuth, quên mật khẩu và đặt lại mật khẩu qua mã xác thực OTP gửi email, duy trì phiên bằng JWT Access Token kết hợp HttpOnly Refresh Cookie.
- **Khám phá và lọc sản phẩm:** Trang chủ hiển thị sản phẩm nổi bật theo danh mục; trang danh mục hỗ trợ tìm kiếm theo từ khóa, lọc theo Danh mục, Series, tình trạng hàng (`AVAILABLE`, `PRE_ORDER`), sắp xếp và phân trang.
- **Chi tiết sản phẩm và đánh giá:** Thư viện ảnh, thông số chi tiết (hãng sản xuất, nhân vật, tỷ lệ/kích thước, chất liệu, tình trạng đóng gói) và đánh giá 1–5 sao từ người dùng đã đăng nhập.
- **Yêu thích và giỏ hàng:** Lưu danh sách sản phẩm yêu thích (Wishlist), quản lý giỏ hàng đồng bộ trạng thái, tự động tính phí vận chuyển (miễn phí cho đơn từ 1.000.000 VNĐ, mặc định 35.000 VNĐ) và áp dụng mã khuyến mãi Voucher.
- **Đặt hàng và thanh toán:** Hỗ trợ thanh toán khi nhận hàng (COD) và cổng thanh toán trực tuyến VNPay Sandbox/Simulator với cơ chế kiểm tra chữ ký HMAC-SHA512; theo dõi lịch sử đơn hàng theo trạng thái và hỗ trợ hủy đơn ở trạng thái chờ xử lý (`PENDING`).
- **Tài khoản cá nhân:** Cập nhật họ tên, số điện thoại, quản lý sổ địa chỉ giao hàng và đổi mật khẩu.

### Phân hệ quản trị viên (`/admin`)
- **Tổng quan hệ thống:** Theo dõi doanh thu thực tế từ đơn hoàn thành/đã thanh toán, tổng số đơn hàng, sản phẩm tồn kho, khách hàng thành viên, phân bổ 6 trạng thái đơn hàng và bảng đơn hàng mới nhất.
- **Quản lý sản phẩm:** Tìm kiếm theo tên hoặc mã SKU, lọc theo danh mục, thêm mới, chỉnh sửa, xóa sản phẩm và tải ảnh sản phẩm.
- **Quản lý đơn hàng:** Tra cứu theo mã đơn, khách hàng hoặc số điện thoại, lọc theo trạng thái, cập nhật trực tiếp trạng thái xử lý (`PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPING` → `DELIVERED` → `COMPLETED` / `CANCELLED`) và xem hóa đơn chi tiết.
- **Quản lý mã khuyến mãi:** Tạo mới voucher giảm theo phần trăm hoặc số tiền cố định, theo dõi số lượt sử dụng, hạn sử dụng và bật/tắt hiệu lực mã.
- **Quản lý khách hàng:** Tra cứu danh sách tài khoản, email, số điện thoại, vai trò phân quyền (`CUSTOMER` / `ADMIN`), số đơn hàng đã đặt và ngày gia nhập.

---

## 2. Liên kết triển khai trực tuyến

| Thành phần | Nền tảng | Địa chỉ truy cập |
| :--- | :--- | :--- |
| **Giao diện người dùng (Client)** | Vercel | https://akiba-store.vercel.app |
| **Máy chủ Backend API** | Render | https://japanese-pop-culture-ecommerce.onrender.com/api/health |
| **Cơ sở dữ liệu (PostgreSQL)** | Supabase Cloud | Quản lý tập trung trên Supabase (đã bật Row Level Security) |

---

## 3. Giao diện demo hệ thống

### Phân hệ khách hàng

| Trang chủ Akiba Store | Chi tiết sản phẩm & Đánh giá |
| :---: | :---: |
| <img src="https://github.com/user-attachments/assets/a5925a02-8f0f-486d-b0b7-a5e1b781d6fb" alt="Trang chủ Akiba Store" width="380" /> | <img src="https://github.com/user-attachments/assets/2c5a7e3b-b23a-4d4a-81cb-79c64c0af300" alt="Chi tiết sản phẩm và đánh giá" width="350" /> |

| Danh mục & Bộ lọc sản phẩm | Giỏ hàng & Mã giảm giá |
| :---: | :---: |
| <img src="https://github.com/user-attachments/assets/b933f464-3de2-4732-9256-0432994dd97e" alt="Danh sách và bộ lọc sản phẩm" width="420" /> | <img src="https://github.com/user-attachments/assets/a3b3ee38-48bc-4f3f-986a-1907a634dcc2" alt="Giỏ hàng và áp mã Voucher" width="420" /> |

| Cổng thanh toán VNPay Sandbox | Theo dõi đơn mua của tôi |
| :---: | :---: |
| <img src="https://github.com/user-attachments/assets/9ccc77cd-2a84-4cce-b24a-fb88d2fb0765" alt="Cổng thanh toán VNPay" width="420" /> | <img src="https://github.com/user-attachments/assets/23ecc1ed-de95-40f6-911a-2d8730ba61fd" alt="Lịch sử và theo dõi đơn hàng" width="420" /> |

### Phân hệ quản trị viên (`/admin`)

| Tổng quan hệ thống (Dashboard) | Quản lý đơn hàng |
| :---: | :---: |
| <img src="https://github.com/user-attachments/assets/ba398cd1-964a-4c5d-be5d-0472faf4891e" alt="Admin Dashboard" width="420" /> | <img src="https://github.com/user-attachments/assets/ec67cd1f-6a4a-408c-a756-ec914398bbb7" alt="Quản lý đơn hàng Admin" width="420" /> |

---

## 4. Kiến trúc và công nghệ sử dụng

| Tầng | Công nghệ |
| :--- | :--- |
| **Frontend** | Next.js 14.2 (App Router), React 18, TypeScript, Tailwind CSS 3, Zustand, Axios, Lucide React |
| **Backend API** | Node.js, Express.js 4, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Multer |
| **Database & ORM** | PostgreSQL trên Supabase Cloud, Prisma ORM 5.22 |
| **Thanh toán** | VNPay Gateway / Simulator (`vnpay`, checksum HMAC-SHA512) |
| **Triển khai Cloud** | Vercel (Frontend), Render (Backend Web Service), Supabase Cloud (Managed PostgreSQL) |

---

## 5. Cấu trúc thư mục dự án

```text
japanese-pop-culture-ecommerce/
├── client/                         # Ứng dụng Frontend Next.js (App Router)
│   ├── src/
│   │   ├── app/                    # Các trang định tuyến (Home, Auth, Products, Cart, Checkout, Orders, Profile, Wishlist, Admin)
│   │   ├── components/             # Các thành phần giao diện tái sử dụng
│   │   ├── lib/                    # Cấu hình Axios client và hàm tiện ích
│   │   ├── store/                  # Quản lý trạng thái toàn cục bằng Zustand
│   │   └── types/                  # Định nghĩa kiểu dữ liệu TypeScript
│   └── package.json
├── server/                         # Máy chủ Backend Express.js RESTful API
│   ├── prisma/
│   │   ├── schema.prisma           # Lược đồ 21 bảng dữ liệu PostgreSQL
│   │   ├── migrations/             # Lịch sử di trú cơ sở dữ liệu
│   │   └── seed.ts                 # Kịch bản khởi tạo dữ liệu mẫu
│   ├── src/
│   │   ├── config/                 # Cấu hình môi trường, Prisma Client
│   │   ├── controllers/            # Tiếp nhận request và phản hồi chuẩn hóa
│   │   ├── middlewares/            # Xác thực JWT, phân quyền Role, validate Zod, upload ảnh
│   │   ├── routes/                 # Định nghĩa các nhóm endpoint API
│   │   ├── services/               # Xử lý nghiệp vụ lõi
│   │   ├── utils/                  # Tiện ích VNPay, phản hồi JSON
│   │   ├── validations/            # Lược đồ kiểm tra dữ liệu đầu vào
│   │   ├── app.ts                  # Khởi tạo ứng dụng Express & middlewares
│   │   └── server.ts               # Điểm khởi chạy máy chủ HTTP
│   └── package.json
└── README.md
```

---

## 6. Cơ sở dữ liệu

Hệ thống sử dụng cơ sở dữ liệu quan hệ PostgreSQL chuẩn hóa gồm **21 bảng** định nghĩa trong `server/prisma/schema.prisma`:

- **Nhóm người dùng & địa chỉ:** `users`, `addresses`
- **Nhóm danh mục & sản phẩm:** `categories`, `series`, `characters`, `series_characters`, `manufacturers`, `products`, `product_images`, `preorder_batches`
- **Nhóm đơn hàng & thanh toán:** `orders`, `order_items`, `order_status_history`, `payment_transactions`, `vouchers`
- **Nhóm tương tác & tiện ích:** `reviews`, `review_images`, `wishlists`, `cart_items`, `point_transactions`, `notifications`

---

## 7. Hướng dẫn cài đặt và chạy cục bộ

### Yêu cầu môi trường
- Node.js >= 18.x
- npm >= 9.x
- Tài khoản PostgreSQL (local hoặc Supabase Cloud)

### Bước 1: Tải mã nguồn
```bash
git clone https://github.com/DoThinh49/japanese-pop-culture-ecommerce.git
cd japanese-pop-culture-ecommerce
```

### Bước 2: Cấu hình và chạy Backend (`server/`)
1. Tạo tệp `server/.env` với các biến môi trường cần thiết:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

JWT_ACCESS_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"

VNPAY_TMN_CODE="CGXZLS0Z"
VNPAY_HASH_SECRET="your_vnpay_hash_secret"
VNPAY_URL="https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
VNPAY_RETURN_URL="http://localhost:3000/orders/vnpay-return"
VNPAY_USE_SIMULATOR=true

GOOGLE_CLIENT_ID="your_google_client_id"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your_email@gmail.com"
EMAIL_PASS="your_app_password"
```

2. Cài đặt thư viện, khởi tạo Prisma và chạy server:
```bash
cd server
npm install
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed   # Tùy chọn: nạp dữ liệu mẫu ban đầu
npm run dev
```
> Server chạy tại `http://localhost:5000` (kiểm tra tại `http://localhost:5000/api/health`).

Dữ liệu mẫu mặc định sau khi chạy `npm run prisma:seed`:
| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Quản trị viên (`ADMIN`)** | `admin@nihonex.vn` | `AdminPassword123@` |
| **Khách hàng (`CUSTOMER`)** | `otaku@nihonex.vn` | `UserPassword123@` |

### Bước 3: Cấu hình và chạy Frontend (`client/`)
1. Tạo tệp `client/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

2. Cài đặt thư viện và khởi động Next.js:
```bash
cd client
npm install
npm run dev
```
> Giao diện web chạy tại `http://localhost:3000`.

---

## 8. Danh sách API (RESTful Endpoints)

### Sức khỏe hệ thống
- `GET /api/health` — Kiểm tra trạng thái hoạt động của Backend API

### Xác thực và tài khoản (`/api/auth`)
- `POST /api/auth/register` — Đăng ký tài khoản mới
- `POST /api/auth/login` — Đăng nhập bằng email và mật khẩu
- `POST /api/auth/google` — Đăng nhập qua Google OAuth
- `POST /api/auth/forgot-password` — Gửi mã OTP đặt lại mật khẩu qua email
- `POST /api/auth/reset-password` — Xác thực OTP và cập nhật mật khẩu mới
- `POST /api/auth/refresh-token` — Cấp mới Access Token từ Refresh Cookie
- `POST /api/auth/logout` — Đăng xuất và xóa Refresh Cookie
- `GET /api/auth/me` — Lấy thông tin tài khoản hiện tại *(yêu cầu đăng nhập)*
- `PUT /api/auth/profile` — Cập nhật họ tên và số điện thoại *(yêu cầu đăng nhập)*
- `PUT /api/auth/change-password` — Đổi mật khẩu *(yêu cầu đăng nhập)*
- `POST /api/auth/addresses` — Thêm địa chỉ giao hàng *(yêu cầu đăng nhập)*
- `PUT /api/auth/addresses/:id` — Cập nhật địa chỉ giao hàng *(yêu cầu đăng nhập)*
- `PATCH /api/auth/addresses/:id/default` — Đặt địa chỉ giao hàng mặc định *(yêu cầu đăng nhập)*
- `DELETE /api/auth/addresses/:id` — Xóa địa chỉ giao hàng *(yêu cầu đăng nhập)*

### Danh mục & Sản phẩm (`/api/catalog`, `/api/products`)
- `GET /api/catalog/categories` — Danh sách danh mục sản phẩm
- `GET /api/catalog/series` — Danh sách Series Anime/Manga
- `GET /api/catalog/manufacturers` — Danh sách hãng sản xuất
- `GET /api/products` — Danh sách sản phẩm (hỗ trợ tìm kiếm, lọc và phân trang)
- `GET /api/products/featured` — Danh sách sản phẩm nổi bật trang chủ
- `GET /api/products/:slug` — Chi tiết sản phẩm và đánh giá người dùng
- `POST /api/products/:slug/reviews` — Gửi đánh giá 1–5 sao *(yêu cầu đăng nhập)*

### Yêu thích (`/api/wishlist`)
- `GET /api/wishlist` — Danh sách sản phẩm yêu thích của người dùng
- `GET /api/wishlist/ids` — Danh sách ID sản phẩm đã yêu thích
- `POST /api/wishlist/:productId` — Thêm hoặc bỏ khỏi danh sách yêu thích
- `DELETE /api/wishlist/:productId` — Xóa sản phẩm khỏi danh sách yêu thích

### Đơn hàng & Thanh toán (`/api/orders`, `/api/payments`)
- `POST /api/orders` — Tạo đơn hàng mới (COD hoặc VNPay)
- `GET /api/orders/my-orders` — Lịch sử đơn hàng của người dùng
- `GET /api/orders/:orderCode` — Chi tiết đơn hàng theo mã đơn
- `PATCH /api/orders/:orderCode/cancel` — Hủy đơn hàng khi ở trạng thái chờ xử lý
- `GET /api/payments/vnpay/return` — Tiếp nhận và xác thực kết quả thanh toán từ cổng VNPay

### Quản trị hệ thống (`/api/admin`) — Yêu cầu quyền `ADMIN` hoặc `STAFF`
- `GET /api/admin/stats` — Thống kê doanh thu, đơn hàng, tồn kho và người dùng
- `GET /api/admin/products` — Danh sách sản phẩm quản trị
- `POST /api/admin/products` — Tạo sản phẩm mới
- `PUT /api/admin/products/:id` — Cập nhật thông tin sản phẩm
- `DELETE /api/admin/products/:id` — Xóa sản phẩm
- `POST /api/admin/upload` — Tải lên tối đa 10 ảnh sản phẩm
- `GET /api/admin/orders` — Danh sách đơn hàng toàn hệ thống
- `PATCH /api/admin/orders/:id/status` — Cập nhật trạng thái xử lý đơn hàng
- `GET /api/admin/vouchers` — Danh sách mã khuyến mãi
- `POST /api/admin/vouchers` — Tạo mã khuyến mãi mới
- `PATCH /api/admin/vouchers/:id/toggle` — Bật hoặc tắt trạng thái kích hoạt mã khuyến mãi
- `GET /api/admin/users` — Danh sách người dùng và vai trò phân quyền

---

## 9. Triển khai trên môi trường thực tế

Hệ thống sử dụng mô hình triển khai tách biệt 3 dịch vụ trên nền tảng đám mây:

1. **Cơ sở dữ liệu (Supabase Cloud):**
   - Khởi tạo PostgreSQL và chạy `npx prisma migrate deploy` bằng `DIRECT_URL`.
   - Bật Row Level Security (RLS) cho toàn bộ 21 bảng dữ liệu để bảo vệ tầng truy xuất trực tiếp.
2. **Backend API (Render Web Service):**
   - Root Directory: `server`
   - Build Command: `npm install --include=dev && npx prisma generate && npm run build`
   - Start Command: `npm start`
   - Thiết lập đầy đủ các biến môi trường `DATABASE_URL`, `DIRECT_URL`, `CLIENT_URL=https://akiba-store.vercel.app`, khóa JWT và cấu hình VNPay/Email trên Render Dashboard.
3. **Frontend (Vercel):**
   - Root Directory: `client`
   - Biến môi trường: `NEXT_PUBLIC_API_URL=https://japanese-pop-culture-ecommerce.onrender.com/api` và `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
   - Tự động build và phát hành mỗi khi cập nhật nhánh `main`.
