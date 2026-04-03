// Text content staging service for X to Xiaohongshu workflow
const fs = require('fs');
const path = require('path');

const STAGING_DIR = path.join(__dirname, '../data/xhs-staging');
const STAGED_FILE = path.join(STAGING_DIR, 'staged.json');
const GENERATED_DIR = path.join(STAGING_DIR, 'generated');

// Ensure directories exist
function ensureDirectories() {
  if (!fs.existsSync(STAGING_DIR)) {
    fs.mkdirSync(STAGING_DIR, { recursive: true });
  }
  if (!fs.existsSync(GENERATED_DIR)) {
    fs.mkdirSync(GENERATED_DIR, { recursive: true });
  }
}

/**
 * @typedef {Object} StagedContent
 * @property {string} id - Unique identifier
 * @property {string} title - Content title
 * @property {string} body - Content body text
 * @property {string[]} tags - Hashtags/tags
 * @property {string} timestamp - ISO8601 timestamp when content was staged
 * @property {string} status - 'pending' | 'generated' | 'published'
 * @property {string[]} generatedImages - Paths to generated images
 */

/**
 * Get current staged content
 * @returns {StagedContent|null}
 */
function getStagedContent() {
  ensureDirectories();
  if (!fs.existsSync(STAGED_FILE)) {
    return null;
  }
  try {
    const data = fs.readFileSync(STAGED_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read staged content:', error);
    return null;
  }
}

/**
 * Save content to staging buffer
 * @param {string} title - Content title
 * @param {string} body - Content body
 * @param {string[]} [tags] - Optional tags
 * @returns {StagedContent}
 */
function stageContent(title, body, tags = []) {
  ensureDirectories();

  const content = {
    id: `staged_${Date.now()}`,
    title,
    body,
    tags,
    timestamp: new Date().toISOString(),
    status: 'pending',
    generatedImages: []
  };

  fs.writeFileSync(STAGED_FILE, JSON.stringify(content, null, 2));
  console.log('Content staged:', content.id);
  return content;
}

/**
 * Update staged content status and generated images
 * @param {Partial<StagedContent>} updates
 * @returns {StagedContent|null}
 */
function updateStagedContent(updates) {
  const current = getStagedContent();
  if (!current) {
    return null;
  }

  const updated = { ...current, ...updates };
  fs.writeFileSync(STAGED_FILE, JSON.stringify(updated, null, 2));
  console.log('Staged content updated:', updated.id);
  return updated;
}

/**
 * Clear staged content and associated generated images
 * @returns {boolean}
 */
function clearStagedContent() {
  ensureDirectories();
  if (!fs.existsSync(STAGED_FILE)) {
    return true;
  }

  // Get current content to delete generated images
  const current = getStagedContent();
  if (current && current.generatedImages) {
    for (const imgPath of current.generatedImages) {
      try {
        if (fs.existsSync(imgPath)) {
          fs.unlinkSync(imgPath);
          console.log('Deleted generated image:', imgPath);
        }
      } catch (error) {
        console.error('Failed to delete image:', imgPath, error);
      }
    }
  }

  fs.unlinkSync(STAGED_FILE);
  console.log('Staged content cleared');
  return true;
}

/**
 * Get list of generated images
 * @returns {string[]}
 */
function getGeneratedImages() {
  ensureDirectories();
  if (!fs.existsSync(GENERATED_DIR)) {
    return [];
  }

  const files = fs.readdirSync(GENERATED_DIR);
  return files
    .filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f))
    .map(f => path.join(GENERATED_DIR, f))
    .sort();
}

/**
 * Add a generated image path to staged content
 * @param {string} imagePath
 */
function addGeneratedImage(imagePath) {
  const current = getStagedContent();
  if (!current) {
    console.warn('No staged content to link image to');
    return;
  }

  if (!current.generatedImages) {
    current.generatedImages = [];
  }
  current.generatedImages.push(imagePath);
  current.status = 'generated';

  fs.writeFileSync(STAGED_FILE, JSON.stringify(current, null, 2));
  console.log('Added generated image to staged content:', imagePath);
}

/**
 * Mark content as published
 */
function markAsPublished() {
  updateStagedContent({ status: 'published' });
}

module.exports = {
  getStagedContent,
  stageContent,
  updateStagedContent,
  clearStagedContent,
  getGeneratedImages,
  addGeneratedImage,
  markAsPublished,
  STAGING_DIR,
  GENERATED_DIR
};
