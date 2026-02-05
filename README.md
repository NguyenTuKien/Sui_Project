# 🎉 Event Check-in NFT - Sui Hackathon Project

dApp cho phép tạo sự kiện, check-in bằng QR code, và nhận NFT chứng nhận tham gia với leaderboard real-time.

## ✨ Tính Năng

- ✅ **Tạo Sự Kiện**: Organizer có thể tạo sự kiện với thông tin chi tiết
- ✅ **Check-in bằng QR Code**: Người tham gia quét QR code để check-in
- ✅ **Mint Attendance NFT**: Tự động mint NFT chứng nhận sau khi check-in
- ✅ **Real-time Check-in List**: Organizer xem danh sách check-in real-time
- ✅ **Leaderboard**: Bảng xếp hạng top người check-in sớm nhất
- ✅ **Beautiful UI**: Giao diện hiện đại, responsive

## 🚀 Cài Đặt

### Yêu Cầu

- Node.js 18+ 
- Sui CLI
- Sui Wallet Extension

### Bước 1: Cài đặt dependencies

```bash
npm install
```

### Bước 2: Deploy Smart Contract

```bash
# Build contract
sui move build

# Deploy to testnet
sui client publish --gas-budget 100000000

# Lưu lại PACKAGE_ID từ output và thêm vào .env.local
```

### Bước 3: Cấu hình Environment Variables

Tạo file `.env.local`:

```env
NEXT_PUBLIC_PACKAGE_ID=your_package_id_here
NEXT_PUBLIC_NETWORK=testnet
```

### Bước 4: Chạy Frontend

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) trong trình duyệt.

## 📁 Cấu Trúc Project

```
sui-project/
├── sources/
│   └── EventCheckIn.move      # Smart contract
├── app/
│   ├── page.tsx               # Trang chủ
│   ├── layout.tsx             # Layout
│   └── globals.css            # Styles
├── components/
│   ├── WalletProvider.tsx     # Sui Wallet provider
│   ├── WalletButton.tsx       # Nút kết nối ví
│   ├── CreateEventModal.tsx   # Modal tạo sự kiện
│   ├── CheckInModal.tsx       # Modal check-in QR
│   ├── EventList.tsx          # Danh sách sự kiện
│   └── Leaderboard.tsx        # Bảng xếp hạng
├── Move.toml                  # Move config
└── package.json               # Dependencies
```

## 🎯 Cách Sử Dụng

### Cho Organizer:

1. Kết nối ví Sui
2. Nhấn "Tạo Sự Kiện"
3. Điền thông tin sự kiện (tên, mô tả, thời gian, số lượng người tham gia)
4. Xem danh sách check-in real-time và leaderboard

### Cho Người Tham Gia:

1. Kết nối ví Sui
2. Nhấn "Check-in" và quét QR code của sự kiện
3. Nhận NFT chứng nhận tham gia tự động
4. Xem vị trí trên leaderboard

## 🔧 Smart Contract Functions

- `create_event`: Tạo sự kiện mới
- `check_in`: Check-in và mint NFT
- `get_event_info`: Lấy thông tin sự kiện
- `get_leaderboard`: Lấy bảng xếp hạng
- `has_checked_in`: Kiểm tra đã check-in chưa

## 🛠️ Tech Stack

- **Blockchain**: Sui
- **Smart Contract**: Move
- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS
- **Wallet**: @mysten/wallet-kit
- **QR Code**: qrcode.react, react-qr-reader

## 📝 License

MIT

## 🙏 Credits

Built for Sui Hackathon 2024

cloudflared tunnel run sui-tunnel && npm run dev
# Sui_Project
