// Content script for Social Media to Xiaohongshu Poster
// Extracts content from X (Twitter) and Weibo platforms

(function() {
  'use strict';

  // === Platform Detection ===

  function isXPlatform() {
    return window.location.hostname.includes('twitter.com') ||
           window.location.hostname.includes('x.com');
  }

  function isWeiboPlatform() {
    return window.location.hostname.includes('weibo.com') ||
           window.location.hostname.includes('weibo.cn');
  }

  function detectPlatform() {
    if (isXPlatform()) return 'x';
    if (isWeiboPlatform()) return 'weibo';
    return null;
  }

  // === X (Twitter) Extraction ===

  function extractSingleTweet() {
    const tweetElement = document.querySelector('[data-testid="tweet"]');
    if (!tweetElement) return null;

    const textElement = tweetElement.querySelector('[data-testid="tweetText"]');
    const authorElement = tweetElement.querySelector('[data-testid="User-Name"] a[href*="/"]');
    const timeElement = tweetElement.querySelector('time');
    const images = tweetElement.querySelectorAll('[data-testid="tweetPhoto"] img');

    const imagesArray = Array.from(images).map(img => {
      return img.src.replace(/&name=.*$/, '') + '&name=large';
    });

    const socialContext = tweetElement.querySelector('[data-testid="socialContext"]');
    const socialContextText = socialContext?.textContent || '';
    const isRetweet = socialContextText.includes('reposted') ||
                      socialContextText.includes('转发') ||
                      socialContextText.includes('RT');

    let originalTweet = null;
    const fullText = textElement ? textElement.textContent.trim() : '';

    if (isRetweet) {
      const rtMatch = fullText.match(/^RT @([^:]+):\s*(.+)/s);
      if (rtMatch) {
        originalTweet = {
          author: rtMatch[1].trim(),
          text: rtMatch[2].trim()
        };
      }

      if (!originalTweet) {
        const mtMatch = fullText.match(/^MT @([^:]+):\s*(.+)/s);
        if (mtMatch) {
          originalTweet = {
            author: mtMatch[1].trim(),
            text: mtMatch[2].trim()
          };
        }
      }
    }

    const tweetText = fullText;

    return {
      platform: 'x',
      type: 'single',
      author: authorElement ? authorElement.textContent.trim() : 'Unknown',
      authorHandle: authorElement ? authorElement.getAttribute('href') : '',
      text: tweetText,
      fullText: fullText,
      timestamp: timeElement ? timeElement.getAttribute('datetime') : new Date().toISOString(),
      images: imagesArray,
      url: window.location.href,
      isRetweet: isRetweet,
      originalTweet: originalTweet
    };
  }

  function extractXContent() {
    const single = extractSingleTweet();
    if (single) {
      console.log('=== X to XHS Extracted Data ===');
      console.log('author:', single.author);
      console.log('isRetweet:', single.isRetweet);
      console.log('text:', single.text);
      console.log('==============================');
      return single;
    }
    return null;
  }

  // === Weibo Extraction ===

  // Extract a single feed item from a container element
  function extractWeiboFromElement(container) {
    // Text content selectors
    const textSelectors = [
      '.detail_wbtext_4CRf9',
      '[class*="detail_wbtext"]',
      '[class*="wbtext"]',
      '.weibo-text',
      '[node-type="feed_list_content"]',
      '.WB_text',
    ];
    let text = '';
    for (const sel of textSelectors) {
      const el = container.querySelector(sel);
      if (el && el.innerText.trim().length > 5) {
        text = el.innerText.trim();
        break;
      }
    }

    // Author
    let author = '';
    const authorSelectors = [
      '.head_name_24eEB a',
      '[class*="head_name"] a',
      '.head-info_user_4cNdT .head-info_name_24dtB',
      '[class*="head-info_name"]',
      '.m-text-box .m-text-cut',
      '.username',
    ];
    for (const sel of authorSelectors) {
      const el = container.querySelector(sel);
      if (el && el.textContent.trim()) {
        author = el.textContent.trim();
        break;
      }
    }

    // Timestamp
    let timestamp = '';
    const timeSelectors = [
      '.head-info_time_6sFQg',
      '[class*="head-info_time"]',
      '.from a[date]',
      'time',
      '.time',
    ];
    for (const sel of timeSelectors) {
      const el = container.querySelector(sel);
      if (el) {
        timestamp = el.getAttribute('datetime') || el.getAttribute('date') || el.textContent.trim();
        break;
      }
    }

    // Images
    const imageSelectors = [
      '.woo-picture-slot img',
      '[class*="picture"] img',
      '.WB_pic img',
      '.weibo-media-wraps img',
      '.m-img-box img',
    ];
    let imagesArray = [];
    for (const sel of imageSelectors) {
      const imgs = container.querySelectorAll(sel);
      if (imgs.length > 0) {
        imagesArray = Array.from(imgs).map(img => {
          let src = img.src || img.getAttribute('data-src') || '';
          src = src.replace(/\/thumb\d+\//, '/large/');
          src = src.replace(/\/orj\d+\//, '/large/');
          src = src.replace(/\/mw\d+\//, '/large/');
          return src;
        }).filter(src => src && !src.includes('data:image'));
        break;
      }
    }

    // Detect repost
    let isRetweet = false;
    let originalTweet = null;
    const repostEl = container.querySelector('[class*="retweet"]') ||
                     container.querySelector('.retweet_text') ||
                     container.querySelector('[class*="Repost"]');
    if (repostEl) {
      isRetweet = true;
      originalTweet = { author: '', text: repostEl.innerText.trim() };
    }
    if (text && text.includes('//@')) {
      isRetweet = true;
    }

    return { text, author, timestamp, imagesArray, isRetweet, originalTweet };
  }

  // Try to find multiple feed item containers on the page
  function findWeiboFeedContainers() {
    const containerSelectors = [
      '[class*="Feed_body"]',
      '[class*="feed_body"]',
      '.wbpro-feed-content',
      '[node-type="feed_list"]',
      '.card-wrap[mid]',
      '.m-card-feed',
      '.vue-recycle-scroller__item-view > div',
    ];

    for (const sel of containerSelectors) {
      const items = document.querySelectorAll(sel);
      if (items.length > 1) {
        return Array.from(items);
      }
    }
    return [];
  }

  function extractWeiboContent() {
    const MAX_POSTS = 10;
    const feedContainers = findWeiboFeedContainers();

    if (feedContainers.length > 1) {
      // Feed page — extract multiple posts
      const posts = [];
      for (const container of feedContainers) {
        if (posts.length >= MAX_POSTS) break;
        const item = extractWeiboFromElement(container);
        if (item.text && item.text.length > 5) {
          posts.push({
            author: item.author || 'Unknown',
            text: item.text,
            timestamp: item.timestamp || '',
            images: item.imagesArray,
            isRetweet: item.isRetweet,
            originalTweet: item.originalTweet,
          });
        }
      }

      if (posts.length > 0) {
        console.log('[Weibo] Extracted', posts.length, 'posts from feed');
        return {
          platform: 'weibo',
          type: 'feed',
          posts: posts,
          count: posts.length,
          url: window.location.href,
        };
      }
    }

    // Single post or detail page — extract from whole document
    const smart = extractWeiboFromElement(document);

    if (smart.text && smart.text.length > 10) {
      return {
        platform: 'weibo',
        type: 'single',
        author: smart.author || 'Unknown',
        authorHandle: '',
        text: smart.text,
        fullText: smart.text,
        timestamp: smart.timestamp || new Date().toISOString(),
        images: smart.imagesArray,
        url: window.location.href,
        isRetweet: smart.isRetweet,
        originalTweet: smart.originalTweet
      };
    }

    // Fallback: full page extraction
    console.log('[Weibo] Smart extraction failed, using full-page extraction');
    const fullPageText = extractWeiboFullPage();

    if (fullPageText.length > 0) {
      return {
        platform: 'weibo',
        type: 'fullpage',
        author: smart.author || 'Unknown',
        authorHandle: '',
        text: fullPageText,
        fullText: fullPageText,
        timestamp: smart.timestamp || new Date().toISOString(),
        images: smart.imagesArray || [],
        url: window.location.href,
        isRetweet: false,
        originalTweet: null
      };
    }

    return null;
  }

  // === Main Extraction ===

  function extractContent() {
    const platform = detectPlatform();

    if (!platform) {
      return { error: '当前页面不是支持的平台（X 或微博）' };
    }

    let result = null;

    if (platform === 'x') {
      result = extractXContent();
    } else if (platform === 'weibo') {
      result = extractWeiboContent();
    }

    if (result) {
      return result;
    }

    return { error: '无法提取内容，请尝试手动输入。' };
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_CONTENT') {
      const content = extractContent();
      console.log('=== GET_CONTENT Response ===');
      console.log(JSON.stringify(content, null, 2));
      console.log('===========================');
      sendResponse(content);
    }
    if (message.type === 'GET_PLATFORM') {
      sendResponse({ platform: detectPlatform() });
    }
    return true;
  });

  // Expose helper for manual use
  window.xToXhsExtractor = {
    extractContent: extractContent,
    detectPlatform: detectPlatform,
    isXPlatform: isXPlatform,
    isWeiboPlatform: isWeiboPlatform
  };

})();
