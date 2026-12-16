import { v4 as uuidv4 } from 'uuid';
import { Conversation, ChatMessage } from '../types';

class ConversationService {
  private conversations = new Map<string, Conversation>();

  create(): Conversation {
    const id = uuidv4();
    const now = new Date();
    const conversation: Conversation = {
      id,
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  get(id: string): Conversation | undefined {
    return this.conversations.get(id);
  }

  addMessage(id: string, message: ChatMessage): Conversation | undefined {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;
    
    conversation.messages.push(message);
    conversation.updatedAt = new Date();
    return conversation;
  }

  getMessages(id: string): ChatMessage[] {
    const conversation = this.conversations.get(id);
    return conversation?.messages || [];
  }

  delete(id: string): boolean {
    return this.conversations.delete(id);
  }

  list(): Conversation[] {
    return Array.from(this.conversations.values());
  }
}

export const conversationService = new ConversationService();