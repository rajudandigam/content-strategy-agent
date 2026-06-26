import { step } from 'agent-inspect';
import { LLMClient } from '../adapters/llm-client';
import { GapIdea } from '../types/content';

export class GapAnalyzer {
  constructor(private llm: LLMClient) {}

  async analyzeGaps(
    niche: string,
    competitorTopics: string[],
    count: number
  ): Promise<GapIdea[]> {
    return await step('find-content-gaps', async () => {
      return await step.llm('analyze-gaps', async () => {
        const systemPrompt = `Find content gaps in the ${niche} niche. Look for:
1. Topics competitors haven't covered deeply
2. Technical/advanced content missing
3. Troubleshooting guides not available
4. Unique angles or perspectives

Generate ${count} content ideas that fill these gaps.

Respond with JSON array: [{"topic": "...", "headline": "...", "rationale": "why this is a gap", "searchPotential": "high|medium|low"}]`;

        const userPrompt = `Niche: ${niche}\n\nCompetitor coverage:\n${competitorTopics.slice(0, 20).join('\n')}\n\nGenerate ${count} gap-filling content ideas:`;

        const response = await this.llm.analyze({
          systemPrompt,
          userPrompt,
          purpose: 'analyze-gaps',
        });

        const result = JSON.parse(response) as GapIdea[];
        console.log(`[STRATEGY] Generated ${result.length} content gap ideas`);
        return result;
      });
    });
  }
}
