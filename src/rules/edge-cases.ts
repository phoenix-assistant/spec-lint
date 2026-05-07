import type { Rule, Finding, SpecLine } from '../types.js';

const EDGE_CASE_PATTERNS: Array<{ pattern: RegExp; edgeCase: string }> = [
  { pattern: /\blist|array|collection|items?\b/i, edgeCase: 'empty list/array' },
  { pattern: /\bstring|text|name|title|input\b/i, edgeCase: 'empty string' },
  { pattern: /\bnumber|count|amount|quantity|price|total\b/i, edgeCase: 'zero value' },
  { pattern: /\bfile|upload|attachment|image\b/i, edgeCase: 'large file / empty file / invalid format' },
  { pattern: /\buser|account|profile\b/i, edgeCase: 'deleted/suspended user' },
  { pattern: /\bdate|time|timestamp|schedule\b/i, edgeCase: 'timezone edge cases / past dates / far future' },
];

export const nullEmptyRule: Rule = {
  name: 'null-empty-handling',
  category: 'edge-cases',
  description: 'Checks if null/empty/undefined handling is specified',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasNullHandling = /\b(null|undefined|nil|none|empty|blank|missing|absent|optional|nullable)\b/i.test(fullText);
    if (!hasNullHandling) {
      findings.push({
        rule: 'null-empty-handling',
        category: 'edge-cases',
        severity: 'warning',
        message: 'No null/empty/undefined handling specified',
        suggestion: 'Define behavior for null, empty, and missing values',
      });
    }
    return findings;
  },
};

export const concurrencyRule: Rule = {
  name: 'concurrency-handling',
  category: 'edge-cases',
  description: 'Checks if concurrent access is addressed',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasConcurrencyContext = /\b(shared|concurrent|parallel|simultaneous|multi-?user|multi-?thread|race|lock|mutex|transaction)\b/i.test(fullText);
    const hasWriteOps = /\b(update|write|delete|create|insert|modify|save|store|put|post|patch)\b/i.test(fullText);
    if (hasWriteOps && !hasConcurrencyContext) {
      findings.push({
        rule: 'concurrency-handling',
        category: 'edge-cases',
        severity: 'info',
        message: 'Write operations specified but no concurrency handling defined',
        suggestion: 'Address concurrent access: locking, transactions, or idempotency',
      });
    }
    return findings;
  },
};

export const timeoutRule: Rule = {
  name: 'timeout-handling',
  category: 'edge-cases',
  description: 'Checks if timeout/retry behavior is specified',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasNetworkOps = /\b(api|request|fetch|call|webhook|external|third-?party|downstream|upstream)\b/i.test(fullText);
    const hasTimeoutSpec = /\b(timeout|retry|backoff|circuit\s*breaker|fallback|deadline|ttl)\b/i.test(fullText);
    if (hasNetworkOps && !hasTimeoutSpec) {
      findings.push({
        rule: 'timeout-handling',
        category: 'edge-cases',
        severity: 'warning',
        message: 'External calls specified but no timeout/retry behavior defined',
        suggestion: 'Define timeout duration, retry policy, and fallback behavior',
      });
    }
    return findings;
  },
};

export const largeInputRule: Rule = {
  name: 'large-input-handling',
  category: 'edge-cases',
  description: 'Checks if large input/data volume is addressed',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasDataOps = /\b(list|query|search|fetch|load|import|export|batch|bulk|stream)\b/i.test(fullText);
    const hasPagination = /\b(pagina|limit|offset|cursor|page\s*size|batch\s*size|chunk|stream|lazy|virtual\s*scroll)\b/i.test(fullText);
    if (hasDataOps && !hasPagination) {
      findings.push({
        rule: 'large-input-handling',
        category: 'edge-cases',
        severity: 'info',
        message: 'Data operations specified but no pagination/batching strategy defined',
        suggestion: 'Define pagination, batch sizes, or streaming for large datasets',
      });
    }
    return findings;
  },
};

export const undiscoveredEdgeCasesRule: Rule = {
  name: 'undiscovered-edge-cases',
  category: 'edge-cases',
  description: 'Suggests potential edge cases based on domain patterns',
  check(lines, fullText) {
    const findings: Finding[] = [];
    for (const { pattern, edgeCase } of EDGE_CASE_PATTERNS) {
      if (pattern.test(fullText)) {
        const hasEdgeCoverage = new RegExp(edgeCase.split('/')[0].trim(), 'i').test(fullText);
        if (!hasEdgeCoverage) {
          findings.push({
            rule: 'undiscovered-edge-cases',
            category: 'edge-cases',
            severity: 'info',
            message: `Consider edge case: ${edgeCase}`,
            suggestion: `Define behavior for ${edgeCase}`,
          });
        }
      }
    }
    return findings;
  },
};

export const edgeCaseRules: Rule[] = [
  nullEmptyRule,
  concurrencyRule,
  timeoutRule,
  largeInputRule,
  undiscoveredEdgeCasesRule,
];
