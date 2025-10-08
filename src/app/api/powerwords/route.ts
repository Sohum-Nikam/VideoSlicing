import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { captions, videoDuration, intensity = 'medium' } = body;

    if (!captions || !Array.isArray(captions)) {
      return NextResponse.json({ 
        error: 'Captions array is required' 
      }, { status: 400 });
    }

    // Analyze captions for power words
    const powerWords = await detectPowerWords(captions, videoDuration, intensity);
    
    // Apply sentiment analysis and ranking
    const rankedPowerWords = await rankPowerWords(powerWords, captions);
    
    // Generate heatmap data
    const heatmapData = generateHeatmapData(rankedPowerWords, videoDuration);

    return NextResponse.json({
      success: true,
      data: {
        powerWords: rankedPowerWords,
        heatmapData,
        totalWords: rankedPowerWords.length,
        averageWeight: rankedPowerWords.reduce((sum, pw) => sum + pw.weight, 0) / rankedPowerWords.length,
        analyzedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Power words analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze power words. Please try again.' },
      { status: 500 }
    );
  }
}

async function detectPowerWords(
  captions: Array<{text: string, start: number, end: number}>,
  videoDuration: number,
  intensity: string
): Promise<Array<{word: string, startTime: number, endTime: number, weight: number, context: string}>> {
  
  const transcript = captions.map(c => c.text).join(' ');
  
  const intensityPrompt = {
    low: 'Focus on moderately engaging words that could work for educational content.',
    medium: 'Focus on emotionally engaging words that create interest and curiosity.',
    high: 'Focus on highly emotional, dramatic, or impactful words that create strong reactions.'
  }[intensity] || intensityPrompt.medium;

  const prompt = `
Analyze the following video transcript and identify emotionally strong, engaging, or impactful words and phrases that would make compelling video shorts.

Focus on words that convey:
- Success, achievement, breakthrough, victory
- Failure, struggle, challenge overcome, resilience  
- Journey, transformation, growth, evolution
- Innovation, creativity, disruption, revolution
- Courage, bravery, determination, unstoppable
- Surprise, shock, revelation, discovery
- Urgency, importance, critical, essential
- Power, strength, dominance, supremacy

${intensityPrompt}

Return ONLY a JSON array of objects with this exact format:
[
  {
    "word": "exact word or phrase from transcript",
    "startTime": timestamp_in_seconds,
    "endTime": timestamp_in_seconds,
    "weight": number_between_0_and_1,
    "context": "brief context around the word"
  }
]

Video Duration: ${videoDuration} seconds
Transcript: "${transcript}"
`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at identifying emotionally powerful moments in video content. Return only valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 2000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from GPT-4');
    }

    // Parse and validate JSON response
    const powerWords = JSON.parse(content) as Array<{
      word: string;
      startTime: number;
      endTime: number;
      weight: number;
      context: string;
    }>;
    
    // Validate and filter results
    return powerWords.filter(pw => 
      pw.word && 
      typeof pw.startTime === 'number' && 
      typeof pw.endTime === 'number' && 
      pw.weight > 0.3 &&
      pw.startTime >= 0 &&
      pw.endTime <= videoDuration
    );
    
  } catch (error) {
    console.error('GPT-4 power word detection error:', error);
    throw new Error('Failed to detect power words');
  }
}

async function rankPowerWords(
  powerWords: Array<{word: string, startTime: number, endTime: number, weight: number, context: string}>,
  captions: Array<{text: string, start: number, end: number}>
): Promise<Array<{word: string, startTime: number, endTime: number, weight: number, context: string, rank: number}>> {
  
  // Apply additional ranking factors
  const rankedWords = powerWords.map(pw => {
    let adjustedWeight = pw.weight;
    
    // Boost weight for words at beginning/end of video (hook potential)
    const videoPosition = pw.startTime / (captions[captions.length - 1]?.end || 1);
    if (videoPosition < 0.1 || videoPosition > 0.9) {
      adjustedWeight *= 1.2;
    }
    
    // Boost weight for shorter, punchier words
    if (pw.word.length <= 10) {
      adjustedWeight *= 1.1;
    }
    
    // Boost weight for words with emotional context
    const emotionalKeywords = ['breakthrough', 'unstoppable', 'revolutionary', 'incredible', 'amazing', 'shocking', 'unbelievable'];
    if (emotionalKeywords.some(keyword => pw.word.toLowerCase().includes(keyword))) {
      adjustedWeight *= 1.3;
    }
    
    return {
      ...pw,
      weight: Math.min(1, adjustedWeight)
    };
  });

  // Sort by weight and assign ranks
  return rankedWords
    .sort((a, b) => b.weight - a.weight)
    .map((pw, index) => ({
      ...pw,
      rank: index + 1
    }));
}

function generateHeatmapData(
  powerWords: Array<{word: string, startTime: number, endTime: number, weight: number}>,
  videoDuration: number
): Array<{time: number, intensity: number, wordCount: number}> {
  
  const segments = 100; // Divide video into 100 segments
  const segmentDuration = videoDuration / segments;
  
  const heatmapData = Array.from({ length: segments }, (_, i) => {
    const segmentStart = i * segmentDuration;
    const segmentEnd = (i + 1) * segmentDuration;
    
    // Find power words in this segment
    const wordsInSegment = powerWords.filter(pw => 
      pw.startTime >= segmentStart && pw.startTime < segmentEnd
    );
    
    const intensity = wordsInSegment.reduce((sum, pw) => sum + pw.weight, 0);
    const wordCount = wordsInSegment.length;
    
    return {
      time: segmentStart,
      intensity: Math.min(1, intensity / 3), // Normalize intensity
      wordCount
    };
  });
  
  return heatmapData;
}
