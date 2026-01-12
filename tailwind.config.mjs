/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        // Provider brand colors
        qwen: '#6366f1',
        deepseek: '#3b82f6',
        kimi: '#8b5cf6',
        glm: '#10b981',
        baichuan: '#f59e0b',
      },
    },
  },
  plugins: [],
};
