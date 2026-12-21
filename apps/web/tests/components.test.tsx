import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Chat } from '../src/components/Chat';
import { Summarize } from '../src/components/Summarize';
import { GenerateQuestions } from '../src/components/GenerateQuestions';
import { apiService } from '../src/services/api';
import React from 'react';

vi.mock('../src/services/api', () => ({
  apiService: {
    createConversation: vi.fn(),
    streamMessage: vi.fn(),
    getConversation: vi.fn(),
    summarize: vi.fn(),
    generateQuestions: vi.fn(),
    healthCheck: vi.fn(),
  },
}));

const mockApiService = apiService as unknown as {
  createConversation: ReturnType<typeof vi.fn>;
  streamMessage: ReturnType<typeof vi.fn>;
  getConversation: ReturnType<typeof vi.fn>;
  summarize: ReturnType<typeof vi.fn>;
  generateQuestions: ReturnType<typeof vi.fn>;
  healthCheck: ReturnType<typeof vi.fn>;
};

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('Chat Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiService.createConversation.mockResolvedValue({ id: 'test-conv-id' });
    mockApiService.streamMessage.mockImplementation(async function* () {
      yield { type: 'chunk', content: 'Hello' };
      yield { type: 'chunk', content: ' World' };
      yield { type: 'done' };
    });
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  it('renders chat input and send button', () => {
    renderWithRouter(<Chat conversationId={null} onConversationCreate={vi.fn()} />);
    
    expect(screen.getByPlaceholderText('Ask a question...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
  });

  it('shows New Chat button', () => {
    renderWithRouter(<Chat conversationId={null} onConversationCreate={vi.fn()} />);
    
    expect(screen.getByRole('button', { name: 'New Chat' })).toBeInTheDocument();
  });

  it('creates conversation and sends message on form submit', async () => {
    const onConversationCreate = vi.fn();
    renderWithRouter(<Chat conversationId={null} onConversationCreate={onConversationCreate} />);
    
    const input = screen.getByPlaceholderText('Ask a question...');
    fireEvent.change(input, { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    
    await waitFor(() => {
      expect(mockApiService.createConversation).toHaveBeenCalled();
    });
    
    await waitFor(() => {
      expect(onConversationCreate).toHaveBeenCalledWith('test-conv-id');
    });
  });
});

describe('Summarize Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiService.summarize.mockResolvedValue({
      summary: 'This is a summary.',
      originalLength: 100,
      summaryLength: 20,
    });
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  it('renders summarize form', () => {
    renderWithRouter(<Summarize />);
    
    expect(screen.getByLabelText('Text to Summarize')).toBeInTheDocument();
    expect(screen.getByLabelText('Max Summary Length')).toBeInTheDocument();
    expect(screen.getByLabelText('Summary Style')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Summarize' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
  });

  it('calls summarize API on submit', async () => {
    renderWithRouter(<Summarize />);
    
    const textarea = screen.getByLabelText('Text to Summarize');
    fireEvent.change(textarea, { target: { value: 'This is a long text to summarize.' } });
    
    const submitButton = screen.getByRole('button', { name: 'Summarize' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockApiService.summarize).toHaveBeenCalledWith({
        text: 'This is a long text to summarize.',
        maxLength: 500,
        style: 'concise',
      });
    });
  });

  it('displays summary result', async () => {
    renderWithRouter(<Summarize />);
    
    const textarea = screen.getByLabelText('Text to Summarize');
    fireEvent.change(textarea, { target: { value: 'Text to summarize' } });
    
    const submitButton = screen.getByRole('button', { name: 'Summarize' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('This is a summary.')).toBeInTheDocument();
    });
    
    await waitFor(() => {
      expect(screen.getByText('Original: 100 chars')).toBeInTheDocument();
      expect(screen.getByText('Summary: 20 chars')).toBeInTheDocument();
      expect(screen.getByText('80% reduction')).toBeInTheDocument();
    });
  });

  it('clears form on clear button click', async () => {
    renderWithRouter(<Summarize />);
    
    const textarea = screen.getByLabelText('Text to Summarize');
    fireEvent.change(textarea, { target: { value: 'Text to summarize' } });
    
    const submitButton = screen.getByRole('button', { name: 'Summarize' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('This is a summary.')).toBeInTheDocument();
    });
    
    const clearButton = screen.getByRole('button', { name: 'Clear' });
    fireEvent.click(clearButton);
    
    expect(textarea).toHaveValue('');
    expect(screen.queryByText('This is a summary.')).not.toBeInTheDocument();
  });
});

describe('GenerateQuestions Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockApiService.generateQuestions.mockResolvedValue({
      topic: 'Math',
      questions: [
        {
          question: 'What is 2+2?',
          options: ['3', '4', '5', '6'],
          correctAnswer: 1,
          explanation: '2+2 equals 4.',
        },
      ],
    });
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  it('renders generate questions form', () => {
    renderWithRouter(<GenerateQuestions />);
    
    expect(screen.getByLabelText('Topic')).toBeInTheDocument();
    expect(screen.getByLabelText('Optional: Reference Notes')).toBeInTheDocument();
    expect(screen.getByLabelText('Number of Questions')).toBeInTheDocument();
    expect(screen.getByLabelText('Difficulty')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Generate Questions' })).toBeInTheDocument();
  });

  it('calls generateQuestions API on submit', async () => {
    renderWithRouter(<GenerateQuestions />);
    
    const topicInput = screen.getByLabelText('Topic');
    fireEvent.change(topicInput, { target: { value: 'Math' } });
    
    const submitButton = screen.getByRole('button', { name: 'Generate Questions' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockApiService.generateQuestions).toHaveBeenCalledWith({
        topic: 'Math',
        count: 5,
        notes: '',
        difficulty: 'medium',
      });
    });
  });

  it('displays generated questions', async () => {
    renderWithRouter(<GenerateQuestions />);
    
    const topicInput = screen.getByLabelText('Topic');
    fireEvent.change(topicInput, { target: { value: 'Math' } });
    
    const submitButton = screen.getByRole('button', { name: 'Generate Questions' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('What is 2+2?')).toBeInTheDocument();
    });
    
    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('6')).toBeInTheDocument();
    });
  });

  it('allows selecting answers and checking them', async () => {
    renderWithRouter(<GenerateQuestions />);
    
    const topicInput = screen.getByLabelText('Topic');
    fireEvent.change(topicInput, { target: { value: 'Math' } });
    
    const submitButton = screen.getByRole('button', { name: 'Generate Questions' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('What is 2+2?')).toBeInTheDocument();
    });
    
    // Select option B (index 1 - value '4')
    const radioOptions = screen.getAllByRole('radio');
    fireEvent.click(radioOptions[1]);
    
    await waitFor(() => {
      const checkButton = screen.getByRole('button', { name: 'Check Answers' });
      expect(checkButton).not.toBeDisabled();
    });
    
    const checkButton = screen.getByRole('button', { name: 'Check Answers' });
    fireEvent.click(checkButton);
    
    await waitFor(() => {
      expect(screen.getByText('Score: 1/1')).toBeInTheDocument();
      expect(screen.getByText((content) => content.includes('2+2 equals 4.'))).toBeInTheDocument();
    });
  });
});