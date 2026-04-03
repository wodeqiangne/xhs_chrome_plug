// API routes for X to Xiaohongshu Poster

const express = require('express');
const router = express.Router();
const claudeService = require('../services/claude');
const mcpService = require('../services/mcp');
const stagingService = require('../services/staging');
const { validateExtractPayload, validateSummarizePayload } = require('../middleware/validation');

// POST /api/extract - Receive content from extension
router.post('/extract', validateExtractPayload, async (req, res) => {
  try {
    const { content, type, author, images } = req.body;

    console.log('Received extract request:', { type, author, hasImages: !!images });

    // Acknowledge receipt
    res.json({
      success: true,
      message: 'Content received',
      data: { type, author }
    });
  } catch (error) {
    console.error('Extract error:', error);
    res.status(500).json({ error: 'Failed to process extract request' });
  }
});

// POST /api/summarize - AI summarization
router.post('/summarize', validateSummarizePayload, async (req, res) => {
  try {
    const { content } = req.body;

    console.log('=== SUMMARIZE REQUEST ===');
    console.log('content type:', typeof content);
    if (typeof content === 'object') {
      console.log('isRetweet:', content.isRetweet);
      console.log('has originalTweet:', !!content.originalTweet);
      console.log('author:', content.author);
      console.log('text (first 200):', content.text?.substring(0, 200));
      console.log('fullText (first 200):', content.fullText?.substring(0, 200));
      if (content.originalTweet) {
        console.log('originalTweet.author:', content.originalTweet.author);
        console.log('originalTweet.text (first 200):', content.originalTweet.text?.substring(0, 200));
      }
    } else {
      console.log('content:', String(content).substring(0, 500));
    }
    console.log('========================');

    const xhsContent = await claudeService.transformToXiaohongshu(content);

    console.log('=== SUMMARIZE RESULT ===');
    console.log('xhsContent:', xhsContent);
    console.log('========================');

    res.json({
      success: true,
      data: { xhsContent }
    });
  } catch (error) {
    console.error('Summarize error:', error);
    res.status(500).json({ error: 'Failed to summarize content', message: error.message });
  }
});

// POST /api/publish - Publish to Xiaohongshu via MCP
router.post('/publish', async (req, res) => {
  try {
    const { content, images } = req.body;

    console.log('=== PUBLISH REQUEST ===');
    console.log('content:', content);
    console.log('content type:', typeof content);
    console.log('images:', images);
    console.log('======================');

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const result = await mcpService.publish(content, images);

    res.json({
      success: true,
      data: { postId: result.postId }
    });
  } catch (error) {
    console.error('Publish error:', error);
    res.status(500).json({ error: 'Failed to publish', message: error.message });
  }
});

// POST /api/publish/staged - Publish staged content with generated images
router.post('/publish/staged', async (req, res) => {
  try {
    const stagedContent = stagingService.getStagedContent();

    if (!stagedContent) {
      return res.status(400).json({ error: 'No staged content found' });
    }

    console.log('=== PUBLISH STAGED REQUEST ===');
    console.log('Staged content:', stagedContent.title);
    console.log('Status:', stagedContent.status);
    console.log('Generated images:', stagedContent.generatedImages);
    console.log('================================');

    // Check if generated images exist
    let images = [];
    if (stagedContent.generatedImages && stagedContent.generatedImages.length > 0) {
      images = stagedContent.generatedImages;
      console.log('Using generated images:', images);
    } else {
      console.log('No generated images found, will use fallback in mcpService');
    }

    // Publish with staged content and any available images
    const result = await mcpService.publish(stagedContent.body, images);

    // Mark as published
    stagingService.markAsPublished();

    res.json({
      success: true,
      data: { postId: result.postId }
    });
  } catch (error) {
    console.error('Publish staged error:', error);
    res.status(500).json({ error: 'Failed to publish staged content', message: error.message });
  }
});

module.exports = router;
