import { v4 as uuidv4 } from 'uuid';
import type { Conversation, Message } from '@asa/types';

class ConversationService {
  private conversations = new Map<string, Conversation>();

  create(): Conversation {
    const id = uuidv4();
    const now = new Date();
    const conversation: Conversation = {
      id,
      userId: 'anonymous', // TODO: Get from auth
      title: 'New Conversation',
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

  addMessage(id: string, message: Omit<Message, 'id' | 'conversationId' | 'createdAt'>): Conversation | undefined {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;

    const newMessage: Message = {
      id: uuidv4(),
      conversationId: id,
      role: message.role,
      content: message.content,
      tokens: message.tokens,
      createdAt: new Date(),
    };

    conversation.messages.push(newMessage);
    conversation.updatedAt = new Date();
    return conversation;
  }

  getMessages(id: string): Message[] {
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