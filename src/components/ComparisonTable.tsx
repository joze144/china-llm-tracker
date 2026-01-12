import type { ModelWithProvider } from '../types';

interface ComparisonTableProps {
  models: ModelWithProvider[];
}

export default function ComparisonTable({ models }: ComparisonTableProps) {
  const allBenchmarks = new Set<string>();
  models.forEach(model => {
    if (model.benchmarks) {
      Object.keys(model.benchmarks).forEach(b => allBenchmarks.add(b));
    }
  });

  const benchmarkList = Array.from(allBenchmarks);

  const formatContext = (tokens?: number) => {
    if (!tokens) return '-';
    if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(0)}M`;
    if (tokens >= 1000) return `${(tokens / 1000).toFixed(0)}K`;
    return tokens.toString();
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Model
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Provider
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Parameters
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Context
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Open Source
            </th>
            {benchmarkList.map(benchmark => (
              <th key={benchmark} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {benchmark.replace('_', '-')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {models.map((model) => (
            <tr key={model.id} className="hover:bg-gray-50">
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="font-medium text-gray-900">{model.name}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <span
                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium text-white"
                  style={{ backgroundColor: model.providerColor }}
                >
                  {model.providerName}
                </span>
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                {model.parameterCount || '-'}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatContext(model.contextWindow)}
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                {model.openWeight ? (
                  <span className="text-green-600">Yes</span>
                ) : (
                  <span className="text-gray-400">No</span>
                )}
              </td>
              {benchmarkList.map(benchmark => {
                const value = model.benchmarks?.[benchmark as keyof typeof model.benchmarks];
                const maxValue = Math.max(
                  ...models.map(m => m.benchmarks?.[benchmark as keyof typeof m.benchmarks] || 0)
                );
                const isMax = value === maxValue && value !== undefined;

                return (
                  <td
                    key={benchmark}
                    className={`px-4 py-4 whitespace-nowrap text-sm ${isMax ? 'font-bold text-green-600' : 'text-gray-500'}`}
                  >
                    {value ? `${value}%` : '-'}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
