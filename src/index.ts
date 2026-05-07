import type { AnalysisResult, Category, CategoryScore, Finding, Rule, Config } from './types.js';
import { parseMarkdown } from './parsers/markdown.js';
import { clarityRules, completenessRules, assumptionRules, testabilityRules, edgeCaseRules } from './rules/index.js';

const ALL_RULES: Rule[] = [
  ...clarityRules,
  ...completenessRules,
  ...assumptionRules,
  ...testabilityRules,
  ...edgeCaseRules,
];

const CATEGORIES: Category[] = ['clarity', 'completeness', 'assumptions', 'testability', 'edge-cases'];

function scoreCategory(findings: Finding[]): number {
  if (findings.length === 0) return 100;
  let penalty = 0;
  for (const f of findings) {
    switch (f.severity) {
      case 'error': penalty += 20; break;
      case 'warning': penalty += 10; break;
      case 'info': penalty += 3; break;
    }
  }
  return Math.max(0, Math.min(100, 100 - penalty));
}

function getReadinessLabel(score: number): string {
  if (score >= 80) return 'READY';
  if (score >= 60) return 'NEEDS WORK';
  if (score >= 40) return 'NOT READY';
  return 'POOR';
}

export function analyze(text: string, filename: string = 'spec.md', config?: Config): AnalysisResult {
  const spec = parseMarkdown(text, filename);

  const enabledRules = ALL_RULES.filter(rule => {
    if (!config?.rules) return true;
    const setting = config.rules[rule.name];
    return setting !== false;
  });

  const allFindings: Finding[] = [];
  for (const rule of enabledRules) {
    const findings = rule.check(spec.lines, spec.fullText);
    allFindings.push(...findings);
  }

  const categories: Record<Category, CategoryScore> = {} as any;
  for (const cat of CATEGORIES) {
    const catFindings = allFindings.filter(f => f.category === cat);
    categories[cat] = {
      score: scoreCategory(catFindings),
      findings: catFindings,
    };
  }

  const weights: Record<Category, number> = {
    'clarity': 0.25,
    'completeness': 0.30,
    'assumptions': 0.15,
    'testability': 0.15,
    'edge-cases': 0.15,
  };

  const score = Math.round(
    CATEGORIES.reduce((sum, cat) => sum + categories[cat].score * weights[cat], 0)
  );

  const threshold = config?.threshold ?? 70;

  return {
    file: filename,
    score,
    ready: score >= threshold,
    categories,
    summary: `${score}/100 (${getReadinessLabel(score)})`,
  };
}

export function getRules(): Rule[] {
  return [...ALL_RULES];
}

export type { AnalysisResult, Finding, Category, CategoryScore, Rule, Config } from './types.js';
