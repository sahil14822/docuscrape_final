import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

// Simple HTTP-based scraper for serverless environments
export async function scrapeWebsite(url) {
    try {
        console.log(`Scraping website: ${url}`);
        
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
                'Upgrade-Insecure-Requests': '1'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const html = await response.text();
        console.log(`HTML content length: ${html.length} characters`);
        
        // Extract title
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const title = titleMatch ? titleMatch[1].trim() : 'Scraped Content';
        
        // Extract meta description
        const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        const description = descMatch ? descMatch[1].trim() : '';
        
        // Remove HTML tags and extract text content
        let textContent = html
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, '')
            .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        
        // Clean up the text content
        textContent = textContent
            .replace(/\n\s*\n/g, '\n\n') // Remove extra blank lines
            .replace(/[^\w\s\.\,\!\?\;\:\-\(\)]/g, '') // Keep only readable characters
            .trim();
        
        // Ensure we have meaningful content
        if (textContent.length < 100) {
            // Try alternative content extraction
            const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            if (bodyMatch) {
                const bodyContent = bodyMatch[1]
                    .replace(/<[^>]+>/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
                if (bodyContent.length > textContent.length) {
                    textContent = bodyContent;
                }
            }
        }
        
        // Limit content length for better document generation
        if (textContent.length > 10000) {
            textContent = textContent.substring(0, 10000) + '...';
        }
        
        console.log(`Extracted content length: ${textContent.length} characters`);
        console.log(`Title: ${title}`);
        
        if (textContent.length === 0) {
            throw new Error('No content could be extracted from the website');
        }
        
        return {
            title: title,
            description: description || textContent.substring(0, 200) + '...',
            content: textContent,
            url: url
        };
    } catch (error) {
        console.error('Scraping error:', error);
        throw new Error(`Failed to scrape website: ${error.message}`);
    }
}

// Create a simple text-based PDF using a different approach
export async function generatePDF(content, jobId) {
    try {
        // Validate content
        if (!content || !content.content || content.content.trim().length === 0) {
            throw new Error('No content available to generate PDF');
        }

        console.log(`Generating PDF for job ${jobId}`);
        console.log(`Content length: ${content.content.length}`);
        console.log(`Title: ${content.title}`);

        // Create a simple HTML-based PDF alternative
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>${content.title || 'Scraped Content'}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        h1 { color: #333; text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
        .source { color: #666; text-align: center; font-size: 14px; margin-bottom: 30px; }
        .content { text-align: justify; }
        @media print { body { margin: 20px; } }
    </style>
</head>
<body>
    <h1>${content.title || 'Scraped Content'}</h1>
    <div class="source">Source: ${content.url}</div>
    <div class="content">${content.content.replace(/\n/g, '<br>')}</div>
</body>
</html>`;

        // Convert HTML to a simple text representation for now
        // This ensures we always have valid content
        const simpleText = `
${content.title || 'Scraped Content'}
=========================================

Source: ${content.url}

${content.content}

Generated on: ${new Date().toISOString()}
        `.trim();

        // For now, let's create a simple text file instead of PDF
        // This will help us test if the issue is with PDF generation or content
        const filename = `document_${jobId}.txt`;
        
        console.log(`Simple text document generated: ${filename}`);
        
        return {
            filename,
            data: Buffer.from(simpleText, 'utf8'),
            contentType: 'text/plain'
        };
    } catch (error) {
        console.error('Document generation error:', error);
        throw new Error(`Failed to generate document: ${error.message}`);
    }
}

export async function generateDOCX(content, jobId) {
    try {
        const doc = new Document({
            sections: [{
                properties: {},
                children: [
                    new Paragraph({
                        text: content.title || 'Scraped Content',
                        heading: HeadingLevel.HEADING_1,
                        alignment: 'center'
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({
                                text: `Source: ${content.url}`,
                                size: 20,
                                color: '666666'
                            })
                        ],
                        alignment: 'center'
                    }),
                    new Paragraph({
                        text: '',
                        spacing: { after: 400 }
                    }),
                    new Paragraph({
                        text: content.content,
                        spacing: { line: 360 }
                    })
                ]
            }]
        });

        const buffer = await Packer.toBuffer(doc);
        const filename = `document_${jobId}.docx`;
        
        return {
            filename,
            data: buffer,
            contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        };
    } catch (error) {
        throw new Error(`Failed to generate DOCX: ${error.message}`);
    }
}
