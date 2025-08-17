Write-Host "🧹 Cleaning up old dependencies..." -ForegroundColor Green
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
}
if (Test-Path "package-lock.json") {
    Remove-Item "package-lock.json"
}

Write-Host "📦 Installing fresh dependencies..." -ForegroundColor Yellow
npm install

Write-Host "🚀 Deploying to Vercel..." -ForegroundColor Cyan
vercel --prod

Write-Host "✅ Deployment complete!" -ForegroundColor Green
Read-Host "Press Enter to continue..."
