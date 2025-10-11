export interface Caption {
  text: string;
  start: number;
  end: number;
}

export interface PowerWord {
  word: string;
  startTime: number;
  endTime: number;
  confidence: number;
}

export interface VideoAnalysis {
  captions: Caption[];
  powerWords: PowerWord[];
  duration: number;
}

export interface ShortConfig {
  numberOfShorts: number;
  duration: 30 | 45 | 60;
}

export interface GeneratedShort {
  id: string;
  title: string;
  duration: number;
  startTime: number;
  endTime: number;
  powerWord: PowerWord;
  filePath: string;
  thumbnailPath: string;
  captions: Caption[];
}

export interface ProcessingStatus {
  stage: 'uploading' | 'transcribing' | 'analyzing' | 'generating' | 'complete' | 'error';
  progress: number;
  message: string;
}

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  url: string;
  file?: File; // Add optional File object
}