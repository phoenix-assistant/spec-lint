import type { Rule, Finding, SpecLine } from '../types.js';

export const measurableCriteriaRule: Rule = {
  name: 'measurable-criteria',
  category: 'testability',
  description: 'Checks if requirements have measurable/testable assertions',
  check(lines) {
    const findings: Finding[] = [];
    const reqPattern = /\b(must|shall|should|will)\b/i;
    const measurable = /\b(\d+\s*(ms|seconds?|minutes?|%|MB|GB|KB|bytes?|requests?|users?|items?|rows?|records?)|\bstatus\s+\d{3}\b|returns?\s|responds?\s|throws?\s|rejects?\s|resolves?\s)/i;
    let totalReqs = 0;
    let measurableReqs = 0;

    for (const line of lines) {
      if (reqPattern.test(line.text)) {
        totalReqs++;
        if (measurable.test(line.text)) measurableReqs++;
      }
    }

    if (totalReqs > 0) {
      const ratio = measurableReqs / totalReqs;
      if (ratio < 0.5) {
        findings.push({
          rule: 'measurable-criteria',
          category: 'testability',
          severity: 'warning',
          message: `Only ${measurableReqs} of ${totalReqs} requirements have measurable assertions`,
          suggestion: 'Add specific numbers, status codes, or verifiable behaviors',
        });
      }
    }
    return findings;
  },
};

export const examplePresenceRule: Rule = {
  name: 'has-examples',
  category: 'testability',
  description: 'Checks for concrete examples or sample data',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasExamples = /\b(example|e\.g\.|for\s+instance|sample|demo)\b/i.test(fullText);
    const hasCodeBlocks = /```[\s\S]*?```/.test(fullText);
    if (!hasExamples && !hasCodeBlocks) {
      findings.push({
        rule: 'has-examples',
        category: 'testability',
        severity: 'warning',
        message: 'No examples or sample data found',
        suggestion: 'Add concrete examples showing expected input/output',
      });
    }
    return findings;
  },
};

export const expectedOutputRule: Rule = {
  name: 'expected-output',
  category: 'testability',
  description: 'Checks if expected outputs are defined',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasOutput = /\b(output|response|result|return|produce|emit|yield)\b/i.test(fullText);
    const hasFormat = /\b(json|xml|csv|html|text|string|number|boolean|array|object|status\s+code|header)\b/i.test(fullText);
    if (hasOutput && !hasFormat) {
      findings.push({
        rule: 'expected-output',
        category: 'testability',
        severity: 'warning',
        message: 'Outputs mentioned but format/structure not specified',
        suggestion: 'Define output format, structure, and example values',
      });
    }
    return findings;
  },
};

export const successFailureRule: Rule = {
  name: 'success-failure-defined',
  category: 'testability',
  description: 'Checks if success and failure states are defined',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasSuccess = /\b(success|succeed|pass|complete|done|finish|resolve)\b/i.test(fullText);
    const hasFailure = /\b(fail|error|reject|timeout|invalid|unauthorized|forbidden|not\s+found)\b/i.test(fullText);
    if (hasSuccess && !hasFailure) {
      findings.push({
        rule: 'success-failure-defined',
        category: 'testability',
        severity: 'warning',
        message: 'Success path defined but failure/error states not specified',
        suggestion: 'Define what happens on failure, invalid input, and error conditions',
      });
    }
    return findings;
  },
};

export const boundaryValuesRule: Rule = {
  name: 'boundary-values',
  category: 'testability',
  description: 'Checks if boundary/limit values are specified',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasLimits = /\b(max|min|limit|range|between|at\s+most|at\s+least|up\s+to|no\s+more\s+than)\b/i.test(fullText);
    const hasNumbers = /\b\d+\b/.test(fullText);
    if (!hasLimits && hasNumbers) {
      findings.push({
        rule: 'boundary-values',
        category: 'testability',
        severity: 'info',
        message: 'No boundary values or limits specified',
        suggestion: 'Define min/max values, size limits, and valid ranges',
      });
    }
    return findings;
  },
};

export const testabilityRules: Rule[] = [
  measurableCriteriaRule,
  examplePresenceRule,
  expectedOutputRule,
  successFailureRule,
  boundaryValuesRule,
];
