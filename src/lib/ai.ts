import OpenAI from 'openai';
import { Caption, PowerWord } from '@/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeVideo(audioBuffer: Buffer): Promise<Caption[]> {
  try {
    // Convert Buffer to Uint8Array for File constructor
    const uint8Array = new Uint8Array(audioBuffer);
    
    const transcription = await openai.audio.transcriptions.create({
      file: new File([uint8Array], 'audio.mp3', { type: 'audio/mp3' }),
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['segment'],
    });

    const segments = transcription.segments || [];
    return segments.map(segment => ({
      text: segment.text,
      start: segment.start,
      end: segment.end,
    }));
  } catch (error) {
    console.error('Transcription error:', error);
    throw new Error('Failed to transcribe video');
  }
}

export async function detectPowerWords(captions: Caption[]): Promise<PowerWord[]> {
  try {
    const transcript = captions.map(c => c.text).join(' ');
    
    const prompt = `
    Analyze the following transcript and identify high-impact, emotionally charged words or phrases that would make compelling video shorts. 
    Focus on words that convey:
    - Success, achievement, breakthrough
    - Failure, struggle, challenge overcome
    - Journey, transformation, growth
    - Innovation, creativity, disruption
    - Courage, bravery, determination
    - Unstoppable, powerful, game-changing moments
    
    Return ONLY a JSON array of objects with this exact format:
    [
      {
        "word": "exact word or phrase from transcript",
        "startTime": timestamp_in_seconds,
        "endTime": timestamp_in_seconds,
        "confidence": number_between_0_and_1
      }
    ]
    
    Transcript: "${transcript}"
    `;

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
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from GPT-4');
    }

    // Parse the JSON response
    const powerWords = JSON.parse(content) as PowerWord[];
    
    // Validate and filter results
    return powerWords.filter(pw => 
      pw.word && 
      typeof pw.startTime === 'number' && 
      typeof pw.endTime === 'number' && 
      pw.confidence > 0.5
    );
  } catch (error) {
    console.error('Power word detection error:', error);
    throw new Error('Failed to detect power words');
  }
}

export async function generateShortTitle(powerWord: PowerWord, context: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Generate compelling, click-worthy titles for video shorts. Keep them under 60 characters and make them engaging.'
        },
        {
          role: 'user',
          content: `Create a title for a video short featuring the power word "${powerWord.word}" in this context: "${context}"`
        }
      ],
      temperature: 0.7,
      max_tokens: 50,
    });

    return response.choices[0]?.message?.content?.trim() || `The Power of ${powerWord.word}`;
  } catch (error) {
    console.error('Title generation error:', error);
    return `The Power of ${powerWord.word}`;
  }
}
