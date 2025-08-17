@echo off
echo 🧹 Cleaning up old dependencies...
rmdir /s /q node_modules
del package-lock.json

echo 📦 Installing fresh dependencies...
npm install

echo 🚀 Deploying to Vercel...
vercel --prod

echo ✅ Deployment complete!
pause
