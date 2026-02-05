# ⚠️ Cần update dependencies

Project đang dùng phiên bản Sui SDK cũ (`@mysten/wallet-kit` v0.7.0). 

Sui đã chuyển sang dùng `@mysten/dapp-kit` (thay thế wallet-kit).

## Cách update (khuyến nghị sau khi demo):

```powershell
# Xóa packages cũ
npm uninstall @mysten/wallet-kit

# Cài packages mới
npm install @mysten/sui.js@latest @mysten/dapp-kit@latest @tanstack/react-query

# Update code để dùng dapp-kit
```

## Tạm thời:

Đã bỏ import CSS để project chạy được. Nếu UI wallet có vấn đề về style, có thể cần thêm CSS custom.

Tham khảo: https://sdk.mystenlabs.com/dapp-kit
