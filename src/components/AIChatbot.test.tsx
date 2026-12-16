import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import AIChatbot from './AIChatbot';

vi.mock('@/hooks/useAppTranslation', () => {
  const t = (_key: string, fallback: string) => fallback;
  return { useAppTranslation: () => ({ t, i18n: { language: 'en' } }) };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
});

function openChat() {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  const send = vi.fn(() => new Promise<Response>(() => {}));
  vi.stubGlobal('fetch', send);
  render(createElement(AIChatbot));
  fireEvent.click(screen.getByRole('button', { name: 'Open chat assistant' }));
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: '東京' } });
  return { input, send };
}

it('leaves input method confirmation to the editor', () => {
  const { input, send } = openChat();
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
  expect(send).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue('東京')).toBe(input);
});

it('keeps the next draft intact until the previous request finishes', () => {
  const { input, send } = openChat();
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.change(input, { target: { value: 'Second question' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  expect(send).toHaveBeenCalledTimes(1);
  expect(screen.getByDisplayValue('Second question')).toBe(input);
});
