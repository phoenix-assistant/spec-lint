#!/usr/bin/env node

import { readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { analyze, getRules } from './index.js';
import type { AnalysisResult, Category } from './types.js';

const CAT_ICONS: Record<string, string> = {
  'clarity': '🔍',
  'completeness': '📋',
  'assumptions': '🤔',
  'testability': '🧪',
  'edge-cases': '⚡',
};

function scoreIcon(score: number): string {
  if (score >= 80) return '✅';
  if (score >= 60) return '⚠️';
  return '❌';
}

function formatResult(result: AnalysisResult): string {
  const lines: string[] = [];
  lines.push('');
  lines.push('📋 Spec Readiness Report');
  lines.push('━━━━━━━━━━━━━━━━━━━━━━━━');
  lines.push(`Score: ${result.summary}`);
  lines.push('');

  const categories: Category[] = ['clarity', 'completeness', 'assumptions', 'testability', 'edge-cases'];

  for (const cat of categories) {
    const cs = result.categories[cat];
    const icon = scoreIcon(cs.score);
    const catIcon = CAT_ICONS[cat] || '';
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    lines.push(`${icon} ${catIcon} ${label}: ${cs.score}/100`);

    for (const f of cs.findings) {
      const loc = f.line ? `Line ${f.line}: ` : '';
      lines.push(`  • ${loc}${f.message}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

function printUsage(): void {
  console.log(`
spec-lint — Specification Readiness Analyzer

Usage:
  spec-lint analyze <file>         Analyze a spec file
  spec-lint analyze <file> --json  Output as JSON
  spec-lint rules                  List all rules
  spec-lint --help                 Show this help

Examples:
  spec-lint analyze spec.md
  spec-lint analyze prd.md --json
  spec-lint rules
`);
}

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  printUsage();
  process.exit(0);
}

const command = args[0];

if (command === 'rules') {
  const rules = getRules();
  console.log('\n📏 Available Rules\n');
  const categories = [...new Set(rules.map(r => r.category))];
  for (const cat of categories) {
    console.log(`\n${CAT_ICONS[cat] || ''} ${cat}`);
    for (const rule of rules.filter(r => r.category === cat)) {
      console.log(`  • ${rule.name} — ${rule.description}`);
    }
  }
  console.log('');
  process.exit(0);
}

if (command === 'analyze') {
  const file = args[1];
  if (!file) {
    console.error('Error: No file specified. Usage: spec-lint analyze <file>');
    process.exit(1);
  }

  const filePath = resolve(file);
  if (!existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
  }

  const text = readFileSync(filePath, 'utf-8');
  const result = analyze(text, basename(filePath));

  if (args.includes('--json')) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatResult(result));
  }

  process.exit(result.ready ? 0 : 1);
} else {
  console.error(`Unknown command: ${command}. Run spec-lint --help for usage.`);
  process.exit(1);
}
