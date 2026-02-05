# 🚀 Hướng Dẫn Deploy

## Bước 1: Deploy Smart Contract

```bash
# Build contract
sui move build

# Deploy to testnet (đảm bảo đã có testnet account)
sui client publish --gas-budget 100000000

# Lưu lại PACKAGE_ID từ output
# Ví dụ: Published Objects: [0x1234...5678]
```

## Bước 2: Cấu hình Environment

Tạo file `.env.local` trong thư mục gốc:

```env
NEXT_PUBLIC_PACKAGE_ID=your_package_id_here
NEXT_PUBLIC_NETWORK=testnet
```

## Bước 3: Cài đặt và Chạy Frontend

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000)

## Bước 4: Test Flow

### Tạo Sự Kiện:
1. Kết nối ví Sui
2. Nhấn "Tạo Sự Kiện"
3. Điền thông tin và submit
4. Lưu lại Event Object ID từ transaction

### Check-in:
1. Mở Event và xem QR code
2. Nhấn "Check-in" và quét QR
3. Xác nhận transaction
4. NFT sẽ được mint vào ví

## Lưu Ý

- Đảm bảo ví có đủ SUI để trả gas fee
- Clock object ID trên testnet: `0x6`
- Event objects là shared objects, có thể truy cập công khai
