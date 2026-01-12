#!/usr/bin/env node

/**
 * Data Validation Script
 * Validates all provider JSON files against the schema
 * Run with: npm run validate
 */

import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const providersDir = join(__dirname, '..', 'data', 'providers');

const REQUIRED_FIELDS = {
  provider: ['id', 'name', 'company', 'website', 'description', 'color', 'models'],
  model: ['id', 'name', 'categories', 'releaseDate', 'openWeight', 'apiAvailable', 'changelog']
};

const VALID_CATEGORIES = [
  'chat', 'reasoning', 'coding', 'vision', 'long-context',
  'math', 'agents', 'embedding', 'speech', 'video'
];

function validateProvider(filePath) {
  const errors = [];
  const warnings = [];

  try {
    const content = readFileSync(filePath, 'utf-8');
    const provider = JSON.parse(content);
    const fileName = filePath.split('/').pop();

    // Check required provider fields
    for (const field of REQUIRED_FIELDS.provider) {
      if (!provider[field]) {
        errors.push(`[${fileName}] Missing required field: ${field}`);
      }
    }

    // Validate models
    if (provider.models && Array.isArray(provider.models)) {
      provider.models.forEach((model, index) => {
        // Check required model fields
        for (const field of REQUIRED_FIELDS.model) {
          if (model[field] === undefined) {
            errors.push(`[${fileName}] Model ${model.name || index}: Missing required field: ${field}`);
          }
        }

        // Validate categories
        if (model.categories) {
          for (const cat of model.categories) {
            if (!VALID_CATEGORIES.includes(cat)) {
              errors.push(`[${fileName}] Model ${model.name}: Invalid category: ${cat}`);
            }
          }
        }

        // Validate date format
        if (model.releaseDate) {
          const date = new Date(model.releaseDate);
          if (isNaN(date.getTime())) {
            errors.push(`[${fileName}] Model ${model.name}: Invalid date format: ${model.releaseDate}`);
          }
        }

        // Validate benchmarks (if present)
        if (model.benchmarks) {
          for (const [key, value] of Object.entries(model.benchmarks)) {
            if (typeof value !== 'number') {
              errors.push(`[${fileName}] Model ${model.name}: Benchmark ${key} must be a number`);
            } else if (value < 0 || value > 100) {
              warnings.push(`[${fileName}] Model ${model.name}: Benchmark ${key} value ${value} seems unusual (expected 0-100)`);
            }
          }
        }

        // Check for empty changelog
        if (model.changelog && model.changelog.length < 10) {
          warnings.push(`[${fileName}] Model ${model.name}: Changelog seems too short`);
        }

        // Check for missing benchmarks
        if (!model.benchmarks || Object.keys(model.benchmarks).length === 0) {
          warnings.push(`[${fileName}] Model ${model.name}: No benchmark data provided`);
        }
      });

      // Check for duplicate model IDs
      const ids = provider.models.map(m => m.id);
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      if (duplicates.length > 0) {
        errors.push(`[${fileName}] Duplicate model IDs: ${duplicates.join(', ')}`);
      }
    }

    // Validate color format
    if (provider.color && !/^#[0-9a-fA-F]{6}$/.test(provider.color)) {
      warnings.push(`[${fileName}] Color should be in hex format (#RRGGBB): ${provider.color}`);
    }

    // Validate URLs
    if (provider.website && !provider.website.startsWith('http')) {
      errors.push(`[${fileName}] Invalid website URL: ${provider.website}`);
    }

  } catch (e) {
    errors.push(`[${filePath}] Failed to parse JSON: ${e.message}`);
  }

  return { errors, warnings };
}

function main() {
  console.log('\\n🔍 Validating provider data files...\\n');

  const files = readdirSync(providersDir).filter(f => f.endsWith('.json'));
  let totalErrors = 0;
  let totalWarnings = 0;

  for (const file of files) {
    const filePath = join(providersDir, file);
    const { errors, warnings } = validateProvider(filePath);

    if (errors.length === 0 && warnings.length === 0) {
      console.log(`✅ ${file} - Valid`);
    } else {
      if (errors.length > 0) {
        console.log(`\\n❌ ${file} - ${errors.length} error(s):`);
        errors.forEach(e => console.log(`   ${e}`));
        totalErrors += errors.length;
      }
      if (warnings.length > 0) {
        console.log(`\\n⚠️  ${file} - ${warnings.length} warning(s):`);
        warnings.forEach(w => console.log(`   ${w}`));
        totalWarnings += warnings.length;
      }
    }
  }

  console.log('\\n' + '='.repeat(50));
  console.log(`📊 Validation complete: ${files.length} files checked`);
  console.log(`   Errors: ${totalErrors}`);
  console.log(`   Warnings: ${totalWarnings}`);
  console.log('='.repeat(50) + '\\n');

  if (totalErrors > 0) {
    process.exit(1);
  }
}

main();
