// Image generation routes - integrates with baoyu-xhs-images skill

const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const stagingService = require('../services/staging');

// POST /api/generate/images - Generate images from staged content using baoyu-xhs-images skill
router.post('/images', async (req, res) => {
  try {
    const content = stagingService.getStagedContent();

    if (!content) {
      return res.status(400).json({ error: 'No staged content found. Stage content first.' });
    }

    console.log('========== IMAGE GENERATION START ==========');
    console.log('[' + new Date().toISOString() + '] Staged content loaded:');
    console.log('  - ID:', content.id);
    console.log('  - Title:', content.title);
    console.log('  - Body:', content.body.substring(0, 100) + (content.body.length > 100 ? '...' : ''));
    console.log('  - Tags:', content.tags ? content.tags.join(', ') : '(none)');
    console.log('  - Current status:', content.status);
    console.log('  - Previous generated images:', content.generatedImages ? content.generatedImages.length : 0);
    console.log('=============================================');

    // Launch Claude CLI with baoyu-xhs-images skill
    const imagesDir = stagingService.GENERATED_DIR;
    console.log('[' + new Date().toISOString() + '] Target images directory:', imagesDir);

    // Prepare the prompt for baoyu-xhs-images skill
    const prompt = `使用 baoyu-xhs-images skill 生成小红书图片。

内容信息：
- 标题：${content.title}
- 正文：${content.body}
- 标签：${content.tags ? content.tags.join(', ') : ''}

请直接将生成的图片保存到 ${imagesDir} 目录下，文件名格式为 generated_01.jpg, generated_02.jpg 等。

生成完成后，告诉我生成的文件路径。`;

    console.log('[' + new Date().toISOString() + '] Launching Claude CLI with baoyu-xhs-images skill...');

    const claudeProcess = spawn('claude', [
      '-p',  // Use prompts mode (non-interactive)
      prompt
    ], {
      cwd: path.join(__dirname, '../..'),  // backend/
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let stdout = '';
    let stderr = '';

    claudeProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    claudeProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    claudeProcess.on('close', async (code) => {
      console.log('[' + new Date().toISOString() + '] Claude CLI process exited with code:', code);

      // Move images from xhs-images/ to generated/
      const xhsImagesDir = path.join(__dirname, '../../xhs-images');
      const generatedDir = stagingService.GENERATED_DIR;
      let images = [];

      console.log('[' + new Date().toISOString() + '] Checking for generated images...');
      console.log('  - Source directory (xhs-images):', xhsImagesDir);
      console.log('  - Target directory (generated):', generatedDir);

      try {
        // Check if xhs-images directory exists (baoyu-xhs-images default output)
        if (fs.existsSync(xhsImagesDir)) {
          const xhsFiles = fs.readdirSync(xhsImagesDir)
            .filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f))
            .sort();

          console.log('[' + new Date().toISOString() + '] Found', xhsFiles.length, 'image(s) in xhs-images/');

          // Move each file to generated directory
          for (const file of xhsFiles) {
            const srcPath = path.join(xhsImagesDir, file);
            const destPath = path.join(generatedDir, file);
            fs.renameSync(srcPath, destPath);
            images.push(destPath);
            console.log('  -> Moved:', file, '->', destPath);
          }

          // Clean up empty xhs-images directory (but keep it if not empty)
          const remainingFiles = fs.readdirSync(xhsImagesDir);
          if (remainingFiles.length === 0) {
            fs.rmdirSync(xhsImagesDir);
            console.log('[' + new Date().toISOString() + '] Cleaned up empty xhs-images directory');
          }
        } else {
          console.log('[' + new Date().toISOString() + '] xhs-images/ directory does not exist');
        }
      } catch (err) {
        console.error('[' + new Date().toISOString() + '] Error moving images:', err.message);
      }

      // If no images found in xhs-images, check generated directory directly
      if (images.length === 0) {
        console.log('[' + new Date().toISOString() + '] No images moved from xhs-images/, checking generated/ directly');
        images = stagingService.getGeneratedImages();
        console.log('[' + new Date().toISOString() + '] Found', images.length, 'existing image(s) in generated/');
      }

      // List all current images in generated directory
      console.log('[' + new Date().toISOString() + '] Current images in generated/:');
      try {
        const allFiles = fs.readdirSync(generatedDir)
          .filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f))
          .sort();
        for (const f of allFiles) {
          const fpath = path.join(generatedDir, f);
          const stats = fs.statSync(fpath);
          console.log('  -', f, '(', stats.size, 'bytes,', new Date(stats.mtime).toISOString(), ')');
        }
      } catch (err) {
        console.log('  Cannot read generated/ directory:', err.message);
      }

      // Update staged content with generated image paths
      if (images.length > 0) {
        stagingService.updateStagedContent({
          generatedImages: images,
          status: 'generated'
        });
        console.log('[' + new Date().toISOString() + '] Updated staged content with', images.length, 'image(s)');
      } else {
        console.log('[' + new Date().toISOString() + '] WARNING: No images found after generation!');
      }

      console.log('========== IMAGE GENERATION END ==========');

      res.json({
        success: code === 0,
        data: {
          contentId: content.id,
          generatedImages: images,
          output: stdout
        },
        message: code === 0 ? 'Images generated successfully' : 'Image generation completed with warnings'
      });
    });

    claudeProcess.on('error', (error) => {
      console.error('Failed to launch Claude CLI:', error);
      res.status(500).json({ error: 'Failed to invoke image generation', message: error.message });
    });

    // Timeout after 120 seconds
    setTimeout(() => {
      claudeProcess.kill();
      res.status(408).json({ error: 'Image generation timed out' });
    }, 120000);

  } catch (error) {
    console.error('Generate images error:', error);
    res.status(500).json({ error: 'Failed to generate images', message: error.message });
  }
});

module.exports = router;
