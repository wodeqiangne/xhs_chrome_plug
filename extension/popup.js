// Popup script for Social Media to Xiaohongshu Poster

const STORAGE_KEY = 'x-to-xhs-data';

const PLATFORM_CONFIG = {
  x: { label: 'X (Twitter)', badgeClass: 'platform-x', icon: '𝕏' },
  weibo: { label: '微博', badgeClass: 'platform-weibo', icon: '微' },
};

document.addEventListener('DOMContentLoaded', () => {
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const contentPreview = document.getElementById('contentPreview');
  const manualContent = document.getElementById('manualContent');
  const extractBtn = document.getElementById('extractBtn');
  const summarizeBtn = document.getElementById('summarizeBtn');
  const previewCard = document.getElementById('previewCard');
  const xhsPreview = document.getElementById('xhsPreview');
  const publishBtn = document.getElementById('publishBtn');
  const loadingContainer = document.getElementById('loadingContainer');
  const loadingText = document.getElementById('loadingText');
  const errorContainer = document.getElementById('errorContainer');
  const errorMsg = document.getElementById('errorMsg');
  const pasteHint = document.getElementById('pasteHint');
  const imagePreviewContainer = document.getElementById('imagePreviewContainer');
  const platformBadge = document.getElementById('platformBadge');

  let currentContent = null;
  let xhsContent = null;
  let pastedImages = [];
  let detectedPlatform = null;

  // Load saved state
  function loadState() {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const data = result[STORAGE_KEY];
      console.log('=== LOAD STATE ===');
      console.log('data:', data);
      console.log('=================');
      if (data) {
        currentContent = data.currentContent || null;
        xhsContent = data.xhsContent || null;
        pastedImages = data.pastedImages || [];
        renderImagePreviews();

        console.log('currentContent:', currentContent);
        console.log('xhsContent:', xhsContent);
        console.log('xhsContent type:', typeof xhsContent);
        console.log('xhsContent is undefined string:', xhsContent === 'undefined');
        console.log('=================');

        if (currentContent && currentContent !== 'undefined') {
          updatePreview(currentContent);
          summarizeBtn.disabled = false;
          extractBtn.textContent = 'Re-extract';
        }

        if (xhsContent && xhsContent !== 'undefined' && xhsContent !== 'null') {
          xhsPreview.textContent = xhsContent;
          previewCard.style.display = 'block';
          publishBtn.dataset.content = xhsContent;
        }
      }
    });
  }

  // Save state to storage
  function saveState() {
    console.log('=== SAVE STATE ===');
    console.log('currentContent:', currentContent);
    console.log('xhsContent:', xhsContent);
    console.log('=================');
    chrome.storage.local.set({
      [STORAGE_KEY]: {
        currentContent,
        xhsContent,
        pastedImages,
        savedAt: Date.now()
      }
    }, () => {
      console.log('=== STATE SAVED ===');
      // Verify what was saved
      chrome.storage.local.get(STORAGE_KEY, (result) => {
        console.log('Verified saved data:', result[STORAGE_KEY]);
      });
    });
  }

  // Handle paste event for images
  document.addEventListener('paste', async (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const blob = item.getAsFile();
        if (blob) {
          const base64 = await blobToBase64(blob);
          pastedImages.push(base64);
          renderImagePreviews();
          saveState();
        }
        break; // Handle only first image per paste
      }
    }
  });

  // Convert blob to base64
  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Render image previews
  function renderImagePreviews() {
    imagePreviewContainer.innerHTML = '';
    pasteHint.style.display = pastedImages.length > 0 ? 'none' : 'block';

    pastedImages.forEach((imgData, index) => {
      const item = document.createElement('div');
      item.className = 'image-preview-item';

      const img = document.createElement('img');
      img.src = imgData;
      img.onclick = () => window.open(imgData, '_blank'); // Preview on click

      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove-btn';
      removeBtn.textContent = '×';
      removeBtn.onclick = (e) => {
        e.stopPropagation();
        removeImage(index);
      };

      item.appendChild(img);
      item.appendChild(removeBtn);
      imagePreviewContainer.appendChild(item);
    });
  }

  // Remove image by index
  function removeImage(index) {
    pastedImages.splice(index, 1);
    renderImagePreviews();
    saveState();
  }

  // Check backend connection
  function checkBackendConnection() {
    fetch('http://localhost:3000/api/health', { method: 'GET' })
      .then(() => {
        statusDot.classList.add('connected');
        statusText.textContent = 'Backend connected';
      })
      .catch(() => {
        statusDot.classList.add('error');
        statusText.textContent = 'Backend offline';
      });
  }

  // Detect and display current platform
  function detectCurrentPlatform() {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]) return;
      chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_PLATFORM' }, (response) => {
        if (chrome.runtime.lastError || !response) {
          updatePlatformBadge(null);
          return;
        }
        detectedPlatform = response.platform;
        updatePlatformBadge(detectedPlatform);
      });
    });
  }

  function updatePlatformBadge(platform) {
    if (platform && PLATFORM_CONFIG[platform]) {
      const config = PLATFORM_CONFIG[platform];
      platformBadge.textContent = config.label;
      platformBadge.className = 'platform-badge ' + config.badgeClass;
    } else {
      platformBadge.textContent = '未识别平台';
      platformBadge.className = 'platform-badge platform-unknown';
    }
  }

  // Show loading state
  function showLoading(text) {
    loadingContainer.style.display = 'flex';
    loadingText.textContent = text;
  }

  // Hide loading state
  function hideLoading() {
    loadingContainer.style.display = 'none';
  }

  // Show error
  function showError(message) {
    errorContainer.style.display = 'block';
    errorMsg.textContent = message;
  }

  // Hide error
  function hideError() {
    errorContainer.style.display = 'none';
  }

  // Update content preview
  function updatePreview(content, isXhs = false) {
    if (isXhs) {
      xhsPreview.textContent = content;
    } else if (content && content.type === 'feed' && content.posts) {
      // Multi-post feed display
      const lines = content.posts.map((post, i) => {
        const authorTag = post.author ? `@${post.author}` : '';
        const text = post.text.length > 120 ? post.text.substring(0, 120) + '...' : post.text;
        return `【${i + 1}】${authorTag}\n${text}`;
      });
      contentPreview.textContent = `共抓取 ${content.count} 条微博：\n\n` + lines.join('\n\n');
      contentPreview.classList.remove('empty');
    } else {
      contentPreview.textContent = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
      contentPreview.classList.remove('empty');
    }
  }

  // Extract content from page
  extractBtn.addEventListener('click', () => {
    hideError();
    showLoading('正在提取内容...');

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_CONTENT' }, (response) => {
        hideLoading();

        if (response && !response.error) {
          currentContent = response;
          xhsContent = null;

          // Update platform badge
          if (response.platform) {
            detectedPlatform = response.platform;
            updatePlatformBadge(response.platform);
          }

          // Show type info for different extraction types
          if (response.type === 'fullpage') {
            updatePreview('【整页抓取】\n' + response.text);
          } else if (response.type === 'feed') {
            updatePreview(response);
          } else {
            updatePreview(response);
          }

          summarizeBtn.disabled = false;
          extractBtn.textContent = '重新提取';
          previewCard.style.display = 'none';
          saveState();
        } else {
          showError(response?.error || '提取内容失败');
          currentContent = null;
          summarizeBtn.disabled = true;
        }
      });
    });
  });

  // Summarize content
  summarizeBtn.addEventListener('click', () => {
    hideError();

    // Use manual content if available, otherwise use extracted
    const contentToSend = manualContent.value.trim() || currentContent;

    console.log('=== SUMMARIZE CLICK ===');
    console.log('contentToSend:', contentToSend);
    console.log('manualContent.value:', manualContent.value);
    console.log('currentContent:', currentContent);
    console.log('===================');

    if (!contentToSend) {
      showError('No content to summarize');
      return;
    }

    showLoading('AI 正在转换内容...');

    chrome.runtime.sendMessage(
      { type: 'SUMMARIZE', payload: { content: contentToSend } },
      (response) => {
        hideLoading();

        console.log('=== SUMMARIZE RESPONSE ===');
        console.log('response:', response);
        console.log('response.success:', response?.success);
        console.log('response.data:', response?.data);
        console.log('response.data?.xhsContent:', response?.data?.xhsContent);
        console.log('=========================');

        // response.data contains { xhsContent: "..." }
        if (response && response.success && response.data && response.data.xhsContent) {
          xhsContent = response.data.xhsContent;
          console.log('xhsContent set to:', xhsContent);
          console.log('xhsContent type:', typeof xhsContent);
          updatePreview(xhsContent, true);
          previewCard.style.display = 'block';
          publishBtn.dataset.content = xhsContent;
          console.log('publishBtn.dataset.content set to:', publishBtn.dataset.content);
          saveState();
        } else {
          console.log('Response check failed');
          console.log('response:', !!response);
          console.log('response.success:', response?.success);
          console.log('response.data:', !!response?.data);
          console.log('response.data.xhsContent:', !!response?.data?.xhsContent);
          showError(response?.error || 'Failed to summarize content');
        }
      }
    );
  });

  // Publish to Xiaohongshu
  publishBtn.addEventListener('click', () => {
    hideError();

    const content = publishBtn.dataset.content;
    console.log('=== PUBLISH CLICK ===');
    console.log('dataset.content:', content);
    console.log('xhsContent:', xhsContent);
    console.log('pastedImages count:', pastedImages.length);
    console.log('===================');

    if (!content || content === 'undefined' || content === 'null') {
      showError('No content to publish. Please summarize first.');
      return;
    }

    if (!confirm('Publish this content to Xiaohongshu?')) {
      return;
    }

    showLoading('正在发布到小红书...');

    chrome.runtime.sendMessage(
      { type: 'PUBLISH', payload: { content, images: pastedImages } },
      (response) => {
        hideLoading();

        if (response && response.success) {
          alert('Successfully published to Xiaohongshu!');
          previewCard.style.display = 'none';
          pastedImages = [];
          renderImagePreviews();
          chrome.storage.local.remove(STORAGE_KEY);
        } else {
          showError(response?.error || 'Failed to publish');
        }
      }
    );
  });

  // Enable summarize button when manual content is entered
  manualContent.addEventListener('input', () => {
    if (manualContent.value.trim()) {
      currentContent = manualContent.value.trim();
      summarizeBtn.disabled = false;
      saveState();
    } else if (!currentContent) {
      summarizeBtn.disabled = true;
    }
  });

  // Initialize
  checkBackendConnection();
  detectCurrentPlatform();
  loadState();
});
