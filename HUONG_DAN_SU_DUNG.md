# 📖 Hướng Dẫn Sử Dụng Event Check-in NFT

## 🚀 Bước 1: Cài đặt Sui Wallet

1. Cài extension Sui Wallet:
   - Chrome: https://chrome.google.com/webstore/detail/sui-wallet/opcgpfmipidbgpenhmajoajpbobppdil
   - Hoặc truy cập: http://localhost:3000/install-wallet.html

2. Tạo ví mới hoặc import ví có sẵn

3. Chuyển sang **Testnet**:
   - Mở Sui Wallet
   - Settings → Network → Chọn "Testnet"

4. Lấy test SUI từ faucet:
   - Truy cập: https://faucet.sui.io/
   - Paste địa chỉ ví của bạn
   - Nhận 1 SUI test token

## 🏗️ Bước 2: Deploy Smart Contract

```bash
# Build contract
sui move build

# Deploy lên testnet
sui client publish --gas-budget 100000000
```

Sau khi deploy, copy **PACKAGE_ID** và paste vào file `.env.local`:

```env
NEXT_PUBLIC_PACKAGE_ID=0xYOUR_PACKAGE_ID_HERE
NEXT_PUBLIC_NETWORK=testnet
```

## 🎯 Bước 3: Chạy Frontend

```bash
# Cài dependencies (nếu chưa)
npm install

# Chạy dev server
npm run dev
```

Mở http://localhost:3000

## 👥 Bước 4: Sử Dụng dApp

### Cho Organizer (Người tổ chức):

1. **Kết nối ví Sui**
   - Nhấn "Kết Nối Ví"
   - Chọn Sui Wallet
   - Approve connection

2. **Tạo sự kiện mới**
   - Nhấn "Tạo Sự Kiện"
   - Điền thông tin:
     - Tên sự kiện
     - Mô tả
     - Thời gian bắt đầu/kết thúc
     - Số lượng người tham gia tối đa
   - Nhấn "Tạo Sự Kiện"
   - Xác nhận transaction trong Sui Wallet

3. **Xem QR Code**
   - Nhấn vào sự kiện vừa tạo
   - Nhấn icon QR code
   - Hiển thị QR code cho người tham gia quét

4. **Theo dõi real-time**
   - Xem danh sách check-in cập nhật real-time
   - Xem leaderboard top người check-in sớm nhất

### Cho Người tham gia:

1. **Kết nối ví Sui** (giống bước Organizer)

2. **Check-in**
   - Nhấn "Check-in"
   - Nhấn "Bắt Đầu Quét"
   - Cho phép truy cập camera
   - Quét QR code của sự kiện

3. **Nhận NFT**
   - Sau khi check-in thành công
   - NFT sẽ tự động được mint vào ví
   - Xem trong Sui Wallet → Collectibles

4. **Xem vị trí**
   - Kiểm tra vị trí của bạn trên leaderboard
   - Người check-in sớm nhất sẽ ở top 1

## ⚠️ Lưu Ý

- Phải có SUI test token để trả gas fee
- Mỗi người chỉ check-in được 1 lần
- Không thể check-in trước thời gian bắt đầu hoặc sau khi kết thúc
- Sự kiện có giới hạn số người tham gia

## 🐛 Gỡ Lỗi

**Lỗi: "Không tìm thấy ví Sui"**
- Cài đặt Sui Wallet extension
- Reload trang

**Lỗi: "Insufficient gas"**
- Lấy thêm test SUI từ faucet

**Lỗi: "Package not found"**
- Kiểm tra PACKAGE_ID trong `.env.local`
- Deploy lại contract nếu cần

**Camera không hoạt động**
- Cho phép quyền truy cập camera trong browser
- Thử trên HTTPS (localhost OK)

## 📞 Hỗ Trợ

- Sui Discord: https://discord.gg/sui
- Sui Docs: https://docs.sui.io
