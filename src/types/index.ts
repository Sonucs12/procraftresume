export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  dataAiHint?: string;
  initialContent: string; // HTML string for the editor
}
