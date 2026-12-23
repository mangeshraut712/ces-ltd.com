import { describe, expect, it } from 'vitest';

import { matchesPositionFilter, positionHierarchy, positionRank } from './expertProfiles';

describe('positionRank', () => {
  it('prefers the longest hierarchy label contained in the role', () => {
    expect(positionHierarchy[positionRank('Assistant Manager - Energy Trading')]).toBe('Assistant Manager');
    expect(positionHierarchy[positionRank('Senior Analyst, Energy Storage')]).toBe('Senior Analyst');
    expect(positionHierarchy[positionRank('Vice President, Technology Solutions')]).toBe('Vice President');
  });

  it('returns -1 when no hierarchy label matches', () => {
    expect(positionRank('Legal Counsel')).toBe(-1);
  });
});

describe('matchesPositionFilter', () => {
  it('does not treat a more specific title as the shorter parent label', () => {
    expect(matchesPositionFilter('Analyst', 'analyst')).toBe(true);
    expect(matchesPositionFilter('Senior Analyst', 'analyst')).toBe(false);
    expect(matchesPositionFilter('Assistant Manager – IESA Academy', 'manager')).toBe(false);
    expect(matchesPositionFilter('Complex Billing Manager', 'manager')).toBe(true);
  });
});
