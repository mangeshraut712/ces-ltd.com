import { describe, expect, it } from 'vitest';

import { matchesPositionFilter, positionHierarchy, positionRank } from './expertProfiles';

describe('positionRank', () => {
  it('prefers the longest hierarchy label contained in the role', () => {
    expect(positionHierarchy[positionRank('Assistant Manager - Energy Trading')]).toBe('Assistant Manager');
    expect(positionHierarchy[positionRank('Senior Analyst, Energy Storage')]).toBe('Senior Analyst');
    expect(positionHierarchy[positionRank('Vice President, Technology Solutions')]).toBe('Vice President');
  });

  it('keeps the job title when a domain label is longer or appears first', () => {
    expect(positionHierarchy[positionRank('Analyst - Emerging Technology')]).toBe('Analyst');
    expect(positionHierarchy[positionRank('Emerging Technology Analyst')]).toBe('Analyst');
    expect(positionHierarchy[positionRank('Sr. Analyst - Emerging Technology (NA)')]).toBe('Senior Analyst');
    expect(matchesPositionFilter('Analyst - Emerging Technology', 'technology')).toBe(false);
  });

  it('treats abbreviated and non-contiguous senior analyst titles as Senior Analyst', () => {
    expect(positionHierarchy[positionRank('Sr. Analyst - Emerging Technology (NA)')]).toBe('Senior Analyst');
    expect(positionHierarchy[positionRank('Senior Programmer Analyst')]).toBe('Senior Analyst');
    expect(positionHierarchy[positionRank('Senior Market & Operations Analyst • Future Grid')]).toBe('Senior Analyst');
    expect(positionHierarchy[positionRank('Sr. Data Operation Analyst')]).toBe('Senior Analyst');
  });

  it('returns -1 when no hierarchy label matches', () => {
    expect(positionRank('Legal Counsel')).toBe(-1);
  });

  it('uses Technology as a fallback for untitled Technologies roles', () => {
    expect(positionHierarchy[positionRank('Sales & Business Development, Emerging Technologies')]).toBe('Technology');
    expect(matchesPositionFilter('Sales & Business Development, Emerging Technologies', 'technology')).toBe(true);
    expect(positionHierarchy[positionRank('Sr. Analyst - Emerging Technology (NA)')]).toBe('Senior Analyst');
    expect(matchesPositionFilter('Sr. Analyst - Emerging Technology (NA)', 'technology')).toBe(false);
    expect(positionHierarchy[positionRank('Consultant - Emerging Technologies')]).toBe('Consultant');
  });
});

describe('matchesPositionFilter', () => {
  it('does not treat a more specific title as the shorter parent label', () => {
    expect(matchesPositionFilter('Analyst', 'analyst')).toBe(true);
    expect(matchesPositionFilter('Senior Analyst', 'analyst')).toBe(false);
    expect(matchesPositionFilter('Sr. Analyst - Emerging Technology (NA)', 'analyst')).toBe(false);
    expect(matchesPositionFilter('Senior Programmer Analyst', 'senior analyst')).toBe(true);
    expect(matchesPositionFilter('Assistant Manager – IESA Academy', 'manager')).toBe(false);
    expect(matchesPositionFilter('Complex Billing Manager', 'manager')).toBe(true);
  });
});
