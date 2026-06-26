import { step } from 'agent-inspect';
import {
  ContentCalendar,
  ContentIdea,
  ContentIdeaWithScore,
  calculateOpportunityScore,
} from '../types/content';

const CONTENT_TYPE_WEIGHTS: Record<string, number> = {
  blog: 0.4,
  video: 0.2,
  podcast: 0.1,
  infographic: 0.15,
  'case-study': 0.15,
};

export class CalendarGenerator {
  prioritizeIdeas(ideas: ContentIdea[], count: number): ContentIdeaWithScore[] {
    return ideas
      .map((idea) => ({
        ...idea,
        opportunityScore: calculateOpportunityScore(idea),
      }))
      .sort((a, b) => b.opportunityScore - a.opportunityScore)
      .slice(0, count);
  }

  async generateCalendar(
    ideas: ContentIdeaWithScore[],
    month: string
  ): Promise<ContentCalendar> {
    return await step('generate-calendar', async () => {
      const now = new Date();
      const year = now.getFullYear();
      const monthIndex = new Date(`${month} 1, ${year}`).getMonth();

      const items = ideas.map((idea, index) => {
        const publishDate = new Date(year, monthIndex, index + 1);
        const priority =
          idea.opportunityScore > 50
            ? ('high' as const)
            : idea.opportunityScore > 20
              ? ('medium' as const)
              : ('low' as const);

        return { publishDate, idea, priority };
      });

      const totalEstimatedTraffic = ideas.reduce(
        (sum, idea) => sum + idea.estimatedTraffic,
        0
      );

      const diversityScore = this.calculateDiversityScore(ideas);

      console.log(
        `[STRATEGY] Calendar for ${month}: ${items.length} items, diversity ${diversityScore.toFixed(2)}`
      );

      return { month, items, totalEstimatedTraffic, diversityScore };
    });
  }

  private calculateDiversityScore(ideas: ContentIdea[]): number {
    if (ideas.length === 0) return 0;

    const typeCounts: Record<string, number> = {};
    for (const idea of ideas) {
      typeCounts[idea.contentType] = (typeCounts[idea.contentType] || 0) + 1;
    }

    let score = 0;
    for (const [type, weight] of Object.entries(CONTENT_TYPE_WEIGHTS)) {
      const actual = (typeCounts[type] || 0) / ideas.length;
      score += Math.min(actual / weight, 1) * weight;
    }

    return score;
  }
}
