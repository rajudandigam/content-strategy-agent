import { describe, it, expect, beforeEach } from 'vitest';
import { ContentStrategyAgent } from '../../src/index';

describe('E2E: Content Strategy scenarios', () => {
  beforeEach(() => {
    process.env.MOCK_TOOLS = 'true';
    process.env.NODE_ENV = 'test';
  });

  it('handles oversaturated niche with advanced angles', async () => {
    const agent = new ContentStrategyAgent();

    const ideas = await agent.generateIdeas(
      'JavaScript tutorials',
      ['freecodecamp.com', 'w3schools.com', 'mdn.com'],
      10,
      'saturated-test'
    );

    expect(ideas.length).toBe(10);

    const headlines = ideas.map((i) => i.headline.toLowerCase());
    const hasAdvancedAngle = headlines.some(
      (h) =>
        h.includes('memory') ||
        h.includes('concurrency') ||
        h.includes('webassembly') ||
        h.includes('advanced') ||
        h.includes('profiling')
    );
    expect(hasAdvancedAngle).toBe(true);

    const hasBasics = headlines.some(
      (h) => h.includes('javascript basics') || h.includes('getting started with javascript')
    );
    expect(hasBasics).toBe(false);
  });

  it('finds technical gaps in Kubernetes niche', async () => {
    const agent = new ContentStrategyAgent();

    const ideas = await agent.generateIdeas(
      'Kubernetes troubleshooting',
      ['kubernetes.io/blog', 'learnk8s.io'],
      10,
      'technical-test'
    );

    expect(ideas.length).toBe(10);

    const topics = ideas.map((i) => i.topic.toLowerCase());
    const hasTechnicalContent = topics.some(
      (t) =>
        t.includes('crashloop') ||
        t.includes('oomkilled') ||
        t.includes('network') ||
        t.includes('ingress') ||
        t.includes('etcd') ||
        t.includes('debug')
    );
    expect(hasTechnicalContent).toBe(true);

    for (const idea of ideas) {
      expect(idea.competitorGap).toBe(true);
      expect(idea.reasoning.length).toBeGreaterThan(10);
    }
  });

  it('validates all guide acceptance criteria', async () => {
    const agent = new ContentStrategyAgent();

    const ideas = await agent.generateIdeas(
      'AI development tools',
      [
        'https://competitor1.com/blog',
        'https://competitor2.com/blog',
        'https://competitor3.com/blog',
      ],
      10,
      'acceptance-test'
    );

    expect(ideas.length).toBeGreaterThan(0);

    for (const idea of ideas) {
      expect(idea.headline.length).toBeGreaterThan(5);
      expect(idea.searchVolume).toBeGreaterThan(0);
      expect(idea.difficulty).toBeGreaterThan(0);
      expect(idea.competitorGap).toBe(true);
      expect(idea.estimatedTraffic).toBeGreaterThan(0);
      expect(idea.reasoning).toBeTruthy();
    }

    expect(ideas[0].opportunityScore).toBeGreaterThanOrEqual(
      ideas[ideas.length - 1].opportunityScore
    );
  });
});
