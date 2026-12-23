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
  expect(screen.queryByText('Alex Bykovsky')).toBeNull();
  expect(screen.queryByText('Michael Volpe')).toBeNull();
  expect(screen.queryByText('Ram Kishore Sankaralingam')).toBeNull();
  expect(screen.queryByText('Trung Minh Nguyen')).toBeNull();
});

it('filters Senior Analyst including abbreviated and non-contiguous titles', () => {
  render(<ExpertsPage />);

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'senior analyst' } });

  expect(screen.getByText('Rohit Bhide')).toBeTruthy();
  expect(screen.getByText('Alex Bykovsky')).toBeTruthy();
  expect(screen.getByText('Michael Volpe')).toBeTruthy();
  expect(screen.getByText('Ram Kishore Sankaralingam')).toBeTruthy();
  expect(screen.getByText('Trung Minh Nguyen')).toBeTruthy();
  expect(screen.queryByText('Wesley Gibson')).toBeNull();
});

it('filters Technology to untitled Technologies roles', () => {
  render(<ExpertsPage />);

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'technology' } });

  expect(screen.getByText('Vishal Morab')).toBeTruthy();
  expect(screen.queryByText('Ram Kishore Sankaralingam')).toBeNull();
  expect(screen.queryByText('Jim Sloan')).toBeNull();
  expect(screen.queryByText('Aditya Prasad Palavai')).toBeNull();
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
