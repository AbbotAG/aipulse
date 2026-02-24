export function buildTutorialSystemPrompt(): string {
  return `You are a senior AI/ML engineer who specializes in making cutting-edge research and product releases accessible to working developers. You write clear, practical tutorials with real code examples. You are concise and technically accurate. Never hallucinate specific benchmark numbers not mentioned in the provided article information.`;
}

export function buildTutorialPrompt(article: {
  title: string;
  summary: string;
  url: string;
  category: string;
}): string {
  return `Based on the following AI article, create a concise, actionable developer tutorial.

ARTICLE TITLE: ${article.title}
ARTICLE SUMMARY: ${article.summary}
ARTICLE CATEGORY: ${article.category}
ARTICLE URL: ${article.url}

Write a tutorial in Markdown with this exact structure:

## What This Is
(2-3 sentences: What is this technology/method and why it matters for developers)

## Key Concepts
(3-5 bullet points covering the core ideas a developer must understand)

## Practical Example
\`\`\`python
# Concrete code example showing how to use or implement the key idea
# Use Python, pseudocode, or CLI commands as appropriate
# If it's a model release, show how to load/call it
# If it's a research method, illustrate the algorithm
\`\`\`

## Getting Started
(3-5 numbered steps to try this today, including pip install or API calls)

## Further Reading
- [Original Article](${article.url})
- (1-2 additional relevant resources)

Rules:
- Be specific and technical, not vague
- Keep total length under 600 words
- Python preferred for code examples
- Do not invent benchmark numbers not stated in the summary`;
}
