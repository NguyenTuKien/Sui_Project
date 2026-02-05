# Script to fix dependencies
Write-Host "Cleaning cache and node_modules..."
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Write-Host "Installing dependencies..."
npm install
Write-Host "Done! Now run: npm run dev"
