const Blog = require('../models/Blog');

/**
 * Plagiarism Detection Service
 * Checks content against existing published blogs in the database
 */

class PlagiarismService {
  /**
   * Calculate similarity between two strings using Jaccard Similarity
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {number} - Similarity percentage (0-100)
   */
  calculateJaccardSimilarity(str1, str2) {
    // Convert to lowercase and remove HTML tags
    const text1 = this.cleanText(str1);
    const text2 = this.cleanText(str2);

    // Create word sets
    const words1 = new Set(text1.split(/\s+/).filter(word => word.length > 3));
    const words2 = new Set(text2.split(/\s+/).filter(word => word.length > 3));

    // Calculate intersection and union
    const intersection = new Set([...words1].filter(word => words2.has(word)));
    const union = new Set([...words1, ...words2]);

    // Calculate Jaccard similarity
    if (union.size === 0) return 0;
    return (intersection.size / union.size) * 100;
  }

  /**
   * Calculate similarity using N-gram comparison
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @param {number} n - N-gram size (default: 3)
   * @returns {number} - Similarity percentage (0-100)
   */
  calculateNGramSimilarity(str1, str2, n = 3) {
    const text1 = this.cleanText(str1);
    const text2 = this.cleanText(str2);

    const ngrams1 = this.getNGrams(text1, n);
    const ngrams2 = this.getNGrams(text2, n);

    if (ngrams1.size === 0 || ngrams2.size === 0) return 0;

    const intersection = new Set([...ngrams1].filter(ngram => ngrams2.has(ngram)));
    const union = new Set([...ngrams1, ...ngrams2]);

    return (intersection.size / union.size) * 100;
  }

  /**
   * Get N-grams from text
   * @param {string} text - Input text
   * @param {number} n - N-gram size
   * @returns {Set} - Set of n-grams
   */
  getNGrams(text, n) {
    const ngrams = new Set();
    const words = text.split(/\s+/).filter(word => word.length > 0);
    
    for (let i = 0; i <= words.length - n; i++) {
      const ngram = words.slice(i, i + n).join(' ');
      ngrams.add(ngram);
    }
    
    return ngrams;
  }

  /**
   * Clean text by removing HTML tags, special characters, and normalizing
   * @param {string} text - Input text
   * @returns {string} - Cleaned text
   */
  cleanText(text) {
    if (!text) return '';
    
    return text
      .toLowerCase()
      .replace(/<[^>]*>/g, ' ') // Remove HTML tags
      .replace(/&[a-z]+;/gi, ' ') // Remove HTML entities
      .replace(/[^a-z0-9\s]/gi, ' ') // Remove special characters
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  /**
   * Calculate cosine similarity between two texts
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {number} - Similarity percentage (0-100)
   */
  calculateCosineSimilarity(str1, str2) {
    const text1 = this.cleanText(str1);
    const text2 = this.cleanText(str2);

    const words1 = text1.split(/\s+/);
    const words2 = text2.split(/\s+/);

    // Create word frequency maps
    const freq1 = this.getWordFrequency(words1);
    const freq2 = this.getWordFrequency(words2);

    // Get unique words
    const uniqueWords = new Set([...Object.keys(freq1), ...Object.keys(freq2)]);

    // Calculate dot product and magnitudes
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    uniqueWords.forEach(word => {
      const f1 = freq1[word] || 0;
      const f2 = freq2[word] || 0;
      
      dotProduct += f1 * f2;
      magnitude1 += f1 * f1;
      magnitude2 += f2 * f2;
    });

    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);

    if (magnitude1 === 0 || magnitude2 === 0) return 0;

    return (dotProduct / (magnitude1 * magnitude2)) * 100;
  }

  /**
   * Get word frequency map
   * @param {Array} words - Array of words
   * @returns {Object} - Word frequency map
   */
  getWordFrequency(words) {
    const frequency = {};
    words.forEach(word => {
      if (word.length > 3) { // Ignore short words
        frequency[word] = (frequency[word] || 0) + 1;
      }
    });
    return frequency;
  }

  /**
   * Find matching sentences between two texts
   * @param {string} str1 - First string
   * @param {string} str2 - Second string
   * @returns {Array} - Array of matching sentences
   */
  findMatchingSentences(str1, str2) {
    const text1 = this.cleanText(str1);
    const text2 = this.cleanText(str2);

    const sentences1 = text1.split(/[.!?]+/).filter(s => s.trim().length > 20);
    const sentences2 = text2.split(/[.!?]+/).filter(s => s.trim().length > 20);

    const matches = [];

    sentences1.forEach(sent1 => {
      sentences2.forEach(sent2 => {
        const similarity = this.calculateJaccardSimilarity(sent1, sent2);
        if (similarity > 70) { // 70% sentence similarity threshold
          matches.push({
            sentence: sent1.substring(0, 100) + '...',
            similarity: similarity.toFixed(2)
          });
        }
      });
    });

    return matches;
  }

