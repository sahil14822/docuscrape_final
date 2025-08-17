import { scrapeWebsite, generatePDF } from './scraper-simple.js';

async function testTextGeneration() {
    try {
        console.log('🧪 Testing text document generation...');
        
        // Test with sample content
        const testContent = {
            title: 'Test Document',
            description: 'This is a test document',
            content: 'This is sample content for testing the text document generation. It should work without any PDF library issues.',
            url: 'https://example.com/test'
        };
        
        console.log('📝 Test content:', testContent);
        
        // Generate document
        const result = await generatePDF(testContent, 'test-123');
        
        console.log('✅ Document generated successfully!');
        console.log('📁 Filename:', result.filename);
        console.log('📊 Content type:', result.contentType);
        console.log('📏 Data size:', result.data.length, 'bytes');
        console.log('📄 Data preview:', result.data.toString('utf8').substring(0, 100) + '...');
        
        return result;
    } catch (error) {
        console.error('❌ Test failed:', error);
        throw error;
    }
}

// Run the test
testTextGeneration()
    .then(() => console.log('🎉 All tests passed!'))
    .catch(() => console.log('�� Tests failed!'));
