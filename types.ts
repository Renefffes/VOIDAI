
export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  image?: {
    data: string;
    mimeType: string;
  };
}

export enum AuthStatus {
  IDLE = 'IDLE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
