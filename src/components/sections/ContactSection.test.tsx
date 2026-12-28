import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TranslationProvider from '@/context/TranslationProvider';
import ContactSection from './ContactSection';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function startSubmission() {
  vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '');
  let settle!: (response: Response) => void;
  const pending = new Promise<Response>(resolve => { settle = resolve; });
  const request = vi.fn(() => pending);
  vi.stubGlobal('fetch', request);
  render(<TranslationProvider><ContactSection /></TranslationProvider>);
  const change = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  change('Full name', 'Test Visitor');
  change('Work email', 'visitor@example.test');
  change('Project goals', 'First draft');
  const send = screen.getByRole('button', { name: 'Send message' });
  fireEvent.click(send);
  expect(request).toHaveBeenCalledWith(expect.stringContaining('/api/contact'),
    expect.objectContaining({ body: expect.stringContaining('First draft') }));
  return { change, send, request, finish: (status: number, body: string | null = JSON.stringify({ success: status === 200 })) => act(async () => {
    settle(new Response(body, { status }));
    await pending;
  }) };
}

it('keeps edits made while the original contact request was pending', async () => {
  const { change, send, finish } = startSubmission();
  change('Project goals', 'New draft');
  await finish(200);
  expect(screen.getByDisplayValue('New draft')).toBeTruthy();
  expect(send.textContent).toBe('Send message');
  expect(screen.getByRole('status').textContent).toContain('not been sent');
});

it.each([200, 503])('clears old feedback on the next edit after HTTP %i', async status => {
  const { change, send, finish } = startSubmission();
  await finish(status);
  if (status === 200) {
    expect(send.textContent).toBe('Submitted');
    expect(screen.queryByDisplayValue('First draft')).toBeNull();
  } else {
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByDisplayValue('First draft')).toBeTruthy();
  }
  change('Project goals', 'Next request');
  expect(send.textContent).toBe('Send message');
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.queryByText(/Thanks!/)).toBeNull();
});

it('does not resubmit edits until the earlier request finishes', async () => {
  const { change, send, request, finish } = startSubmission();
  change('Full name', 'Revised name');
  fireEvent.submit(send.closest('form')!);
  expect(request).toHaveBeenCalledTimes(1);
  await finish(503);
  expect(screen.getByRole('alert').textContent).toContain('earlier message');
  expect(screen.getByDisplayValue('Revised name')).toBeTruthy();
  expect(send.hasAttribute('disabled')).toBe(false);
});

it.each([
  [200, '<!doctype html><title>Home</title>'],
  [200, '{"success":false}'],
  [204, null],
] as const)('preserves the draft without a confirmed receipt (%i, %s)', async (status, body) => {
  const { send, finish } = startSubmission();
  await finish(status, body);
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(screen.getByDisplayValue('First draft')).toBeTruthy();
  expect(send.textContent).toBe('Send message');
});

it.each([200, 503])('recognizes a fully reverted draft after HTTP %i', async status => {
  const { change, send, finish } = startSubmission();
  change('Project goals', 'Temporary');
  change('Project goals', 'First draft');
  await finish(status);
  if (status === 200) {
    expect(send.textContent).toBe('Submitted');
    expect(screen.queryByDisplayValue('First draft')).toBeNull();
  } else {
    expect(screen.getByRole('alert').textContent).toContain('Please try again');
    expect(screen.getByDisplayValue('First draft')).toBeTruthy();
  }
});

it('preserves other edits after a partial revert and submits the latest draft', async () => {
  const { change, send, request, finish } = startSubmission();
  change('Full name', 'New visitor');
  change('Project goals', 'Temporary');
  change('Project goals', 'First draft');
  await finish(200);
  expect(screen.getByRole('status').textContent).toContain('not been sent');
  change('Project goals', 'Final draft');
  expect(screen.queryByText(/not been sent/)).toBeNull();
  request.mockResolvedValueOnce(Response.json({ success: true }));
  fireEvent.click(send);
  await screen.findByText('Submitted');
  expect(request).toHaveBeenCalledTimes(2);
  expect(request).toHaveBeenLastCalledWith(expect.stringContaining('/api/contact'),
    expect.objectContaining({ body: expect.stringContaining('Final draft') }));
  expect(screen.queryByDisplayValue('New visitor')).toBeNull();
});
