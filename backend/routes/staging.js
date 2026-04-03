// Staging routes for X to Xiaohongshu content workflow

const express = require('express');
const router = express.Router();
const stagingService = require('../services/staging');

// POST /api/staging/stage - Save text to staging buffer
router.post('/stage', async (req, res) => {
  try {
    const { title, body, tags } = req.body;

    if (!title || !body) {
      return res.status(400).json({ error: 'Title and body are required' });
    }

    const content = stagingService.stageContent(title, body, tags || []);

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('Stage error:', error);
    res.status(500).json({ error: 'Failed to stage content', message: error.message });
  }
});

// GET /api/staging/view - Display current staged content
router.get('/view', async (req, res) => {
  try {
    const content = stagingService.getStagedContent();

    if (!content) {
      return res.json({
        success: true,
        data: null,
        message: 'No staged content'
      });
    }

    res.json({
      success: true,
      data: content
    });
  } catch (error) {
    console.error('View staged error:', error);
    res.status(500).json({ error: 'Failed to view staged content', message: error.message });
  }
});

// DELETE /api/staging/clear - Remove staged content and generated images
router.delete('/clear', async (req, res) => {
  try {
    stagingService.clearStagedContent();

    res.json({
      success: true,
      message: 'Staged content cleared'
    });
  } catch (error) {
    console.error('Clear staged error:', error);
    res.status(500).json({ error: 'Failed to clear staged content', message: error.message });
  }
});

// GET /api/staging/images - Get list of generated images
router.get('/images', async (req, res) => {
  try {
    const images = stagingService.getGeneratedImages();

    res.json({
      success: true,
      data: images
    });
  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({ error: 'Failed to get generated images', message: error.message });
  }
});

module.exports = router;
