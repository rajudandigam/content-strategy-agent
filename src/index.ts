import { inspectRun, step } from 'agent-inspect';
import { createCompetitorScraper } from './adapters/competitor-scraper';
import { createLLMClient } from './adapters/llm-client';
import { createSEOProvider } from './adapters/seo-provider';
import { GapAnalyzer } from './agents/gap-analyzer';
import { SEOOptimizer } from './agents/seo-optimizer';
import { CalendarGenerator } from './agents/calendar-generator';
import {
  ContentCalendar,
  ContentIdea,
  ContentIdeaWithScore,
} from './types/content';

export class ContentStrategyAgent {
  private gapAnalyzer: GapAnalyzer;
  private seoOptimizer: SEOOptimizer;
  private calendarGenerator: CalendarGenerator;
  private competitorScraper = createCompetitorScraper();

  constructor(llm = createLLMClient(), seoProvider = createSEOProvider()) {
    this.gapAnalyzer = new GapAnalyzer(llm);
    this.seoOptimizer = new SEOOptimizer(seoProvider);
    this.calendarGenerator = new CalendarGenerator();
  }

  async generateIdeas(
    niche: string,
    competitors: string[],
    count: number,
    strategyId: string
  ): Promise<ContentIdeaWithScore[]> {
    return await inspectRun(
      `content-strategy-${strategyId}`,
      async () => {
        const competitorTopics = await step('analyze-competitors', async () => {
          return await step.tool('scrape-competitor-content', async () => {
            const topics = await this.competitorScraper.scrapeCompetitors(competitors);
            console.log(`[STRATEGY] Found ${topics.length} competitor topics`);
            return topics;
          });
        });

        const gaps = await this.gapAnalyzer.analyzeGaps(
          niche,
          competitorTopics,
          count
        );

        const ideasWithSEO = await this.seoOptimizer.enrichWithSEO(gaps);

        const prioritized = await step('prioritize-ideas', async () => {
          return this.calendarGenerator.prioritizeIdeas(ideasWithSEO, count);
        });

        console.log(
          `\n[STRATEGY] Top ${prioritized.length} content ideas by opportunity:`
        );
        prioritized.forEach((idea, i) => {
          console.log(
            `  ${i + 1}. ${idea.headline} (${idea.searchVolume}/mo, difficulty ${idea.difficulty})`
          );
        });

        return prioritized;
      },
      { traceDir: './.agent-inspect/content-strategy', silent: process.env.NODE_ENV === 'test' }
    );
  }

  async generateCalendar(
    niche: string,
    competitors: string[],
    count: number,
    strategyId: string,
    month?: string
  ): Promise<ContentCalendar> {
    const ideas = await this.generateIdeas(niche, competitors, count, strategyId);
    const calendarMonth =
      month ?? new Date().toLocaleString('en-US', { month: 'long' });

    return await inspectRun(
      `content-calendar-${strategyId}`,
      async () => this.calendarGenerator.generateCalendar(ideas, calendarMonth),
      { traceDir: './.agent-inspect/content-strategy', silent: process.env.NODE_ENV === 'test' }
    );
  }
}

export type { ContentIdea, ContentCalendar, ContentIdeaWithScore } from './types/content';
