export type CultureType = "film" | "book" | "album" | "song";

export interface CultureItem {
  id: string;
  user_id?: string;
  type: CultureType;
  title: string;
  creator: string;
  year: number;
  note: string;
  tags: string[];
  created_at?: string;
}

export interface Theme {
  name: string;
  score: number;
  description: string;
}

export interface Archetype {
  name: string;
  score: number;
  description: string;
}

export interface EmotionalTone {
  melancholy: number;
  wonder: number;
  tension: number;
  calm: number;
}

export interface Connection {
  source: string;
  target: string;
  strength: number;
  theme: string;
  reason: string;
}

export interface AnalysisResult {
  dominant_themes: Theme[];
  archetypes: Archetype[];
  emotional_tone: EmotionalTone;
  connections: Connection[];
  summary: string;
}

export interface AtlasData {
  items: CultureItem[];
  analysis: AnalysisResult | null;
  created_at: string;
}
