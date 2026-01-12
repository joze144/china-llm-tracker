#!/usr/bin/env node

/**
 * Semi-Automated Release Fetcher
 * Fetches latest model information from various sources
 * Run with: npm run fetch-updates
 *
 * This script helps you discover new releases by checking:
 * 1. HuggingFace for new model uploads
 * 2. GitHub releases (for open-source models)
 *
 * Results are saved to data/staging/ for manual review before merging.
 */

import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const stagingDir = join(__dirname, '..', 'data', 'staging');
const providersDir = join(__dirname, '..', 'data', 'providers');

// HuggingFace organizations to monitor
const HF_ORGS = {
  qwen: 'Qwen',
  deepseek: 'deepseek-ai',
  kimi: 'moonshotai',
  glm: 'THUDM',
  baichuan: 'baichuan-inc'
};

// Ensure staging directory exists
if (!existsSync(stagingDir)) {
  mkdirSync(stagingDir, { recursive: true });
}

async function fetchHuggingFaceModels(org) {
  const url = `https://huggingface.co/api/models?author=${org}&sort=lastModified&direction=-1&limit=20`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const models = await response.json();
    return models.map(m => ({
      id: m.modelId,
      name: m.modelId.split('/')[1],
      lastModified: m.lastModified,
      downloads: m.downloads,
      likes: m.likes,
      tags: m.tags || [],
      url: `https://huggingface.co/${m.modelId}`
    }));
  } catch (error) {
    console.error(`Failed to fetch from HuggingFace for ${org}: ${error.message}`);
    return [];
  }
}

function loadExistingModels(providerId) {
  const filePath = join(providersDir, `${providerId}.json`);
  try {
    const content = readFileSync(filePath, 'utf-8');
    const provider = JSON.parse(content);
    return new Set(provider.models.map(m => m.id));
  } catch {
    return new Set();
  }
}

function formatModelSuggestion(hfModel, providerId) {
  // Attempt to extract parameter count from name
  const paramMatch = hfModel.name.match(/(\\d+(?:\\.\\d+)?)[Bb]/i);
  const paramCount = paramMatch ? `${paramMatch[1]}B` : null;

  // Determine categories from tags
  const categories = [];
  if (hfModel.tags.includes('text-generation')) categories.push('chat');
  if (hfModel.name.toLowerCase().includes('coder')) categories.push('coding');
  if (hfModel.name.toLowerCase().includes('vl') || hfModel.name.toLowerCase().includes('vision')) categories.push('vision');
  if (hfModel.name.toLowerCase().includes('math')) categories.push('math');

  return {
    id: hfModel.name.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
    name: hfModel.name,
    categories: categories.length > 0 ? categories : ['chat'],
    releaseDate: hfModel.lastModified.split('T')[0],
    openWeight: true,
    apiAvailable: true,
    parameterCount: paramCount,
    huggingfaceUrl: hfModel.url,
    changelog: "TODO: Add changelog description",
    highlights: [],
    benchmarks: {},
    _metadata: {
      downloads: hfModel.downloads,
      likes: hfModel.likes,
      source: 'huggingface-auto'
    }
  };
}

async function main() {
  console.log('\\n🔄 Fetching latest model releases...\\n');

  const results = {};

  for (const [providerId, hfOrg] of Object.entries(HF_ORGS)) {
    console.log(`📥 Checking ${providerId} (${hfOrg})...`);

    const hfModels = await fetchHuggingFaceModels(hfOrg);
    const existingIds = loadExistingModels(providerId);

    // Filter for potentially new models (not in existing data)
    const newModels = hfModels.filter(m => {
      const normalizedName = m.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      // Check if any existing model ID contains this name or vice versa
      for (const existingId of existingIds) {
        const normalizedExisting = existingId.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normalizedName.includes(normalizedExisting) || normalizedExisting.includes(normalizedName)) {
          return false;
        }
      }
      return true;
    });

    if (newModels.length > 0) {
      results[providerId] = {
        newModels: newModels.slice(0, 5).map(m => formatModelSuggestion(m, providerId)),
        recentUpdates: hfModels.slice(0, 3).map(m => ({
          name: m.name,
          lastModified: m.lastModified,
          url: m.url
        }))
      };
      console.log(`   Found ${newModels.length} potentially new model(s)`);
    } else {
      results[providerId] = {
        newModels: [],
        recentUpdates: hfModels.slice(0, 3).map(m => ({
          name: m.name,
          lastModified: m.lastModified,
          url: m.url
        }))
      };
      console.log(`   No new models found`);
    }

    // Small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 500));
  }

  // Save results to staging
  const timestamp = new Date().toISOString().split('T')[0];
  const outputPath = join(stagingDir, `fetch-${timestamp}.json`);

  writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\\n✅ Results saved to: ${outputPath}`);

  // Print summary
  console.log('\\n' + '='.repeat(50));
  console.log('📋 SUMMARY');
  console.log('='.repeat(50));

  let totalNew = 0;
  for (const [providerId, data] of Object.entries(results)) {
    if (data.newModels.length > 0) {
      console.log(`\\n${providerId.toUpperCase()}: ${data.newModels.length} new model(s) found`);
      data.newModels.forEach(m => {
        console.log(`   • ${m.name}`);
      });
      totalNew += data.newModels.length;
    }
  }

  if (totalNew === 0) {
    console.log('\\nNo new models detected. Your data appears up to date!');
  } else {
    console.log(`\\n📝 Review the staging file and manually add entries to provider JSON files.`);
    console.log(`   Remember to:`);
    console.log(`   1. Fill in the changelog with meaningful descriptions`);
    console.log(`   2. Add benchmark scores from official sources`);
    console.log(`   3. Verify release dates from announcements`);
    console.log(`   4. Run 'npm run validate' after updating`);
  }

  console.log('\\n');
}

main().catch(console.error);
