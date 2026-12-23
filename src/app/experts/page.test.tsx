import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';

import ExpertsPage from './page';

afterEach(cleanup);

function articleNames() {
  return screen.getAllByRole('article').map(article => article.querySelector('p')?.textContent ?? '');
}

it('filters Analyst without including Senior Analyst titles', () => {
  render(<ExpertsPage />);

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'analyst' } });

  expect(screen.getByText('Wesley Gibson')).toBeTruthy();
  expect(screen.queryByText('Rohit Bhide')).toBeNull();
});

it('filters Manager without including Assistant Manager titles', () => {
  render(<ExpertsPage />);

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'manager' } });

  expect(screen.getByText('Alex Wimmer')).toBeTruthy();
  expect(screen.queryByText('Aditi Pathak')).toBeNull();
});

it('sorts Assistant Managers after Managers when ranking by position', () => {
  render(<ExpertsPage />);

  fireEvent.click(screen.getByRole('button', { name: 'Sort by position' }));

  const names = articleNames();
  expect(names.indexOf('Alex Wimmer')).toBeGreaterThan(-1);
  expect(names.indexOf('Aditi Pathak')).toBeGreaterThan(-1);
  expect(names.indexOf('Alex Wimmer')).toBeLessThan(names.indexOf('Aditi Pathak'));
});

it('ranks unmatched titles after known hierarchy positions', () => {
  render(<ExpertsPage />);

  fireEvent.click(screen.getByRole('button', { name: 'Sort by position' }));

  const names = articleNames();
  expect(names.indexOf('Barbara Clemenhagen')).toBeGreaterThan(-1);
  expect(names.indexOf('Charlie Howland')).toBeGreaterThan(-1);
  expect(names.indexOf('Barbara Clemenhagen')).toBeLessThan(names.indexOf('Charlie Howland'));
});
