import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface ModelBenchmark {
  name: string;
  provider: string;
  color: string;
  benchmarks: Record<string, number | undefined>;
}

interface BenchmarkChartProps {
  models: ModelBenchmark[];
  type?: 'bar' | 'radar';
  benchmarks?: string[];
}

const BENCHMARK_LABELS: Record<string, string> = {
  mmlu: 'MMLU',
  mmlu_pro: 'MMLU-Pro',
  humaneval: 'HumanEval',
  mbpp: 'MBPP',
  gsm8k: 'GSM8K',
  math: 'MATH',
  gpqa: 'GPQA',
  ceval: 'C-Eval',
  cmmlu: 'CMMLU',
};

export default function BenchmarkChart({
  models,
  type = 'bar',
  benchmarks = ['mmlu', 'humaneval', 'gsm8k', 'math']
}: BenchmarkChartProps) {
  if (type === 'radar') {
    const radarData = benchmarks.map(benchmark => {
      const point: Record<string, string | number> = {
        benchmark: BENCHMARK_LABELS[benchmark] || benchmark,
      };
      models.forEach(model => {
        point[model.name] = model.benchmarks[benchmark] || 0;
      });
      return point;
    });

    return (
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="benchmark" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} />
          {models.map((model, index) => (
            <Radar
              key={model.name}
              name={model.name}
              dataKey={model.name}
              stroke={model.color}
              fill={model.color}
              fillOpacity={0.2}
            />
          ))}
          <Legend />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    );
  }

  const barData = benchmarks.map(benchmark => {
    const point: Record<string, string | number> = {
      benchmark: BENCHMARK_LABELS[benchmark] || benchmark,
    };
    models.forEach(model => {
      point[model.name] = model.benchmarks[benchmark] || 0;
    });
    return point;
  });

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={barData} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 100]} />
        <YAxis dataKey="benchmark" type="category" width={100} />
        <Tooltip />
        <Legend />
        {models.map((model) => (
          <Bar
            key={model.name}
            dataKey={model.name}
            fill={model.color}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
