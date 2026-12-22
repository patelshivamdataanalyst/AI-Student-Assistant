import { describe, it, expect, beforeEach } from 'vitest';
import { conversationService } from '../src/services/conversation';

describe('ConversationService', () => {
  beforeEach(() => {
    // Clear all conversations before each test
    (conversationService as unknown as { conversations: Map<string, unknown> }).conversations.clear();
  });

  describe('create', () => {
    it('should create a new conversation with unique ID', () => {
      const conv1 = conversationService.create();
      const conv2 = conversationService.create();

      expect(conv1.id).toBeDefined();
      expect(conv2.id).toBeDefined();
      expect(conv1.id).not.toBe(conv2.id);
      expect(conv1.messages).toEqual([]);
      expect(conv1.createdAt).toBeInstanceOf(Date);
      expect(conv1.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('get', () => {
    it('should return conversation by ID', () => {
      const created = conversationService.create();
      const retrieved = conversationService.get(created.id);

      expect(retrieved).toEqual(created);
    });

    it('should return undefined for non-existent ID', () => {
      const retrieved = conversationService.get('non-existent-id');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('addMessage', () => {
    it('should add message to conversation', () => {
      const created = conversationService.create();
      const message = { role: 'user' as const, content: 'Hello' };

      const updated = conversationService.addMessage(created.id, message);

      expect(updated).toBeDefined();
      expect(updated?.messages).toHaveLength(1);
      expect(updated?.messages[0]).toEqual(
        expect.objectContaining({ role: 'user', content: 'Hello' })
      );
      expect(updated?.updatedAt).toBeInstanceOf(Date);
    });

    it('should return undefined for non-existent conversation', () => {
      const result = conversationService.addMessage('non-existent', { role: 'user', content: 'Test' });
      expect(result).toBeUndefined();
    });
  });

  describe('getMessages', () => {
    it('should return messages for conversation', () => {
      const created = conversationService.create();
      conversationService.addMessage(created.id, { role: 'user', content: 'Hello' });
      conversationService.addMessage(created.id, { role: 'assistant', content: 'Hi there!' });

      const messages = conversationService.getMessages(created.id);

      expect(messages).toHaveLength(2);
      expect(messages[0].content).toBe('Hello');
      expect(messages[1].content).toBe('Hi there!');
    });

    it('should return empty array for non-existent conversation', () => {
      const messages = conversationService.getMessages('non-existent');
      expect(messages).toEqual([]);
    });
  });

  describe('delete', () => {
    it('should delete conversation and return true', () => {
      const created = conversationService.create();
      const deleted = conversationService.delete(created.id);

      expect(deleted).toBe(true);
      expect(conversationService.get(created.id)).toBeUndefined();
    });

    it('should return false for non-existent conversation', () => {
      const deleted = conversationService.delete('non-existent');
      expect(deleted).toBe(false);
    });
  });

  describe('list', () => {
    it('should return all conversations', () => {
      const conv1 = conversationService.create();
      const conv2 = conversationService.create();

      const list = conversationService.list();

      expect(list).toHaveLength(2);
      expect(list.map(c => c.id).sort()).toEqual([conv1.id, conv2.id].sort());
    });

    it('should return empty array when no conversations', () => {
      const list = conversationService.list();
      expect(list).toEqual([]);
    });
  });
});