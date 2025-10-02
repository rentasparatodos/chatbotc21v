
import { FieldValue, Timestamp } from 'firebase/firestore';

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: FieldValue | Date;
};

export type AppUser = {
    uid: string;
    email: string;
    role: 'admin' | 'user';
    createdAt: Timestamp | Date;
};
