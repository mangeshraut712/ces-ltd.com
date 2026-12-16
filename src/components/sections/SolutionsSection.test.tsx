import { createElement } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import TranslationProvider from '@/context/TranslationProvider';
import SolutionsSection from './SolutionsSection';

afterEach(cleanup);

it('exports only the selected services and swaps comparison columns without duplicates', () => {
  render(createElement(TranslationProvider, null, createElement(SolutionsSection)));

  const compare = screen.getByRole('combobox', { name: 'Compare with' });
  const brief = () => decodeURIComponent(
    screen.getByRole('link', { name: 'Download brief' }).getAttribute('href') ?? '',
  );

  expect(brief()).toContain('Hosted market operations');
  expect(brief()).not.toContain('Load forecasting');
  fireEvent.change(compare, { target: { value: 'blue' } });
  expect(brief()).toContain('Load forecasting');
  expect(screen.getAllByRole('article')).toHaveLength(2);

  fireEvent.click(screen.getByRole('button', { name: /Retail Solutions/ }));
  expect(screen.getAllByRole('article')[0].textContent).toContain('Load forecasting');
  expect(screen.getAllByRole('article')[1].textContent).toContain('Hosted market operations');
  fireEvent.change(compare, { target: { value: '' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(brief()).not.toContain('Hosted market operations');
});
