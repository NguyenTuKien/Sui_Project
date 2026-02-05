# 🔴 LỖI NETWORK MISMATCH

## Vấn đề: 
Sui Wallet trên web và terminal đang ở **KHÁC network**!

## ✅ GIẢI PHÁP:

### Bước 1: Kiểm tra Sui Wallet Extension

1. **Mở Sui Wallet**
2. **Nhấn Settings (⚙️)**
3. **Chọn "Network"**
4. **PHẢI chọn: "Testnet"** (KHÔNG phải Mainnet hay Devnet)
5. **Đóng và mở lại wallet**

### Bước 2: Kiểm tra địa chỉ ví

Trong Sui Wallet phải thấy:
```
0x9f22973f465a6488d69797e3ec8001b68abdc9525338a8ce448db9120c3eb673
```

### Bước 3: Test

1. **Reload trang** http://localhost:3000 (Ctrl+Shift+R)
2. **Kết nối ví**
3. **Thử tạo sự kiện**

---

## Nếu VẪN LỖI:

Package có thể đã bị xóa khỏi testnet. Deploy lại:

```powershell
# Xóa published record
Remove-Item Published.toml

# Deploy lại
sui client publish --gas-budget 100000000

# Copy PACKAGE_ID mới
# Update vào .env.local
# Restart dev server
```

---

## TÓM LẠI:

**Terminal:** testnet ✅  
**Sui Wallet:** ??? ❌ ← Cần kiểm tra!

**CẢ HAI PHẢI Ở TESTNET!**
