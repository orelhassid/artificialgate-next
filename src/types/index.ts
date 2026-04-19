export type Theme = "light" | "dark";
export type Language = "he" | "en";

export interface AppSettings {
  version: string;
  theme: Theme;
  language: Language;
  animationsEnabled: boolean;
}

export interface PromptVariable {
  id: string;
  label: string;
  placeholder: string;
  type: "text" | "textarea" | "select" | "radio" | "checkbox";
  options?: string[];
}

export interface TemplateOutputSettings {
  text: {
    length: "concise" | "standard" | "detailed";
    tone: "professional" | "friendly" | "neutral" | "formal_legal";
    emojis: "none" | "few" | "many";
    structure: "prose" | "bullets";
  };
  image: {
    enabled: boolean;
    style: "photorealistic" | "illustration" | "3d" | "flat" | "auto";
    colors: "brand" | "dynamic";
    size: "1k" | "2k" | "4k";
  };
}

export interface OutputInstructionOptionRow {
  id: string;
  label_he: string;
  label_en: string;
  prompt: string;
  apiSize?: string;
}

export interface OutputInstructionCatalog {
  text: {
    length: OutputInstructionOptionRow[];
    tone: OutputInstructionOptionRow[];
    emojis: OutputInstructionOptionRow[];
    structure: OutputInstructionOptionRow[];
  };
  image: {
    style: OutputInstructionOptionRow[];
    colors: OutputInstructionOptionRow[];
    size: OutputInstructionOptionRow[];
  };
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId?: string | null;
  icon?: string;
  iconKey?: string;
  basePrompt: string;
  variables: PromptVariable[];
  targetRoles?: string[];
  outputSettings?: TemplateOutputSettings;
  generateImageDefault?: boolean;
  slug?: string;
  isPublic?: boolean;
  visibility?: "public" | "private";
  userId?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface TemplateCategory {
  id: string;
  slug: string;
  name: string;
  nameEn?: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface HistoryItem {
  id: string;
  templateId?: string;
  templateTitle?: string;
  prompt: string;
  output: string;
  imageUrl?: string;
  timestamp: number;
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  avatarUrl?: string;
  styleContextSummary?: string;
  onboardingComplete?: boolean;
  isAdmin?: boolean;
}

export interface UsageState {
  generationsCount: number;
  maxFree: number;
  isPro: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface GroundingPayload {
  webSearchQueries: string[];
  sources: GroundingSource[];
}

export interface GenerateRequest {
  prompt: string;
  templateId?: string;
  templateTitle?: string;
  skipImagePreview?: boolean;
  useGrounding?: boolean;
  useStyle?: boolean;
  imageOnly?: boolean;
  preserveText?: string;
  outputSettings?: TemplateOutputSettings;
}

export interface GenerateResponse {
  text?: string;
  imageUrl?: string;
  grounding?: GroundingPayload;
  error?: string;
}
