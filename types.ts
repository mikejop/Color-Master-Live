export interface SessionData {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  objectives: string[];
  content: {
    sectionTitle: string;
    details: string[];
  }[];
  takeaway: string;
}

export enum ToolType {
  SCOPE_SIMULATOR = 'SCOPE_SIMULATOR',
  COLOR_MATCHER = 'COLOR_MATCHER',
  MOOD_BUILDER = 'MOOD_BUILDER',
  QC_CHECKLIST = 'QC_CHECKLIST',
  NONE = 'NONE'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
