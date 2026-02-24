import { ArticleCategory, ClassificationResult } from '@/types/article';
import { classifyBrand, classifySector } from './brandClassifier';

const TECHNICAL_SIGNALS = [
  'model weights', 'fine-tuning', 'fine tuning', 'lora', 'rlhf', 'transformer',
  'benchmark', 'architecture', 'inference', 'training', 'dataset',
  'parameter', 'tokenizer', 'embedding', 'attention mechanism',
  'diffusion model', 'pretraining', 'peft', 'quantization', 'rag',
  'retrieval augmented', 'vector database', 'perplexity',
  'gradient', 'pytorch', 'jax', 'tensorflow', 'huggingface',
  'open source model', 'open-source model', 'weights', 'checkpoint',
  'context window', 'multimodal', 'vision model', 'language model',
  'neural network', 'deep learning', 'reinforcement learning',
];

const RESEARCH_SIGNALS = [
  'arxiv', 'paper', 'research', 'study', 'propose', 'novel approach',
  'we present', 'we introduce', 'evaluation', 'ablation', 'sota',
  'state-of-the-art', 'outperforms', 'baseline', 'results show',
  'experiments', 'method', 'framework', 'algorithm',
];

const PRODUCT_SIGNALS = [
  'launch', 'announce', 'release', 'available now', 'pricing', 'api access',
  'enterprise', 'subscription', 'waitlist', 'partnership', 'acqui',
  'raises', 'funding', 'valuation', 'ipo', 'billion',
];

function scoreSignals(text: string, signals: string[]): number {
  const lower = text.toLowerCase();
  return signals.filter((s) => lower.includes(s.toLowerCase())).length;
}

export function classifyArticle(
  title: string,
  summary: string,
  defaultCategory: ArticleCategory,
  originalTitle?: string,
  originalSummary?: string,
): ClassificationResult {
  const fullText = `${title} ${summary}`;
  // Also score original (pre-translation) text so English signals still work
  const originalText = originalTitle || originalSummary
    ? `${originalTitle ?? ''} ${originalSummary ?? ''}`
    : undefined;
  const combined = originalText ? `${fullText} ${originalText}` : fullText;

  const techScore = scoreSignals(combined, TECHNICAL_SIGNALS);
  const researchScore = scoreSignals(combined, RESEARCH_SIGNALS);
  const productScore = scoreSignals(combined, PRODUCT_SIGNALS);

  let category: ArticleCategory = defaultCategory;
  let isTechnical = false;
  let confidence: 'high' | 'medium' | 'low' = 'low';

  if (researchScore >= 2 || defaultCategory === 'research-paper') {
    category = 'research-paper';
    isTechnical = true;
    confidence = researchScore >= 3 ? 'high' : 'medium';
  }

  if (techScore >= 2) {
    category = 'technical-update';
    isTechnical = true;
    confidence = techScore >= 4 ? 'high' : 'medium';
  }

  if (productScore >= 2 && techScore < 2 && researchScore < 2) {
    category = 'product-release';
    isTechnical = false;
    confidence = 'medium';
  }

  if (techScore < 2 && researchScore < 2 && productScore < 2) {
    category = defaultCategory;
    isTechnical = defaultCategory === 'research-paper' || defaultCategory === 'technical-update';
    confidence = 'low';
  }

  const brand = classifyBrand(fullText, originalText);
  const { sector, isSupplyChain } = classifySector(fullText, originalText);

  return {
    category,
    isTechnical,
    confidence,
    reason: `tech:${techScore} research:${researchScore} product:${productScore}`,
    brand,
    sector,
    isSupplyChain,
  };
}
