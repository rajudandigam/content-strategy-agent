import { describe, it, expect } from 'vitest';
import {
  ContentIdeaSchema,
  ContentCalendarSchema,
  calculateOpportunityScore,
  extractKeywords,
  estimateTraffic,
  searchPotentialToVolume,
} from '../../src/types/content';

describe('ContentIdeaSchema', () => {
  it('validates a complete content idea', () => {
    const idea = {
      topic: 'AI debugging',
      headline: 'How to Debug AI Agents',
      searchVolume: 2000,
      difficulty: 35,
      contentType: 'blog' as const,
      targetKeywords: ['debugging', 'agents'],
      estimatedTraffic: 600,
      competitorGap: true,
      reasoning: 'Gap in competitor coverage',
    };

    expect(ContentIdeaSchema.parse(idea)).toEqual(idea);
  });

  it('rejects invalid content type', () => {
    expect(() =>
      ContentIdeaSchema.parse({ contentType: 'newsletter' })
    ).toThrow();
  });
});

describe('calculateOpportunityScore', () => {
  it('applies gap multiplier of 2 for competitor gaps', () => {
    const idea = {
      topic: 'test',
      headline: 'Test',
      searchVolume: 1000,
      difficulty: 49,
      contentType: 'blog' as const,
      targetKeywords: [],
      estimatedTraffic: 300,
      competitorGap: true,
      reasoning: 'gap',
    };

    const score = calculateOpportunityScore(idea);
    expect(score).toBeCloseTo((1000 / 50) * 2);
  });

  it('uses multiplier of 1 when no competitor gap', () => {
    const idea = {
      topic: 'test',
      headline: 'Test',
      searchVolume: 1000,
      difficulty: 49,
      contentType: 'blog' as const,
      targetKeywords: [],
      estimatedTraffic: 300,
      competitorGap: false,
      reasoning: 'covered',
    };

    expect(calculateOpportunityScore(idea)).toBeCloseTo(1000 / 50);
  });
});

describe('extractKeywords', () => {
  it('extracts words longer than 3 characters', () => {
    const keywords = extractKeywords('Advanced AI Debugging Workflows');
    expect(keywords).toEqual(['advanced', 'debugging', 'workflows']);
  });

  it('limits to 5 keywords', () => {
    const keywords = extractKeywords(
      'one two three four five six seven eight nine ten'
    );
    expect(keywords.length).toBeLessThanOrEqual(5);
  });
});

describe('estimateTraffic', () => {
  it('applies default 30% CTR', () => {
    expect(estimateTraffic(2000)).toBe(600);
  });
});

describe('searchPotentialToVolume', () => {
  it('maps search potential to volume tiers', () => {
    expect(searchPotentialToVolume('high')).toBe(2000);
    expect(searchPotentialToVolume('medium')).toBe(800);
    expect(searchPotentialToVolume('low')).toBe(300);
  });
});

describe('ContentCalendarSchema', () => {
  it('validates a content calendar', () => {
    const calendar = {
      month: 'January',
      items: [
        {
          publishDate: new Date('2026-01-01'),
          idea: {
            topic: 'AI debugging',
            headline: 'Debug AI Agents',
            searchVolume: 2000,
            difficulty: 35,
            contentType: 'blog' as const,
            targetKeywords: ['debugging'],
            estimatedTraffic: 600,
            competitorGap: true,
            reasoning: 'Gap',
          },
          priority: 'high' as const,
        },
      ],
      totalEstimatedTraffic: 600,
      diversityScore: 0.8,
    };

    expect(ContentCalendarSchema.parse(calendar)).toBeDefined();
  });
});
