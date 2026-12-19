import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

// Mock environment
process.env.NODE_ENV = 'test';

// Mock fetch globally
global.fetch = vi.fn();

// Mock scrollIntoView for jsdom
Element.prototype.scrollIntoView = vi.fn();

// Mock console.error to reduce noise
const originalError = console.error;
console.error = (...args: unknown[]) => {
  if (args[0]?.includes?.('Warning: ReactDOM.render is no longer supported')) {
    return;
  }
  originalError.apply(console, args);
};

vi.setConfig({ testTimeout: 10000 });