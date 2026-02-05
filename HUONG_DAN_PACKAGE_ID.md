# 📦 Hướng Dẫn Lấy PACKAGE_ID

## PACKAGE_ID là gì?

`PACKAGE_ID` là địa chỉ duy nhất của smart contract sau khi bạn deploy lên Sui blockchain. Nó giống như một "địa chỉ nhà" để frontend biết gọi contract nào.

## Cách Lấy PACKAGE_ID

### Bước 1: Deploy Contract

```bash
# Build contract trước
sui move build

# Deploy lên testnet (hoặc mainnet/devnet)
sui client publish --gas-budget 100000000
```

### Bước 2: Tìm PACKAGE_ID trong Output

Sau khi chạy lệnh `publish`, bạn sẽ thấy output như sau:

```
╭──────────────────────────────────────────────────────────────────────╮
│ Created Objects:                                                     │
│  ┌──                                                                 │
│  │ ObjectID: 0x1234567890abcdef1234567890abcdef1234567890abcdef... │
│  │ Sender: 0x...                                                    │
│  │ Owner: Shared                                                    │
│  │ TransactionDigest: ...                                            │
│  └──                                                                 │
│                                                                      │
│ ╭──────────────────────────────────────────────────────────────────╮ │
│ │ PackageID: 0xABCDEF1234567890ABCDEF1234567890ABCDEF1234567890   │ │
│ ╰──────────────────────────────────────────────────────────────────╯ │
╰──────────────────────────────────────────────────────────────────────╯
```

**PACKAGE_ID** là dòng có `PackageID:` - một chuỗi hex bắt đầu bằng `0x`

### Bước 3: Copy và Paste vào .env.local

Tạo file `.env.local` trong thư mục gốc của project:

```env
NEXT_PUBLIC_PACKAGE_ID=0xABCDEF1234567890ABCDEF1234567890ABCDEF1234567890
NEXT_PUBLIC_NETWORK=testnet
```

**Lưu ý:** 
- Copy toàn bộ chuỗi hex (bao gồm cả `0x`)
- Không có khoảng trắng
- Đây là ID duy nhất cho contract của bạn

### Ví dụ thực tế:

Nếu output hiển thị:
```
│ PackageID: 0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b
```

Thì trong `.env.local` bạn sẽ viết:
```env
NEXT_PUBLIC_PACKAGE_ID=0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b
```

## Kiểm tra PACKAGE_ID đã đúng chưa

Sau khi thêm vào `.env.local`, restart dev server:

```bash
# Dừng server (Ctrl+C) và chạy lại
npm run dev
```

Nếu có lỗi "Package not found" hoặc transaction fail, có thể PACKAGE_ID sai. Hãy kiểm tra lại.

## Lưu ý quan trọng

1. **Mỗi lần deploy mới = PACKAGE_ID mới**: Nếu bạn deploy lại contract, sẽ có PACKAGE_ID mới
2. **Testnet vs Mainnet**: PACKAGE_ID trên testnet khác với mainnet
3. **Lưu lại PACKAGE_ID**: Nên lưu lại để dùng sau này, không phải deploy lại mỗi lần

## Cách xem lại PACKAGE_ID đã deploy

Nếu bạn quên PACKAGE_ID, có thể xem lại trong Sui Explorer:
- Vào https://suiexplorer.com
- Tìm transaction publish của bạn
- Xem trong phần "Package" của transaction
