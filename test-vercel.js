import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3002;

// Middleware
app.use(express.json());

// API Routes (must come before static files)
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!' });
});

// Serve static files AFTER API routes
app.use(express.static('public', {
    setHeaders: (res, path) => {
        console.log(`Serving static file: ${path}`);
        if (path.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript');
            res.setHeader('Cache-Control', 'no-cache');
        } else if (path.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css');
            res.setHeader('Cache-Control', 'no-cache');
        } else if (path.endsWith('.html')) {
            res.setHeader('Content-Type', 'text/html');
            res.setHeader('Cache-Control', 'no-cache');
        }
    }
}));

// Serve the main HTML page
app.get('/', (req, res) => {
    console.log('Serving index.html');
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Specific route for app.js to ensure correct MIME type
app.get('/app.js', (req, res) => {
    console.log('Serving app.js with explicit route');
    res.setHeader('Content-Type', 'application/javascript');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(__dirname, 'public', 'app.js'));
});

// Catch-all route for SPA routing (but exclude static files)
app.get('*', (req, res, next) => {
    const path = req.path;
    
    // Skip if it's a static file request
    if (path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg)$/)) {
        return next();
    }
    
    console.log(`Catch-all route for: ${path}`);
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Test server running on http://localhost:${PORT}`);
    console.log(`Test API: http://localhost:${PORT}/api/test`);
    console.log(`Test app.js: http://localhost:${PORT}/app.js`);
});
