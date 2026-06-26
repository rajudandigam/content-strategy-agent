import { z } from 'zod';

export const ContentIdeaSchema = z.object({
  topic: z.string(),
  headline: z.string(),
  searchVolume: z.number(),
  difficulty: z.number(),
  contentType: z.enum(['blog', 'video', 'podcast', 'infographic', 'case-study']),
  targetKeywords: z.array(z.string()),
  estimatedTraffic: z.number(),
  competitorGap: z.boolean(),
  reasoning: z.string(),
});

export type ContentIdea = z.infer<typeof ContentIdeaSchema>;

export const ContentCalendarSchema = z.object({
  month: z.string(),
  items: z.array(
    z.object({
      publishDate: z.date(),
      idea: ContentIdeaSchema,
      priority: z.enum(['high', 'medium', 'low']),
      assignedTo: z.string().optional(),
    })
  ),
  totalEstimatedTraffic: z.number(),
  diversityScore: z.number(),
});

export type ContentCalendar = z.infer<typeof ContentCalendarSchema>;

export interface GapIdea {
  topic: string;
  headline: string;
  rationale: string;
  searchPotential: 'high' | 'medium' | 'low';
}

export interface SEOData {
  volume: number;
  difficulty: number;
}

export interface ContentIdeaWithScore extends ContentIdea {
  opportunityScore: number;
}

export function calculateOpportunityScore(idea: ContentIdea): number {
  return (idea.searchVolume / (idea.difficulty + 1)) * (idea.competitorGap ? 2 : 1);
}

export function extractKeywords(topic: string): string[] {
  return topic
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .slice(0, 5);
}

export function estimateTraffic(volume: number, ctr = 0.3): number {
  return Math.floor(volume * ctr);
}

export function searchPotentialToVolume(searchPotential: 'high' | 'medium' | 'low'): number {
  switch (searchPotential) {
    case 'high':
      return 2000;
    case 'medium':
      return 800;
    case 'low':
      return 300;
  }
}
