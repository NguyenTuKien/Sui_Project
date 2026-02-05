# Kiểm tra Package trên Sui Explorer

**Package ID cần kiểm tra:**
```
0x5f8a210ae6050a0e97f698917f934d4797b90716798f0732a1e2f6a529d11452
```

**Link trực tiếp:**
https://suiscan.xyz/testnet/object/0x5f8a210ae6050a0e97f698917f934d4797b90716798f0732a1e2f6a529d11452

**Hoặc:**
https://suiexplorer.com/object/0x5f8a210ae6050a0e97f698917f934d4797b90716798f0732a1e2f6a529d11452?network=testnet

---

## Nếu package không tồn tại, thử giải pháp:

### Option 1: Deploy lại với network khác
```bash
# Switch sang devnet
sui client switch --env devnet

# Deploy
sui client publish --gas-budget 100000000
```

### Option 2: Deploy với force
```bash
# Xóa tất cả published records
Remove-Item Published.toml

# Deploy lại
sui client publish --gas-budget 100000000
```

### Option 3: Kiểm tra xem có phải ví web đang dùng network khác không
- Mở Sui Wallet
- Settings → Network
- **PHẢI chọn Testnet**
- Reload trang và thử lại
