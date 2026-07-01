export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  time: string;
  correctionNote?: string | null;
}
