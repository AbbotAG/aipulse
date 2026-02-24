import Anthropic from '@anthropic-ai/sdk';
import { TutorialData } from '@/types/article';
import { buildTutorialPrompt, buildTutorialSystemPrompt } from './tutorialPrompt';

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

const MODEL = process.env.CLAUDE_MODEL ?? 'claude-haiku-4-5-20251001';

export async function generateTutorial(article: {
  title: string;
  summary: string;
  url: string;
  category: string;
}): Promise<TutorialData> {
  const anthropic = getClient();

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1200,
    system: buildTutorialSystemPrompt(),
    messages: [
      {
        role: 'user',
        content: buildTutorialPrompt(article),
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude API');
  }

  return {
    generatedAt: new Date().toISOString(),
    content: content.text,
    modelUsed: MODEL,
    tokenCount: message.usage.input_tokens + message.usage.output_tokens,
  };
}
