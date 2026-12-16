import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TranslationProvider from '@/context/TranslationProvider';
import ContactForm from './ContactForm';

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function renderStaticForm() {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/ces-ltd.com');
  const submit = vi.fn();
  function Harness() {
    const [contactForm, setContactForm] = useState({
      name: '', email: '', company: '', region: 'India', message: '',
    });
    return (
      <TranslationProvider>
        <ContactForm contactForm={contactForm} setContactForm={setContactForm}
          contactStatus="idle" contactError={null} onSubmit={submit} />
      </TranslationProvider>
    );
  }
  render(<Harness />);
  return submit;
}

const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const prepare = () => fireEvent.click(screen.getByRole('button', { name: 'Prepare email draft' }));
const link = () => screen.queryByRole('link', { name: 'Open email draft' });

it('requires valid details before preparing a draft and invalidates it after an edit', () => {
  const submit = renderStaticForm();
  prepare();
  expect(link()).toBeNull();
  change('Full name', 'Example');
  change('Work email', 'invalid');
  change('Project goals', 'Energy + storage');
  prepare();
  expect(link()).toBeNull();
  change('Work email', 'example@example.com');
  prepare();
  expect(link()?.getAttribute('href')).toMatch(/^mailto:indiainfo@ces-ltd.com.*Energy%20%2B%20storage/);
  change('Project goals', '');
  expect(link()).toBeNull();
  prepare();
  expect(link()).toBeNull();
  expect(submit).not.toHaveBeenCalled();
});

it.each(['x'.repeat(4000), 'ऊर्जा'.repeat(100)])('preserves long or heavily encoded inquiries', message => {
  const submit = renderStaticForm();
  change('Full name', 'Example');
  change('Work email', 'example@example.com');
  change('Project goals', message);
  prepare();
  const href = screen.getByRole('link', { name: 'Open email app' }).getAttribute('href');
  expect(href).toBe('mailto:indiainfo@ces-ltd.com?subject=CES%20project%20inquiry');
  const text = screen.getByRole('textbox', { name: /too long/ }) as HTMLTextAreaElement;
  expect(text.value).toBe(message + '\n\nExample\n\nexample@example.com\nIndia');
  expect(submit).not.toHaveBeenCalled();
});

it('includes autofilled details even when the browser did not dispatch an input event', () => {
  renderStaticForm();
  change('Project goals', 'A new study');
  (screen.getByLabelText('Full name') as HTMLInputElement).value = 'Browser Example';
  (screen.getByLabelText('Work email') as HTMLInputElement).value = 'filled@example.org';
  prepare();
  const body = new URL(link()!.getAttribute('href')!).searchParams.get('body');
  expect(body).toContain('Browser Example');
  expect(body).toContain('filled@example.org');
  expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('Browser Example');
  change('Project goals', 'Updated scope');
  expect(link()).toBeNull();
  prepare();
  const update = new URL(link()!.getAttribute('href')!).searchParams.get('body');
  expect(update).toContain('filled@example.org');
  expect(update).toContain('Updated scope');
});

it('blocks a stale email link if autofill replaces a field after preparation', () => {
  renderStaticForm();
  change('Full name', 'First name');
  change('Work email', 'first@example.com');
  change('Project goals', 'Planning');
  prepare();
  (screen.getByLabelText('Work email') as HTMLInputElement).value = 'updated@example.org';
  expect(fireEvent.click(link()!)).toBe(false);
  expect(link()).toBeNull();
  expect(screen.getByRole('alert').textContent).toContain('changed');
  prepare();
  expect(link()?.getAttribute('href')).toContain('updated%40example.org');
});

it.each(['copy', 'cut'] as const)('revalidates long drafts at %s time after focus', action => {
  renderStaticForm();
  change('Full name', 'Example');
  change('Work email', 'original@example.org');
  change('Project goals', 'a'.repeat(2300));
  prepare();
  const preview = screen.getByRole('textbox', { name: /too long/ });
  fireEvent.focus(preview);
  expect(fireEvent[action](preview)).toBe(true);
  (screen.getByLabelText('Work email') as HTMLInputElement).value = 'new@example.org';
  expect(fireEvent[action](preview)).toBe(false);
  expect(screen.queryByRole('textbox', { name: /too long/ })).toBeNull();
  expect(screen.getByRole('alert').textContent).toContain('changed');
});
