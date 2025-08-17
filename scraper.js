import puppeteer from 'puppeteer';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

// Fallback HTTP scraper for serverless environments
async function fallbackScrape(url) {
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const html = await response.text();
        
        // Simple HTML parsing (basic text extraction)
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const title = titleMatch ? titleMatch[1].trim() : 'Scraped Content';
        
        // Remove HTML tags and extract text
        const textContent = html
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        
        return {
            title: title,
            description: textContent.substring(0, 200) + '...',
            content: textContent,
            url: url
        };
    } catch (error) {
        throw new Error(`Fallback scraping failed: ${error.message}`);
    }
}

export async function scrapeWebsite(url) {
    let browser;
    try {
        // Launch browser with serverless-compatible options
        browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--no-first-run',
                '--no-zygote',
                '--disable-gpu',
                '--disable-web-security',
                '--disable-features=VizDisplayCompositor',
                '--disable-extensions',
                '--disable-plugins',
                '--disable-images',
                '--disable-javascript',
                '--disable-background-timer-throttling',
                '--disable-backgrounding-occluded-windows',
                '--disable-renderer-backgrounding',
                '--disable-field-trial-config',
                '--disable-ipc-flooding-protection'
            ],
            ignoreHTTPSErrors: true,
            timeout: 30000
        });

        const page = await browser.newPage();
        
        // Set user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
        
        // Set viewport
        await page.setViewport({ width: 1920, height: 1080 });
        
        // Disable images and other resources for faster loading
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            if (['image', 'stylesheet', 'font'].includes(req.resourceType())) {
                req.abort();
            } else {
                req.continue();
            }
        });
        
        // Navigate to URL
        await page.goto(url, { 
            waitUntil: 'domcontentloaded',
            timeout: 30000 
        });

        // Wait for content to load
        await page.waitForTimeout(2000);

        // Extract content
        const content = await page.evaluate(() => {
            // Remove unwanted elements
            const selectorsToRemove = [
                'nav', 'header', 'footer', 'aside',
                '.advertisement', '.ads', '.sidebar',
                '[class*="ad"]', '[id*="ad"]',
                '.social-share', '.comments',
                '.related-posts', '.recommendations',
                'script', 'style', 'iframe'
            ];

            selectorsToRemove.forEach(selector => {
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => el.remove());
            });

            // Get main content
            let mainContent = '';
            
            // Try to find main content area
            const mainSelectors = [
                'main',
                '[role="main"]',
                '.main-content',
                '.content',
                '.post-content',
                '.article-content',
                '.entry-content',
                'article',
                '.post',
                '.entry'
            ];

            let mainElement = null;
            for (const selector of mainSelectors) {
                mainElement = document.querySelector(selector);
                if (mainElement) break;
            }

            if (!mainElement) {
                // Fallback to body content
                mainElement = document.body;
            }

            // Extract text content
            const extractText = (element) => {
                let text = '';
                
                // Get headings
                const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
                headings.forEach(heading => {
                    text += `\n\n${heading.textContent.trim()}\n`;
                });

                // Get paragraphs
                const paragraphs = element.querySelectorAll('p');
                paragraphs.forEach(p => {
                    const pText = p.textContent.trim();
                    if (pText.length > 30) { // Lower threshold for more content
                        text += `\n\n${pText}`;
                    }
                });

                // Get lists
                const lists = element.querySelectorAll('ul, ol');
                lists.forEach(list => {
                    const items = list.querySelectorAll('li');
                    items.forEach(item => {
                        text += `\n• ${item.textContent.trim()}`;
                    });
                });

                return text;
            };

            mainContent = extractText(mainElement);

            // Get page title
            const title = document.title || 'Scraped Content';
            
            // Get meta description
            const metaDesc = document.querySelector('meta[name="description"]');
            const description = metaDesc ? metaDesc.getAttribute('content') : '';

            return {
                title: title.trim(),
                description: description.trim(),
                content: mainContent.trim(),
                url: window.location.href
            };
        });

        await browser.close();
        return content;

    } catch (error) {
        if (browser) {
            try {
                await browser.close();
            } catch (closeError) {
                console.error('Error closing browser:', closeError);
            }
        }
        
        console.log('Puppeteer failed, trying fallback scraper...');
        
        // Try fallback scraper
        try {
            return await fallbackScrape(url);
        } catch (fallbackError) {
            throw new Error(`Both Puppeteer and fallback scraping failed. Puppeteer: ${error.message}, Fallback: ${fallbackError.message}`);
        }
    }
}

export async function generatePDF(content, jobId) {
    try {
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage();
        const { width, height } = page.getSize();
        
        // Add title
        const titleFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const titleFontSize = 24;
        const titleText = content.title || 'Scraped Content';
        const titleWidth = titleFont.widthOfTextAtSize(titleText, titleFontSize);
        const titleX = (width - titleWidth) / 2;
        
        page.drawText(titleText, {
            x: titleX,
            y: height - 50,
            size: titleFontSize,
            font: titleFont,
            color: rgb(0, 0, 0)
        });

        // Add URL
        const urlFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const urlFontSize = 10;
        page.drawText(`Source: ${content.url}`, {
            x: 50,
            y: height - 80,
            size: urlFontSize,
            font: urlFont,
            color: rgb(0.5, 0.5, 0.5)
        });

        // Add content
        const contentFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const contentFontSize = 12;
        const lineHeight = contentFontSize * 1.2;
        let currentY = height - 120;

        // Split content into lines that fit the page width
        const maxWidth = width - 100; // 50px margin on each side
        const words = content.content.split(' ');
        let currentLine = '';

        for (const word of words) {
            const testLine = currentLine + (currentLine ? ' ' : '') + word;
            const testWidth = contentFont.widthOfTextAtSize(testLine, contentFontSize);
            
            if (testWidth > maxWidth && currentLine) {
                // Draw current line and start new line
                page.drawText(currentLine, {
                    x: 50,
                    y: currentY,
                    size: contentFontSize,
                    font: contentFont,
                    color: rgb(0, 0, 0)
                });
                
                currentY -= lineHeight;
                currentLine = word;
                
                // Check if we need a new page
                if (currentY < 50) {
                    const newPage = pdfDoc.addPage();
                    currentY = height - 50;
                }
            } else {
                currentLine = testLine;
            }
        }

        // Draw the last line
        if (currentLine) {
            page.drawText(currentLine, {
                x: 50,
                y: currentY,
                size: contentFontSize,
                font: contentFont,
                color: rgb(0, 0, 0)
            });
        }

        // Return PDF bytes instead of saving to file
        const pdfBytes = await pdfDoc.save();
        const filename = `document_${jobId}.pdf`;
        
        return {
            filename,
            data: pdfBytes,
            contentType: 'application/pdf'
        };
    } catch (error) {
        throw new Error(`Failed to generate PDF: ${error.message}`);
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
