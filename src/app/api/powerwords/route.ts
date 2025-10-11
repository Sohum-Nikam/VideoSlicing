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

    // Combine all captions into a single text for analysis
    const fullTranscript = captions.map(caption => caption.text).join(' ');
    
    // Analyze power words using OpenAI GPT-4
    const prompt = `Analyze the following video transcript and identify power words - words that are particularly engaging, persuasive, or emotionally impactful. For each power word, provide:
1. The word itself
2. Start time in the video
3. End time in the video
4. Weight/score (0-1) indicating impact
5. Context (the sentence containing the word)

Transcript: "${fullTranscript}"

Video Duration: ${videoDuration} seconds

Return your response as a JSON array with the following structure:
[
  {
    "word": "string",
    "startTime": number,
    "endTime": number,
    "weight": number,
    "context": "string"
  }
]

Focus on words that would be effective for creating engaging video shorts.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert content analyst specializing in identifying impactful words in video transcripts.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: 'json_object' }
    });

    const responseContent = completion.choices[0].message.content;
    const powerWordsData = responseContent ? JSON.parse(responseContent) : [];

    // Generate heatmap data based on power word distribution
    const segments = 100;
    const segmentDuration = videoDuration / segments;
    const heatmapData = Array.from({ length: segments }, (_, i) => {
      const segmentStart = i * segmentDuration;
      const segmentEnd = segmentStart + segmentDuration;
      
      // Count power words in this segment
      const wordCount = powerWordsData.filter((pw: any) => 
        pw.startTime >= segmentStart && pw.startTime < segmentEnd
      ).length;
      
      // Calculate intensity based on word count (0-1 scale)
      const intensity = Math.min(1, wordCount / 3); // Normalize by max expected words per segment
      
      return {
        time: segmentStart,
        intensity,
        wordCount
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        powerWords: powerWordsData,
        heatmapData,
        totalWords: powerWordsData.length,
        averageWeight: powerWordsData.reduce((sum: number, pw: any) => sum + pw.weight, 0) / (powerWordsData.length || 1),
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