export interface LLMClient {
  analyze(params: {
    systemPrompt: string;
    userPrompt: string;
    purpose: string;
  }): Promise<string>;
}

const GAP_ANALYSIS_RESPONSE = JSON.stringify([
  {
    topic: 'Advanced AI debugging workflows',
    headline: 'How to Debug AI Agents in Production: A Complete Guide',
    rationale: 'Competitors cover basics but lack production debugging depth',
    searchPotential: 'high',
  },
  {
    topic: 'LLM cost optimization strategies',
    headline: 'Cut Your LLM API Costs by 60% Without Sacrificing Quality',
    rationale: 'No competitor provides actionable cost optimization frameworks',
    searchPotential: 'high',
  },
  {
    topic: 'Multi-agent orchestration patterns',
    headline: 'Building Reliable Multi-Agent Systems: Patterns That Scale',
    rationale: 'Technical orchestration content is missing from competitor blogs',
    searchPotential: 'medium',
  },
  {
    topic: 'AI tool evaluation framework',
    headline: 'The Developer Framework for Evaluating AI Coding Tools',
    rationale: 'Buyers lack structured evaluation criteria beyond feature lists',
    searchPotential: 'medium',
  },
  {
    topic: 'Prompt engineering for developers',
    headline: 'Prompt Engineering for Software Engineers: Beyond the Basics',
    rationale: 'Existing content targets marketers, not developers',
    searchPotential: 'high',
  },
  {
    topic: 'Local LLM deployment guide',
    headline: 'Running LLMs Locally: A Practical Guide for Development Teams',
    rationale: 'Privacy-focused local deployment guides are underserved',
    searchPotential: 'medium',
  },
  {
    topic: 'AI-assisted code review',
    headline: 'AI Code Review: Setting Up Automated Quality Gates',
    rationale: 'Competitors mention AI review but lack implementation guides',
    searchPotential: 'low',
  },
  {
    topic: 'Vector database selection',
    headline: 'Choosing a Vector Database for RAG: Decision Framework',
    rationale: 'Comparison content exists but lacks decision frameworks',
    searchPotential: 'medium',
  },
  {
    topic: 'AI security best practices',
    headline: 'Securing AI Applications: Threat Model and Mitigations',
    rationale: 'Security content for AI apps is a clear gap in the niche',
    searchPotential: 'high',
  },
  {
    topic: 'Testing LLM applications',
    headline: 'How to Test LLM-Powered Features: Strategies and Tools',
    rationale: 'Testing methodology for LLM apps is rarely covered deeply',
    searchPotential: 'medium',
  },
]);

const SATURATED_NICHE_RESPONSE = JSON.stringify([
  {
    topic: 'Advanced JavaScript memory profiling',
    headline: 'Memory Leaks in Modern JavaScript: Detection and Prevention',
    rationale: 'Basics are oversaturated; advanced profiling is underserved',
    searchPotential: 'medium',
  },
  {
    topic: 'WebAssembly performance optimization',
    headline: 'WebAssembly Performance Tuning: Beyond Hello World',
    rationale: 'Competitors cover intro topics but not performance depth',
    searchPotential: 'low',
  },
  {
    topic: 'JavaScript concurrency patterns',
    headline: 'Modern Concurrency in JavaScript: Workers, Atomics, and SharedArrayBuffer',
    rationale: 'Advanced concurrency is a gap in tutorial-heavy niche',
    searchPotential: 'medium',
  },
]);

const TECHNICAL_NICHE_RESPONSE = JSON.stringify([
  {
    topic: 'Kubernetes CrashLoopBackOff debugging',
    headline: 'Fixing CrashLoopBackOff: Step-by-Step Production Debugging',
    rationale: 'Official docs lack production-focused troubleshooting guides',
    searchPotential: 'high',
  },
  {
    topic: 'Kubernetes OOMKilled resolution',
    headline: 'OOMKilled in Kubernetes: Root Cause Analysis and Prevention',
    rationale: 'Memory issue debugging is a common gap in competitor content',
    searchPotential: 'high',
  },
  {
    topic: 'Kubernetes network policy debugging',
    headline: 'Debugging Network Policies: Tools and Techniques',
    rationale: 'Network policy troubleshooting guides are rarely detailed',
    searchPotential: 'medium',
  },
  {
    topic: 'Kubernetes etcd performance issues',
    headline: 'Diagnosing etcd Performance Problems in Production Clusters',
    rationale: 'Advanced etcd troubleshooting is missing from mainstream blogs',
    searchPotential: 'low',
  },
  {
    topic: 'Kubernetes ingress troubleshooting',
    headline: 'Ingress Not Working? A Systematic Troubleshooting Guide',
    rationale: 'Ingress debugging content lacks structured error-code approach',
    searchPotential: 'high',
  },
]);

function padIdeas(ideas: unknown[], count: number): unknown[] {
  if (ideas.length === 0) return ideas;
  const result = [...ideas];
  while (result.length < count) {
    const source = ideas[result.length % ideas.length] as Record<string, unknown>;
    result.push({
      ...source,
      topic: `${source.topic} (${Math.floor(result.length / ideas.length) + 1})`,
    });
  }
  return result.slice(0, count);
}

function selectResponse(userPrompt: string, count: number): string {
  let base: string;
  if (userPrompt.includes('Kubernetes')) {
    base = TECHNICAL_NICHE_RESPONSE;
  } else if (userPrompt.includes('JavaScript')) {
    base = SATURATED_NICHE_RESPONSE;
  } else {
    base = GAP_ANALYSIS_RESPONSE;
  }

  const ideas = JSON.parse(base) as unknown[];
  return JSON.stringify(padIdeas(ideas, count));
}

export class FakeLLMClient implements LLMClient {
  async analyze(params: {
    systemPrompt: string;
    userPrompt: string;
    purpose: string;
  }): Promise<string> {
    const countMatch = params.systemPrompt.match(/Generate (\d+) content ideas/);
    const count = countMatch ? parseInt(countMatch[1], 10) : 10;
    return selectResponse(params.userPrompt, count);
  }
}

export class RealLLMClient implements LLMClient {
  constructor(private apiKey: string) {}

  async analyze(params: {
    systemPrompt: string;
    userPrompt: string;
    purpose: string;
  }): Promise<string> {
    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: this.apiKey });

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    });

    return response.choices[0]?.message?.content || '[]';
  }
}

export function createLLMClient(): LLMClient {
  if (process.env.MOCK_TOOLS === 'true' || !process.env.OPENAI_API_KEY) {
    return new FakeLLMClient();
  }
  return new RealLLMClient(process.env.OPENAI_API_KEY);
}