  /**
   * Check plagiarism against existing blogs
   * @param {string} content - Content to check
   * @param {string} title - Title to check
   * @param {string} excludeBlogId - Blog ID to exclude (for updates)
   * @returns {Object} - Plagiarism report
   */
  async checkPlagiarism(content, title, excludeBlogId = null) {
    try {
      // Get all published blogs (excluding current one if editing)
      const query = { 
        status: 'published',
        isVisible: true
      };
      
      if (excludeBlogId) {
        query._id = { $ne: excludeBlogId };
      }

      const existingBlogs = await Blog.find(query)
        .select('title content author slug')
        .populate('author', 'username firstName lastName')
        .limit(100) // Check against last 100 blogs for performance
        .sort({ publishedAt: -1 });

      if (existingBlogs.length === 0) {
        return {
          overallScore: 0,
          isPlagiarized: false,
          matches: [],
          message: 'No existing content to compare against'
        };
      }

      const matches = [];
      let totalSimilarity = 0;
      let maxSimilarity = 0;

      // Check against each existing blog
      for (const blog of existingBlogs) {
        // Calculate multiple similarity metrics
        const jaccardScore = this.calculateJaccardSimilarity(content, blog.content);
        const ngramScore = this.calculateNGramSimilarity(content, blog.content);
        const cosineScore = this.calculateCosineSimilarity(content, blog.content);
        const titleSimilarity = this.calculateJaccardSimilarity(title, blog.title);

        // Weighted average of different metrics
        const contentSimilarity = (jaccardScore * 0.3 + ngramScore * 0.4 + cosineScore * 0.3);
        
        // Boost score if title is also similar
        const finalScore = titleSimilarity > 50 
          ? contentSimilarity * 1.2 
          : contentSimilarity;

        if (finalScore > 30) { // Only record significant matches
          const matchingSentences = this.findMatchingSentences(content, blog.content);
          
          matches.push({
            blogId: blog._id,
            blogTitle: blog.title,
            blogSlug: blog.slug,
            author: blog.author ? `${blog.author.firstName} ${blog.author.lastName}` : 'Unknown',
            authorUsername: blog.author?.username,
            similarity: Math.round(finalScore * 100) / 100,
            titleSimilarity: Math.round(titleSimilarity * 100) / 100,
            matchingSentences: matchingSentences.slice(0, 3) // Top 3 matching sentences
          });

          totalSimilarity += finalScore;
          maxSimilarity = Math.max(maxSimilarity, finalScore);
        }
      }

      // Sort matches by similarity
      matches.sort((a, b) => b.similarity - a.similarity);

      // Calculate overall plagiarism score
      const overallScore = matches.length > 0 
        ? Math.min((maxSimilarity * 0.7 + (totalSimilarity / matches.length) * 0.3), 100)
        : 0;

      const isPlagiarized = overallScore > 60; // 60% threshold

      return {
        overallScore: Math.round(overallScore * 100) / 100,
        isPlagiarized,
        threshold: 60,
        matches: matches.slice(0, 5), // Top 5 matches
        totalBlogsChecked: existingBlogs.length,
        message: isPlagiarized 
          ? `High plagiarism detected (${Math.round(overallScore)}%). Content cannot be published.`
          : overallScore > 40
          ? `Moderate similarity detected (${Math.round(overallScore)}%). Please review your content.`
          : `Low similarity (${Math.round(overallScore)}%). Content appears original.`,
        recommendation: this.getRecommendation(overallScore)
      };

    } catch (error) {
      console.error('Plagiarism check error:', error);
      throw new Error('Failed to perform plagiarism check');
    }
  }

  /**
   * Get recommendation based on plagiarism score
   * @param {number} score - Plagiarism score
   * @returns {string} - Recommendation text
   */
  getRecommendation(score) {
    if (score > 60) {
      return 'Your content shows high similarity to existing articles. Please rewrite your content with original ideas and perspectives.';
    } else if (score > 40) {
      return 'Your content has moderate similarity to existing articles. Consider adding more unique insights and rephrasing similar sections.';
    } else if (score > 20) {
      return 'Your content shows some similarity to existing articles, which is normal for common topics. Your content appears mostly original.';
    } else {
      return 'Your content appears highly original. Great work!';
    }
  }

  /**
   * Quick plagiarism check (faster, less comprehensive)
   * @param {string} content - Content to check
   * @param {string} excludeBlogId - Blog ID to exclude
   * @returns {Object} - Quick plagiarism report
   */
  async quickCheck(content, excludeBlogId = null) {
    try {
      const query = { 
        status: 'published',
        isVisible: true
      };
      
      if (excludeBlogId) {
        query._id = { $ne: excludeBlogId };
      }

      const existingBlogs = await Blog.find(query)
        .select('content')
        .limit(20) // Check only against recent 20 blogs
        .sort({ publishedAt: -1 });

      if (existingBlogs.length === 0) {
        return { score: 0, isPlagiarized: false };
      }

      let maxScore = 0;

      for (const blog of existingBlogs) {
        const score = this.calculateJaccardSimilarity(content, blog.content);
        maxScore = Math.max(maxScore, score);
        
        if (maxScore > 60) break; // Early exit if high plagiarism found
      }

      return {
        score: Math.round(maxScore * 100) / 100,
        isPlagiarized: maxScore > 60
      };

    } catch (error) {
      console.error('Quick plagiarism check error:', error);
      return { score: 0, isPlagiarized: false, error: true };
    }
  }
}

module.exports = new PlagiarismService();
