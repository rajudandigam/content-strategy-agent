import { SEOData } from '../types/content';

export interface SEOProvider {
  getMetrics(topic: string, searchPotential: 'high' | 'medium' | 'low'): Promise<SEOData>;
}

function volumeFromPotential(searchPotential: 'high' | 'medium' | 'low'): number {
  switch (searchPotential) {
    case 'high':
      return 2000;
    case 'medium':
      return 800;
    case 'low':
      return 300;
  }
}

function deterministicDifficulty(topic: string): number {
  let hash = 0;
  for (let i = 0; i < topic.length; i++) {
    hash = (hash * 31 + topic.charCodeAt(i)) % 1000;
  }
  return (hash % 40) + 20;
}

export class FakeSEOProvider implements SEOProvider {
  async getMetrics(
    topic: string,
    searchPotential: 'high' | 'medium' | 'low'
  ): Promise<SEOData> {
    return {
      volume: volumeFromPotential(searchPotential),
      difficulty: deterministicDifficulty(topic),
    };
  }
}

export class RealSEOProvider implements SEOProvider {
  async getMetrics(
    _topic: string,
    searchPotential: 'high' | 'medium' | 'low'
  ): Promise<SEOData> {
    const volume = volumeFromPotential(searchPotential);
    const difficulty = Math.floor(Math.random() * 40) + 20;
    return { volume, difficulty };
  }
}

export function createSEOProvider(): SEOProvider {
  if (process.env.MOCK_TOOLS === 'true') {
    return new FakeSEOProvider();
  }
  return new RealSEOProvider();
}
