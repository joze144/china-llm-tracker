import { z } from 'zod';

// Benchmark schema
export const BenchmarkSchema = z.object({
  mmlu: z.number().optional(),
  mmlu_pro: z.number().optional(),
  humaneval: z.number().optional(),
  humaneval_plus: z.number().optional(),
  mbpp: z.number().optional(),
  gsm8k: z.number().optional(),
  math: z.number().optional(),
  gpqa: z.number().optional(),
  arc_challenge: z.number().optional(),
  hellaswag: z.number().optional(),
  winogrande: z.number().optional(),
  truthfulqa: z.number().optional(),
  ceval: z.number().optional(),
  cmmlu: z.number().optional(),
});

export type Benchmarks = z.infer<typeof BenchmarkSchema>;

// Model category
export const CategorySchema = z.enum([
  'chat',
  'reasoning',
  'coding',
  'vision',
  'long-context',
  'math',
  'agents',
  'embedding',
  'speech',
  'video'
]);

export type Category = z.infer<typeof CategorySchema>;

// Individual model schema
export const ModelSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string().optional(),
  categories: z.array(CategorySchema),
  releaseDate: z.string(), // ISO date string
  contextWindow: z.number().optional(),
  maxOutput: z.number().optional(),
  openWeight: z.boolean(),
  license: z.string().optional(),
  huggingfaceUrl: z.string().url().optional(),
  apiAvailable: z.boolean(),
  changelog: z.string(),
  highlights: z.array(z.string()).optional(),
  benchmarks: BenchmarkSchema.optional(),
  parameterCount: z.string().optional(), // e.g., "72B", "7B"
});

export type Model = z.infer<typeof ModelSchema>;

// Provider schema
export const ProviderSchema = z.object({
  id: z.string(),
  name: z.string(),
  company: z.string(),
  website: z.string().url(),
  apiDocs: z.string().url().optional(),
  description: z.string(),
  logoUrl: z.string().optional(),
  color: z.string(), // hex color for branding
  models: z.array(ModelSchema),
});

export type Provider = z.infer<typeof ProviderSchema>;

// Benchmark definition for display
export const BenchmarkDefinitionSchema = z.object({
  id: z.string(),
  name: z.string(),
  fullName: z.string(),
  description: z.string(),
  category: z.enum(['general', 'coding', 'math', 'reasoning', 'chinese', 'knowledge']),
  higherIsBetter: z.boolean(),
  maxScore: z.number().optional(),
});

export type BenchmarkDefinition = z.infer<typeof BenchmarkDefinitionSchema>;

// Helper type for model with provider info
export interface ModelWithProvider extends Model {
  providerId: string;
  providerName: string;
  providerColor: string;
}

// Category display info
export const CATEGORY_INFO: Record<Category, { name: string; description: string; icon: string }> = {
  chat: { name: 'Chat', description: 'General conversation and reasoning', icon: '💬' },
  reasoning: { name: 'Reasoning', description: 'Complex logical reasoning', icon: '🧠' },
  coding: { name: 'Coding', description: 'Code generation and understanding', icon: '💻' },
  vision: { name: 'Vision', description: 'Image understanding and generation', icon: '👁️' },
  'long-context': { name: 'Long Context', description: 'Extended context window support', icon: '📄' },
  math: { name: 'Math', description: 'Mathematical problem solving', icon: '🔢' },
  agents: { name: 'Agents', description: 'Tool use and autonomous agents', icon: '🤖' },
  embedding: { name: 'Embedding', description: 'Text embeddings for search/RAG', icon: '🔍' },
  speech: { name: 'Speech', description: 'Audio understanding and generation', icon: '🎤' },
  video: { name: 'Video', description: 'Video understanding', icon: '🎬' },
};
