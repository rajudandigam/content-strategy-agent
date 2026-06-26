export interface CompetitorScraper {
  scrapeCompetitors(competitors: string[]): Promise<string[]>;
}

export class FakeCompetitorScraper implements CompetitorScraper {
  async scrapeCompetitors(competitors: string[]): Promise<string[]> {
    return competitors.flatMap(() => [
      'Best practices for X',
      'Getting started with Y',
      'Top 10 Z tips',
    ]);
  }
}

export class RealCompetitorScraper implements CompetitorScraper {
  async scrapeCompetitors(competitors: string[]): Promise<string[]> {
    const topics: string[] = [];

    for (const url of competitors) {
      try {
        const axios = (await import('axios')).default;
        const response = await axios.get(url, { timeout: 10000 });
        const cheerio = (await import('cheerio')).load(response.data);

        cheerio('h1, h2, h3').each((_, el) => {
          const text = cheerio(el).text().trim();
          if (text.length > 10) {
            topics.push(text);
          }
        });
      } catch {
        topics.push(`Content from ${url}`);
      }
    }

    return topics.length > 0
      ? topics
      : competitors.flatMap(() => [
          'Best practices for X',
          'Getting started with Y',
          'Top 10 Z tips',
        ]);
  }
}

export function createCompetitorScraper(): CompetitorScraper {
  if (process.env.MOCK_TOOLS === 'true') {
    return new FakeCompetitorScraper();
  }
  return new RealCompetitorScraper();
}
