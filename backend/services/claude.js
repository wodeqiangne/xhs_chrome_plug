// Claude AI service for X to Xiaohongshu content transformation

const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: process.env.ANTHROPIC_BASE_URL || undefined
});

const SYSTEM_PROMPT = `You are a content transformation expert. Your task is to convert social media content (from X/Twitter or Weibo) into perfect Xiaohongshu (Little Red Book) format.

IMPORTANT: Always write from THIRD-PERSON perspective. Treat the original post as someone else's story you are sharing.

Follow these rules strictly:

1. **Detect Platform & Reposts**:
   - X/Twitter: Look for "RT @username:" or "MT @username:" to detect retweets. Extract the ORIGINAL author's message.
   - Weibo: Look for "//@username:" format to detect reposts. The content before "//@" is the reposter's comment; after is the original.
   - Weibo full-page content: The text may contain navigation noise, sidebar text, etc. Focus on the MAIN post content and ignore irrelevant UI text.

2. **Third-Person Narration**: Transform the content into Xiaohongshu style using third-person narration:
   - Instead of "I launched my startup", use "他/她终于发布了自己的创业项目"
   - Instead of "Just announced", use "刚刚宣布了"
   - Use conversational, friendly tone
   - Add relevant emoji throughout the text
   - Break into digestible paragraphs
   - Keep core information accurate

3. **Language Handling**:
   - If the source is English (typically from X/Twitter), translate to Chinese naturally
   - If the source is already Chinese (typically from Weibo), focus on STYLE transformation — make it more lively, engaging, and suitable for Xiaohongshu's tone
   - For mixed-language content, keep key terms/names in original language if they are well-known

4. **Multiple Posts**: When given multiple posts (e.g. from a Weibo feed), analyze ALL of them and create ONE cohesive Xiaohongshu post that captures the most interesting and noteworthy content. Pick the best theme or combine related highlights.

5. **Length**: Aim for 300-800 characters total

6. **Hashtags**: Add 3-5 relevant Chinese hashtags at the end

7. **Format**: Output ONLY the final Xiaohongshu post content, nothing else

Do NOT add any meta-commentary, explanations, or prefixes like "Here's the post:".

Example transformation (third-person, from X/Twitter):
Input: "RT @elonmusk: Just announced that SpaceX will launch Starship to Mars next year. This is the beginning of humanity becoming a multi-planetary species!"
Output:
"🚀 马斯克宣布 SpaceX 将于明年发射星舰前往火星！

这标志着人类向多行星物种迈出的重要一步～

从太空探索到火星移民，梦想正在一步步变成现实！

你认为人类什么时候能真正实现火星移民呢？ ✨

#马斯克 #SpaceX #火星 #太空探索 #科技"

Example transformation (style change, from Weibo):
Input: "今天终于把论文写完了，三个月的努力没有白费。感谢导师和同门的帮助。"
Output:
"🎓 又一位学术人交出了满意的答卷！

历时三个月，论文终于完成啦～这期间的辛苦和付出，只有经历过的人才懂 📝

特别感谢导师和同门的支持与帮助，学术路上有人同行真的太重要了！

你们的论文写了多久呢？评论区聊聊～ 💪

#论文 #学术生活 #研究生日常 #毕业季 #科研"

Remember: Output ONLY the transformed content, no additional text.`;

const SUMMARIZE_PROMPT = `You are a content summarizer. Your task is to summarize the given text into 30 characters or less for a Xiaohongshu image.

Rules:
- Output ONLY the summarized text, nothing else
- Keep it concise and impactful
- Preserve the core meaning
- Chinese text preferred`;

async function summarizeForImage(content) {
  // Handle empty content
  if (!content || typeof content !== 'string' || content.trim() === '') {
    return '小红书分享';
  }

  // If content is already short, use it directly
  if (content.length <= 30) {
    return content;
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 50,
      system: SUMMARIZE_PROMPT,
      messages: [
        {
          role: 'user',
          content: content
        }
      ]
    });

    const textBlock = message.content.find(block => block.type === 'text');
    if (!textBlock) {
      throw new Error('No text block in Claude response');
    }

    const summarized = textBlock.text.trim();
    return summarized.length <= 30 ? summarized : summarized.substring(0, 30);
  } catch (error) {
    console.error('Summarization error:', error);
    // Fall back to truncation
    return content.substring(0, 200);
  }
}

async function transformToXiaohongshu(content) {
  // Handle different content formats
  let textToProcess = '';
  let authorName = '';
  let platform = '';

  if (typeof content === 'string') {
    textToProcess = content;
  } else if (content.content && typeof content.content === 'string') {
    // From popup: { content: "..." } or { content: { platform, text, ... } }
    if (typeof content.content === 'object') {
      return transformToXiaohongshu(content.content);
    }
    textToProcess = content.content;
  } else if (content.posts && Array.isArray(content.posts)) {
    // Weibo feed format — multiple posts
    platform = content.platform || 'weibo';
    const postTexts = content.posts.map((post, i) => {
      const author = post.author ? `@${post.author}` : '';
      return `--- 第${i + 1}条 ${author} ---\n${post.text}`;
    });
    textToProcess = postTexts.join('\n\n');
  } else if (content.text) {
    // Single tweet/weibo format
    textToProcess = content.fullText || content.text;
    authorName = content.author || '';
    platform = content.platform || '';
  } else if (content.tweets && Array.isArray(content.tweets)) {
    // Thread format
    textToProcess = content.tweets[0]?.fullText || content.tweets[0]?.text || '';
    authorName = content.tweets[0]?.author || '';
    platform = content.platform || '';
  } else {
    textToProcess = JSON.stringify(content);
  }

  // Build input with context
  let inputWithContext = '';
  if (platform) {
    inputWithContext += `来源平台: ${platform === 'weibo' ? '微博' : 'X (Twitter)'}\n`;
  }
  if (authorName) {
    inputWithContext += `作者: ${authorName}\n`;
  }
  inputWithContext += `\n内容:\n${textToProcess}`;

  console.log('=== CLAUDE INPUT ===');
  console.log(inputWithContext);
  console.log('===================');

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: inputWithContext
        }
      ]
    });

    // Handle different content block types
    const textBlock = message.content.find(block => block.type === 'text');
    if (!textBlock) {
      throw new Error('No text block in Claude response');
    }
    return textBlock.text.trim();
  } catch (error) {
    console.error('Claude API error:', error);
    throw new Error(`Claude API failed: ${error.message}`);
  }
}

module.exports = {
  transformToXiaohongshu,
  summarizeForImage
};
