import { config } from 'dotenv';
config();

import { ContentStrategyAgent } from './index';

async function main() {
  console.log('📝 Content Strategy Agent\n');

  const agent = new ContentStrategyAgent();

  const ideas = await agent.generateIdeas(
    'AI development tools',
    [
      'https://competitor1.com/blog',
      'https://competitor2.com/blog',
      'https://competitor3.com/blog',
    ],
    10,
    'test-001'
  );

  console.log('\n--- Content Ideas ---');
  ideas.forEach((idea, i) => {
    console.log(`\n${i + 1}. ${idea.headline}`);
    console.log(`   Topic: ${idea.topic}`);
    console.log(`   Search Volume: ${idea.searchVolume}/month`);
    console.log(`   Difficulty: ${idea.difficulty}/100`);
    console.log(`   Est. Traffic: ${idea.estimatedTraffic}/month`);
    console.log(`   Gap: ${idea.competitorGap ? 'YES' : 'NO'}`);
    console.log(`   Reasoning: ${idea.reasoning}`);
  });

  console.log('\n--- View Trace ---');
  console.log('npx agent-inspect list --dir ./.agent-inspect/content-strategy');
}

if (require.main === module) {
  main().catch(console.error);
}
