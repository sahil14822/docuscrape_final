import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { fileURLToPath } from 'url';
import { scrapeWebsite, generatePDF, generateDOCX } from './scraper-simple.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
    contentSecurityPolicy: false, // Disable CSP for development
}));
app.use(compression());
app.use(cors());
app.use(express.json());

// In-memory storage for jobs and documents (in production, use a database)
const jobs = new Map();
const documents = new Map(); // Store document data in memory

// API Routes
app.post('/api/scrape', async (req, res) => {
    try {
        const { url, format } = req.body;
        
        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        // Validate URL
        try {
            new URL(url);
        } catch {
            return res.status(400).json({ error: 'Invalid URL format' });
        }

        // Create job
        const jobId = uuidv4();
        const job = {
            id: jobId,
            url,
            format: format || 'pdf',
            status: 'processing',
            progress: 0,
            createdAt: new Date(),
            error: null
        };

        jobs.set(jobId, job);

        // Start processing in background
        processJob(jobId, url, format || 'pdf');

        res.json(job);
    } catch (error) {
        console.error('Error creating job:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.get('/api/scrape/:id', (req, res) => {
    const { id } = req.params;
    const job = jobs.get(id);
    
    if (!job) {
        return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json(job);
});

app.get('/api/documents', (req, res) => {
    const documentsList = Array.from(documents.values())
        .map(doc => ({
            id: doc.id,
            url: doc.url,
            format: doc.format,
            filename: doc.filename,
            createdAt: doc.createdAt,
            completedAt: doc.completedAt
        }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10); // Return last 10 documents
    
    res.json(documentsList);
});

app.get('/api/download/:filename', (req, res) => {
    const { filename } = req.params;
    console.log(`Download request for: ${filename}`);
    
    // Find document by filename
    let document = null;
    for (const doc of documents.values()) {
        if (doc.filename === filename) {
            document = doc;
            break;
        }
    }
    
    if (!document) {
        console.log(`Document not found: ${filename}`);
        return res.status(404).json({ error: 'File not found' });
    }
    
    console.log(`Serving document: ${document.filename}, type: ${document.contentType}, size: ${document.data.length} bytes`);
    
    // Set appropriate headers
    res.setHeader('Content-Type', document.contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${document.filename}"`);
    res.setHeader('Content-Length', document.data.length);
    
    // Send the document data
    res.send(document.data);
    console.log(`Document sent successfully: ${document.filename}`);
});

app.delete('/api/documents/:id', (req, res) => {
    const { id } = req.params;
    const job = jobs.get(id);
    const document = documents.get(id);
    
    if (!job && !document) {
        return res.status(404).json({ error: 'Document not found' });
    }
    
    if (job) jobs.delete(id);
    if (document) documents.delete(id);
    
    res.json({ message: 'Document deleted successfully' });
});

// Background job processing
async function processJob(jobId, url, format) {
    const job = jobs.get(jobId);
    if (!job) return;

    try {
        // Update progress
        job.progress = 10;
        jobs.set(jobId, job);

        // Scrape website
        const content = await scrapeWebsite(url);
        job.progress = 60;
        jobs.set(jobId, job);

        // Generate document
        let documentResult;
        if (format === 'pdf') {
            console.log(`Generating PDF for job ${jobId}`);
            documentResult = await generatePDF(content, jobId);
            console.log(`PDF generated successfully: ${documentResult.filename}, size: ${documentResult.data.length} bytes`);
        } else {
            console.log(`Generating DOCX for job ${jobId}`);
            documentResult = await generateDOCX(content, jobId);
            console.log(`DOCX generated successfully: ${documentResult.filename}, size: ${documentResult.data.length} bytes`);
        }

        // Store document in memory
        const document = {
            id: jobId,
            url: job.url,
            format: job.format,
            filename: documentResult.filename,
            contentType: documentResult.contentType,
            data: documentResult.data,
            createdAt: job.createdAt,
            completedAt: new Date()
        };
        
        documents.set(jobId, document);
        console.log(`Document stored in memory: ${documentResult.filename}`);

        // Update job with success
        job.status = 'completed';
        job.progress = 100;
        job.filename = documentResult.filename;
        job.completedAt = new Date();
        jobs.set(jobId, job);

    } catch (error) {
        console.error('Job processing failed:', error);
        job.status = 'failed';
        job.error = error.message;
        jobs.set(jobId, job);
    }
}

// Serve static files
app.use(express.static('public', {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript');
        } else if (filePath.endsWith('.css')) {
            res.setHeader('Content-Type', 'text/css');
        } else if (filePath.endsWith('.html')) {
            res.setHeader('Content-Type', 'text/html');
        }
    }
}));

// Serve the main HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Catch-all route for SPA routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server (only for local development)
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`DocuScrape server running on port ${PORT}`);
        console.log(`Open http://localhost:${PORT} in your browser`);
    });
}

export default app;
