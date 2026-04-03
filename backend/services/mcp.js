// Xiaohongshu integration via REST API

const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
const os = require('os');
const claudeService = require('./claude');

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:18060';

// Generate a text image using canvas and save to temp file
async function generateTextImage(text, width = 600, height = 400) {
  // Summarize content first (with 5 second timeout)
  let summarizedText;
  try {
    summarizedText = await Promise.race([
      claudeService.summarizeForImage(text),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Summarization timeout')), 5000))
    ]);
  } catch (error) {
    console.error('Summarization failed, using fallback:', error);
    summarizedText = text.substring(0, 200) || '小红书分享';
  }

  const fontSize = 28;
  const lineHeight = Math.ceil(fontSize * 1.8); // generous spacing to prevent overlap
  const padding = 40;
  const maxLines = 8;

  // Create a temporary canvas to measure text
  const measureCanvas = createCanvas(width, 100);
  const measureCtx = measureCanvas.getContext('2d');
  measureCtx.font = `bold ${fontSize}px Arial`;

  const maxWidth = width - padding * 2;
  const lines = wrapText(measureCtx, summarizedText, maxWidth, maxLines);

  // Dynamically calculate canvas height to fit content
  const contentHeight = lines.length * lineHeight;
  const minHeight = 400;
  const calculatedHeight = Math.max(minHeight, contentHeight + padding * 2);

  const canvas = createCanvas(width, calculatedHeight);
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, calculatedHeight);

  // Text styling
  ctx.fillStyle = '#333333';
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Vertically center all lines
  const startY = (calculatedHeight - contentHeight) / 2;

  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, startY + i * lineHeight);
  });

  // Save to temp file
  const tempDir = os.tmpdir();
  const filePath = path.join(tempDir, `xhs_text_${Date.now()}.png`);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filePath, buffer);

  console.log('Generated text image:', filePath, 'with text:', summarizedText);
  return filePath;
}

function wrapText(ctx, text, maxWidth, maxLines = 8) {
  // Split on explicit newlines first, then wrap each paragraph
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines = [];

  for (const paragraph of paragraphs) {
    if (lines.length >= maxLines) break;

    // Skip empty paragraphs but preserve spacing
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }

    let currentLine = '';
    for (const char of paragraph) {
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine);
        currentLine = char;
        if (lines.length >= maxLines) break;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine.length > 0 && lines.length < maxLines) {
      lines.push(currentLine);
    }
  }

  return lines.slice(0, maxLines);
}

async function publish(content, images = []) {
  // Validate content - ensure it's a valid non-empty string
  if (!content || typeof content !== 'string' || content === 'undefined' || content === 'null' || content.trim() === '') {
    console.error('Invalid content received:', content, 'type:', typeof content);
    throw new Error('Invalid content: content must be a non-empty string');
  }

  console.log('Publishing to Xiaohongshu...');
  console.log('Content:', content.substring(0, 50) + (content.length > 50 ? '...' : ''));
  console.log('Content length:', content.length);
  console.log('Images count:', images?.length || 0);

  const tempImagePaths = [];

  // Process images - convert base64 to temp files if needed
  if (images && images.length > 0) {
    for (const imgData of images) {
      if (imgData.startsWith('data:')) {
        // Base64 image - convert to temp file
        const tempPath = await saveBase64Image(imgData);
        tempImagePaths.push(tempPath);
      } else {
        // Already a file path
        tempImagePaths.push(imgData);
      }
    }
    images = tempImagePaths;
  }

  // If no images provided, generate a text image
  let tempGeneratedImagePath = null;
  if (!images || images.length === 0) {
    tempGeneratedImagePath = await generateTextImage(content);
    images = [tempGeneratedImagePath];
  }

  const response = await fetch(`${MCP_SERVER_URL}/api/v1/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: 'X to 小红书',
      content,
      images
    }),
    signal: AbortSignal.timeout(60000)
  });

  // Clean up temp images (both base64 converted and generated)
  for (const tempPath of tempImagePaths) {
    if (tempPath && fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
  }
  if (tempGeneratedImagePath && fs.existsSync(tempGeneratedImagePath)) {
    fs.unlinkSync(tempGeneratedImagePath);
  }

  const data = await response.json();
  console.log('MCP response:', JSON.stringify(data));

  if (!data.success) {
    throw new Error(data.error || data.details || 'Publish failed');
  }

  console.log('Publish result:', data);
  return { postId: data.data?.post_id || `xhs_${Date.now()}` };
}

// Convert base64 image data to temp file
async function saveBase64Image(base64Data) {
  return new Promise((resolve, reject) => {
    try {
      // Parse base64 data URL: data:image/png;base64,xxxxx
      const matches = base64Data.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        reject(new Error('Invalid base64 image format'));
        return;
      }

      const mimeType = matches[1];
      const base64 = matches[2];
      const buffer = Buffer.from(base64, 'base64');

      const ext = mimeType.split('/')[1] || 'png';
      const tempPath = path.join(os.tmpdir(), `xhs_paste_${Date.now()}.${ext}`);
      fs.writeFileSync(tempPath, buffer);

      console.log('Saved pasted image to:', tempPath);
      resolve(tempPath);
    } catch (error) {
      console.error('Failed to save base64 image:', error);
      reject(error);
    }
  });
}

async function checkConnection() {
  try {
    const response = await fetch(`${MCP_SERVER_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000)
    });
    return response.ok;
  } catch {
    return false;
  }
}

module.exports = {
  publish,
  checkConnection
};
