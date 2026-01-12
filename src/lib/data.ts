import type { Provider, Model, ModelWithProvider } from '../types';

import qwenData from '../../data/providers/qwen.json';
import deepseekData from '../../data/providers/deepseek.json';
import kimiData from '../../data/providers/kimi.json';
import glmData from '../../data/providers/glm.json';
import baichuanData from '../../data/providers/baichuan.json';
import benchmarksData from '../../data/benchmarks.json';

export const providers: Provider[] = [
  qwenData as Provider,
  deepseekData as Provider,
  kimiData as Provider,
  glmData as Provider,
  baichuanData as Provider,
];

export const benchmarkDefinitions = benchmarksData.benchmarks;

export function getProvider(id: string): Provider | undefined {
  return providers.find(p => p.id === id);
}

export function getAllModels(): ModelWithProvider[] {
  return providers.flatMap(provider =>
    provider.models.map(model => ({
      ...model,
      providerId: provider.id,
      providerName: provider.name,
      providerColor: provider.color,
    }))
  );
}

export function getLatestModels(count: number = 10): ModelWithProvider[] {
  return getAllModels()
    .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime())
    .slice(0, count);
}

export function getModelsByCategory(category: string): ModelWithProvider[] {
  return getAllModels().filter(model =>
    model.categories.includes(category as any)
  );
}

export function getTopModelsByBenchmark(benchmark: string, count: number = 5): ModelWithProvider[] {
  return getAllModels()
    .filter(model => model.benchmarks?.[benchmark as keyof typeof model.benchmarks])
    .sort((a, b) => {
      const aScore = a.benchmarks?.[benchmark as keyof typeof a.benchmarks] || 0;
      const bScore = b.benchmarks?.[benchmark as keyof typeof b.benchmarks] || 0;
      return bScore - aScore;
    })
    .slice(0, count);
}

export function getTimelineData(): { date: string; models: ModelWithProvider[] }[] {
  const allModels = getAllModels();
  const grouped = new Map<string, ModelWithProvider[]>();

  allModels.forEach(model => {
    const date = model.releaseDate;
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push(model);
  });

  return Array.from(grouped.entries())
    .map(([date, models]) => ({ date, models }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getStats() {
  const allModels = getAllModels();
  return {
    totalModels: allModels.length,
    openSourceModels: allModels.filter(m => m.openWeight).length,
    totalProviders: providers.length,
    latestUpdate: allModels
      .map(m => m.releaseDate)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0],
  };
}
