import { step } from 'agent-inspect';
import { SEOProvider } from '../adapters/seo-provider';
import {
  ContentIdea,
  GapIdea,
  extractKeywords,
  estimateTraffic,
} from '../types/content';

export class SEOOptimizer {
  constructor(private seoProvider: SEOProvider) {}

  async enrichWithSEO(gaps: GapIdea[]): Promise<ContentIdea[]> {
    return await step('add-seo-metrics', async () => {
      const enriched: ContentIdea[] = [];

      for (const gap of gaps) {
        const seoData = await step.tool(
          `seo-check-${gap.topic.substring(0, 15)}`,
          async () => {
            const data = await this.seoProvider.getMetrics(
              gap.topic,
              gap.searchPotential
            );

            console.log(
              `[STRATEGY] "${gap.topic}": ${data.volume}/mo volume, ${data.difficulty} difficulty`
            );

            return data;
          }
        );

        enriched.push({
          topic: gap.topic,
          headline: gap.headline,
          searchVolume: seoData.volume,
          difficulty: seoData.difficulty,
          contentType: 'blog',
          targetKeywords: extractKeywords(gap.topic),
          estimatedTraffic: estimateTraffic(seoData.volume),
          competitorGap: true,
          reasoning: gap.rationale,
        });
      }

      return enriched;
    });
  }
}
