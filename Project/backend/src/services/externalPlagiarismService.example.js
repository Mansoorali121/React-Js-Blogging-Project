// External Plagiarism Detection Integration Example
// This would check against Google and other websites

const axios = require('axios');

class ExternalPlagiarismService {
  /**
   * Check content against external sources (Wikipedia, Google, etc.)
   * Requires external API subscription
   */
  
  // Option 1: Using Copyscape API (Paid)
  async checkWithCopyscape(content) {
    // Cost: ~$0.10 per check
    const response = await axios.post('https://www.copyscape.com/api/', {
      apiKey: process.env.COPYSCAPE_API_KEY,
      text: content
    });
    
    return {
      externalMatches: response.data.matches,
      isPlagiarized: response.data.percentMatched > 60
    };
  }
  
  // Option 2: Using Google Custom Search API (Free tier available)
  async checkWithGoogle(content) {
    // Get first 100 words
    const snippet = content.split(' ').slice(0, 100).join(' ');
    
    const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
      params: {
        key: process.env.GOOGLE_API_KEY,
        cx: process.env.GOOGLE_SEARCH_ENGINE_ID,
        q: snippet,
        num: 10
      }
    });
    
    // Check if any results match closely
    const matches = response.data.items || [];
    return {
      externalMatches: matches,
      foundOnline: matches.length > 0
    };
  }
  
  // Option 3: Using Plagiarism Checker API
  async checkWithPlagiarismAPI(content) {
    const response = await axios.post('https://plagiarismcheck.org/api/v1/text', {
      apiKey: process.env.PLAGIARISM_API_KEY,
      text: content,
      language: 'en'
    });
    
    return {
      score: response.data.percentPlagiarized,
      sources: response.data.sources,
      isPlagiarized: response.data.percentPlagiarized > 60
    };
  }
}

module.exports = new ExternalPlagiarismService();

/* 
USAGE IN YOUR ROUTE:

const externalCheck = await externalPlagiarismService.checkWithGoogle(content);
const internalCheck = await plagiarismService.checkPlagiarism(content, title);

const finalResult = {
  internalScore: internalCheck.overallScore,
  externalFound: externalCheck.foundOnline,
  externalSources: externalCheck.externalMatches,
  blocked: internalCheck.isPlagiarized || externalCheck.foundOnline
};
*/
