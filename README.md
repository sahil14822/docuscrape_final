# 🚀 DocuScrape Final - Node.js Web Scraper & Document Generator

A complete web application built entirely with Node.js that scrapes website content and converts it to PDF or Word documents. Features a modern, responsive frontend and a powerful backend with Puppeteer for web scraping.

## ✨ Features

- 🌐 **Website Scraping** - Extract content from any website using Puppeteer
- 📄 **Document Generation** - Convert content to PDF or Word documents
- 🎨 **Modern UI** - Beautiful, responsive interface with glassmorphism design
- ⚡ **Real-time Progress** - Live progress tracking and status updates
- 📱 **Mobile Friendly** - Works perfectly on all devices
- 🔒 **Secure** - Built with security best practices
- 🚀 **Vercel Ready** - Optimized for serverless deployment

## 🏗️ Architecture

This project uses **pure Node.js** for both frontend and backend:

- **Backend**: Express.js server with Puppeteer for web scraping
- **Frontend**: Vanilla HTML/CSS/JavaScript with modern design
- **Document Generation**: PDF-lib for PDFs, docx for Word documents
- **Deployment**: Vercel serverless functions

## 📁 Project Structure

```
docuscrape_final/
├── server.js              # Main Express server
├── scraper.js             # Web scraping and document generation
├── public/                # Frontend files
│   ├── index.html         # Main HTML interface
│   └── app.js            # Frontend JavaScript
├── downloads/             # Generated documents (auto-created)
├── package.json           # Dependencies and scripts
├── vercel.json           # Vercel deployment configuration
└── README.md             # This file
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd docuscrape_final
npm install
```

### 2. Run Locally

```bash
npm run dev
```

Open http://localhost:3000 in your browser

### 3. Build for Production

```bash
npm run build
```

## 🌐 Deploy to Vercel

### Option 1: Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to project directory
cd docuscrape_final

# Deploy to Vercel
vercel

# Follow the prompts and you're done!
```

### Option 2: Vercel Dashboard

1. **Fork/Clone** this repository
2. **Go to** [vercel.com](https://vercel.com)
3. **Click** "New Project"
4. **Import** your GitHub repository
5. **Set Root Directory** to `docuscrape_final`
6. **Click** "Deploy"

## 🔧 API Endpoints

- **POST** `/api/scrape` - Start a new scraping job
- **GET** `/api/scrape/:id` - Get job status and progress
- **GET** `/api/documents` - List recent documents
- **GET** `/api/download/:filename` - Download generated document
- **DELETE** `/api/documents/:id` - Delete a document

## 🎯 How It Works

1. **User enters a website URL** in the beautiful interface
2. **Backend scrapes** the website using Puppeteer with stealth mode
3. **Content is extracted** while removing ads, navigation, and clutter
4. **Document is generated** in the selected format (PDF or Word)
5. **User downloads** the completed document
6. **All processing happens** on Vercel's serverless infrastructure

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Puppeteer** - Web scraping and automation
- **PDF-lib** - PDF generation
- **docx** - Word document generation

### Frontend
- **Vanilla JavaScript** - No frameworks, pure performance
- **CSS3** - Modern styling with glassmorphism effects
- **HTML5** - Semantic markup
- **Font Awesome** - Beautiful icons

### Deployment
- **Vercel** - Serverless hosting platform
- **Serverless Functions** - Scalable backend

## 🔒 Security Features

- **Helmet.js** - Security headers
- **CORS protection** - Cross-origin request handling
- **Input validation** - URL and data validation
- **Rate limiting** - Built-in protection
- **Secure file handling** - Safe document generation

## 📱 Responsive Design

- **Mobile-first** approach
- **Glassmorphism** design language
- **Smooth animations** and transitions
- **Touch-friendly** interface
- **Cross-browser** compatibility

## 🚨 Important Notes

### Function Limits (Vercel)
- **Scraping function**: 60 seconds max duration
- **Memory**: 1024MB per function
- **Cold starts**: First request may be slower

### Browser Limitations
- Puppeteer runs in serverless environment
- Some websites may block automated access
- Consider using headless browser services for production

## 🧪 Testing

Test your deployment with:

```bash
# Test scraping
curl -X POST https://your-app.vercel.app/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","format":"pdf"}'

# Check status
curl https://your-app.vercel.app/api/scrape/[job-id]
```

## 🎉 Benefits

- ✅ **Pure Node.js** - No framework dependencies
- ✅ **Single Platform** - Everything runs on Vercel
- ✅ **No Backend Management** - Serverless functions handle everything
- ✅ **Automatic Scaling** - Vercel handles traffic spikes
- ✅ **Easy Updates** - Just push to GitHub, Vercel auto-deploys
- ✅ **Cost Effective** - Pay only for what you use
- ✅ **Global CDN** - Fast loading worldwide

## 🆘 Troubleshooting

### Common Issues

1. **Puppeteer not working on Vercel**
   - Ensure you're using the latest version
   - Check function timeout settings

2. **Document generation fails**
   - Verify the website is accessible
   - Check function memory limits

3. **CORS errors**
   - Verify CORS configuration in server.js
   - Check Vercel routing configuration

### Getting Help

- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **Function Logs**: Check Vercel dashboard for errors
- **Performance**: Monitor function execution times

## 📄 License

MIT License - feel free to use this project for your own needs!

---

## 🎯 **Ready to Deploy?**

Your DocuScrape application is now perfectly configured for Vercel deployment. Just follow the quick deploy steps above and you'll have a fully functional web scraping application running entirely on Vercel's platform!

**Pure Node.js power with modern design - no external services needed!** ✨
