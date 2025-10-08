import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ContentGenerationOptions {
  tone?: 'professional' | 'casual' | 'energetic' | 'dramatic';
  length?: 'short' | 'medium' | 'long';
  platform?: 'tiktok' | 'instagram' | 'youtube' | 'twitter';
  language?: string;
}

export class AIContentGenerator {
  async generateShortTitle(
    powerWord: string,
    context: string,
    options: ContentGenerationOptions = {}
  ): Promise<string> {
    const { tone = 'energetic', length = 'short', platform = 'tiktok' } = options;

    const toneInstructions = {
      professional: 'Use professional, authoritative language',
      casual: 'Use casual, conversational language',
      energetic: 'Use energetic, exciting language with action words',
      dramatic: 'Use dramatic, attention-grabbing language'
    };

    const lengthInstructions = {
      short: 'Keep under 50 characters',
      medium: 'Keep under 80 characters',
      long: 'Keep under 120 characters'
    };

    const platformInstructions = {
      tiktok: 'Optimize for TikTok trends and viral potential',
      instagram: 'Optimize for Instagram engagement and aesthetics',
      youtube: 'Optimize for YouTube click-through rates',
      twitter: 'Optimize for Twitter engagement and retweets'
    };

    const prompt = `
Generate a compelling title for a video short featuring the power word "${powerWord}".

Context: "${context}"

Requirements:
- ${toneInstructions[tone]}
- ${lengthInstructions[length]}
- ${platformInstructions[platform]}
- Include the power word "${powerWord}" naturally
- Make it click-worthy and engaging
- Avoid clickbait or misleading content

Return only the title, no additional text.
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating viral video titles. Generate compelling, click-worthy titles that drive engagement.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 100,
      });

      return response.choices[0]?.message?.content?.trim() || `The Power of ${powerWord}`;
    } catch (error) {
      console.error('Title generation error:', error);
      return `The Power of ${powerWord}`;
    }
  }

  async generateHashtags(
    title: string,
    powerWord: string,
    context: string,
    options: ContentGenerationOptions = {}
  ): Promise<string[]> {
    const { platform = 'tiktok', language = 'en' } = options;

    const platformInstructions = {
      tiktok: 'Generate TikTok-style hashtags that are trending and relevant',
      instagram: 'Generate Instagram hashtags for maximum reach and engagement',
      youtube: 'Generate YouTube hashtags for discoverability',
      twitter: 'Generate Twitter hashtags for trending topics'
    };

    const prompt = `
Generate relevant hashtags for a video short with the title "${title}".

Power Word: "${powerWord}"
Context: "${context}"
Platform: ${platform}
Language: ${language}

Requirements:
- ${platformInstructions[platform]}
- Include 10-15 hashtags
- Mix of broad and niche hashtags
- Include trending hashtags when relevant
- Include the power word as a hashtag
- Ensure hashtags are appropriate and relevant

Return only the hashtags separated by spaces, starting with #.
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating viral hashtags for social media platforms.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 200,
      });

      const hashtags = response.choices[0]?.message?.content?.trim() || '';
      return hashtags.split(' ').filter(tag => tag.startsWith('#'));
    } catch (error) {
      console.error('Hashtag generation error:', error);
      return [`#${powerWord.toLowerCase()}`, '#viral', '#shorts', '#trending'];
    }
  }

  async generateDescription(
    title: string,
    powerWord: string,
    context: string,
    options: ContentGenerationOptions = {}
  ): Promise<string> {
    const { tone = 'energetic', platform = 'tiktok', length = 'medium' } = options;

    const lengthInstructions = {
      short: 'Keep under 100 characters',
      medium: 'Keep under 200 characters',
      long: 'Keep under 300 characters'
    };

    const prompt = `
Generate a compelling description for a video short with the title "${title}".

Power Word: "${powerWord}"
Context: "${context}"
Platform: ${platform}

Requirements:
- ${lengthInstructions[length]}
- Use ${tone} tone
- Include a call-to-action
- Mention the key value or benefit
- Optimize for ${platform} engagement
- Make it shareable and engaging

Return only the description, no additional text.
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating engaging video descriptions that drive engagement and shares.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 300,
      });

      return response.choices[0]?.message?.content?.trim() || 
        `Discover the power of ${powerWord} in this amazing video! 🚀 #${powerWord.toLowerCase()} #viral`;
    } catch (error) {
      console.error('Description generation error:', error);
      return `Discover the power of ${powerWord} in this amazing video! 🚀`;
    }
  }

  async generateCaptions(
    transcript: string,
    powerWords: string[],
    options: ContentGenerationOptions = {}
  ): Promise<Array<{text: string, start: number, end: number}>> {
    const { language = 'en' } = options;

    const prompt = `
Generate optimized captions for a video short based on this transcript:

Transcript: "${transcript}"
Power Words: ${powerWords.join(', ')}

Requirements:
- Break into 2-3 second segments
- Highlight power words with emphasis
- Use engaging, punchy language
- Keep captions short and impactful
- Optimize for social media viewing
- Include emojis where appropriate

Return as JSON array with format:
[
  {"text": "caption text", "start": 0, "end": 2.5},
  {"text": "next caption", "start": 2.5, "end": 5.0}
]
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating engaging video captions optimized for social media platforms.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.6,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from GPT-4');

      return JSON.parse(content);
    } catch (error) {
      console.error('Caption generation error:', error);
      // Fallback to simple word-based segmentation
      return this.generateFallbackCaptions(transcript);
    }
  }

  private generateFallbackCaptions(transcript: string): Array<{text: string, start: number, end: number}> {
    const words = transcript.split(' ');
    const wordsPerSecond = 2.5; // Average speaking rate
    const segmentDuration = 3; // 3 seconds per caption
    
    const captions = [];
    let currentTime = 0;
    
    for (let i = 0; i < words.length; i += Math.floor(wordsPerSecond * segmentDuration)) {
      const segmentWords = words.slice(i, i + Math.floor(wordsPerSecond * segmentDuration));
      const text = segmentWords.join(' ');
      
      if (text.trim()) {
        captions.push({
          text: text.trim(),
          start: currentTime,
          end: currentTime + segmentDuration
        });
        currentTime += segmentDuration;
      }
    }
    
    return captions;
  }

  async generateThumbnailPrompt(
    title: string,
    powerWord: string,
    context: string,
    style: 'minimal' | 'bold' | 'artistic' | 'professional' = 'bold'
  ): Promise<string> {
    const styleInstructions = {
      minimal: 'Clean, simple design with minimal elements',
      bold: 'Bold, eye-catching design with strong colors',
      artistic: 'Creative, artistic design with unique elements',
      professional: 'Professional, polished design suitable for business'
    };

    const prompt = `
Generate a DALL-E prompt for creating a thumbnail for a video short.

Title: "${title}"
Power Word: "${powerWord}"
Context: "${context}"
Style: ${styleInstructions[style]}

Requirements:
- Include the power word "${powerWord}" prominently
- Use ${style} style
- Optimize for social media thumbnail (9:16 aspect ratio)
- High contrast and readable text
- Eye-catching and engaging
- Professional quality

Return only the DALL-E prompt, no additional text.
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating DALL-E prompts for social media thumbnails.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 200,
      });

      return response.choices[0]?.message?.content?.trim() || 
        `A bold, eye-catching thumbnail featuring the text "${powerWord}" in large, vibrant letters on a gradient background, social media style, high contrast`;
    } catch (error) {
      console.error('Thumbnail prompt generation error:', error);
      return `A bold, eye-catching thumbnail featuring the text "${powerWord}" in large, vibrant letters on a gradient background, social media style, high contrast`;
    }
  }

  async analyzeEngagementPotential(
    title: string,
    description: string,
    hashtags: string[],
    platform: string
  ): Promise<{
    score: number;
    feedback: string[];
    suggestions: string[];
  }> {
    const prompt = `
Analyze the engagement potential of this social media content:

Title: "${title}"
Description: "${description}"
Hashtags: ${hashtags.join(', ')}
Platform: ${platform}

Rate from 1-10 and provide:
1. Overall engagement score
2. Specific feedback on what works well
3. Suggestions for improvement

Return as JSON:
{
  "score": 8,
  "feedback": ["Strong title", "Good hashtag mix"],
  "suggestions": ["Add more emojis", "Include trending hashtags"]
}
`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at analyzing social media content for engagement potential.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.5,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content?.trim();
      if (!content) throw new Error('No response from GPT-4');

      return JSON.parse(content);
    } catch (error) {
      console.error('Engagement analysis error:', error);
      return {
        score: 7,
        feedback: ['Content looks engaging'],
        suggestions: ['Consider adding more trending hashtags']
      };
    }
  }
}
