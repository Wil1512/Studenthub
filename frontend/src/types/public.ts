export interface PublicDocument {
  id: string;
  title: string;
  category: string;
  description: string;
  downloadUrl?: string;
  fileSize?: string;
  fileType?: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}