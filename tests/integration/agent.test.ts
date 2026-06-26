import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ContentStrategyAgent } from '../../src/index';
import { CalendarGenerator } from '../../src/agents/calendar-generator';

describe('ContentStrategyAgent integration', () => {
  beforeEach(() => {
    process.env.MOCK_TOOLS = 'true';
    process.env.NODE_ENV = 'test';
  });

  it('generates prioritized content ideas with SEO data', async () => {
    const agent = new ContentStrategyAgent();

    const ideas = await agent.generateIdeas(
      'AI development tools',
      ['https://competitor1.com', 'https://competitor2.com'],
      5,
      'integration-test'
    );

    expect(ideas.length).toBe(5);
    expect(ideas[0].opportunityScore).toBeGreaterThanOrEqual(
      ideas[ideas.length - 1].opportunityScore
    );

    for (const idea of ideas) {
      expect(idea.headline).toBeTruthy();
      expect(idea.searchVolume).toBeGreaterThan(0);
      expect(idea.difficulty).toBeGreaterThanOrEqual(20);
      expect(idea.competitorGap).toBe(true);
      expect(idea.targetKeywords.length).toBeGreaterThan(0);
    }
  });

  it('writes agent-inspect trace files', async () => {
    const strategyId = 'trace-integration-test';
    const traceDir = path.join(
      process.cwd(),
      '.agent-inspect',
      'content-strategy'
    );

    const before = new Set(await fs.readdir(traceDir).catch(() => []));

    const agent = new ContentStrategyAgent();
    await agent.generateIdeas(
      'AI development tools',
      ['https://competitor1.com'],
      3,
      strategyId
    );

    const after = await fs.readdir(traceDir);
    const newFiles = after.filter((f) => f.endsWith('.jsonl') && !before.has(f));
    expect(newFiles.length).toBeGreaterThan(0);

    const content = await fs.readFile(path.join(traceDir, newFiles[0]), 'utf-8');
    expect(content).toContain(`content-strategy-${strategyId}`);
  });

  it('generates a content calendar', async () => {
    const agent = new ContentStrategyAgent();

    const calendar = await agent.generateCalendar(
      'AI development tools',
      ['https://competitor1.com'],
      5,
      'calendar-test',
      'March'
    );

    expect(calendar.month).toBe('March');
    expect(calendar.items.length).toBe(5);
    expect(calendar.totalEstimatedTraffic).toBeGreaterThan(0);
    expect(calendar.diversityScore).toBeGreaterThan(0);

    for (const item of calendar.items) {
      expect(['high', 'medium', 'low']).toContain(item.priority);
      expect(item.publishDate).toBeInstanceOf(Date);
    }
  });
});

describe('CalendarGenerator', () => {
  it('prioritizes ideas by opportunity score', () => {
    const generator = new CalendarGenerator();
    const ideas = [
      {
        topic: 'low',
        headline: 'Low',
        searchVolume: 300,
        difficulty: 50,
        contentType: 'blog' as const,
        targetKeywords: [],
        estimatedTraffic: 90,
        competitorGap: false,
        reasoning: 'low',
      },
      {
        topic: 'high',
        headline: 'High',
        searchVolume: 2000,
        difficulty: 20,
        contentType: 'blog' as const,
        targetKeywords: [],
        estimatedTraffic: 600,
        competitorGap: true,
        reasoning: 'high',
      },
    ];

    const prioritized = generator.prioritizeIdeas(ideas, 2);
    expect(prioritized[0].headline).toBe('High');
    expect(prioritized[0].opportunityScore).toBeGreaterThan(
      prioritized[1].opportunityScore
    );
  });
});
