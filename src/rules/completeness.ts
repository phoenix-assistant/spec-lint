import type { Rule, Finding, SpecLine } from '../types.js';

const REQUIRED_SECTIONS = [
  { pattern: /acceptance\s+criteria|definition\s+of\s+done|done\s+when/i, name: 'acceptance criteria' },
  { pattern: /error\s+handling|error\s+cases|failure\s+modes/i, name: 'error handling specification' },
  { pattern: /input|request|parameters/i, name: 'input definition' },
  { pattern: /output|response|returns/i, name: 'output definition' },
  { pattern: /dependencies|requirements|prerequisites/i, name: 'dependency declarations' },
];

export const requiredSectionsRule: Rule = {
  name: 'required-sections',
  category: 'completeness',
  description: 'Checks for essential spec sections',
  check(lines, fullText) {
    const findings: Finding[] = [];
    for (const section of REQUIRED_SECTIONS) {
      if (!section.pattern.test(fullText)) {
        findings.push({
          rule: 'required-sections',
          category: 'completeness',
          severity: 'error',
          message: `Missing: ${section.name}`,
          suggestion: `Add a section covering ${section.name}`,
        });
      }
    }
    return findings;
  },
};

export const inputValidationRule: Rule = {
  name: 'input-validation',
  category: 'completeness',
  description: 'Checks if input validation rules are specified',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasInputs = /\binput|param|argument|request\s+body|payload\b/i.test(fullText);
    const hasValidation = /\bvalidat|constrain|required\s+field|must\s+be|format|schema|type\s*:/i.test(fullText);
    if (hasInputs && !hasValidation) {
      findings.push({
        rule: 'input-validation',
        category: 'completeness',
        severity: 'warning',
        message: 'Inputs mentioned but no validation rules specified',
        suggestion: 'Add input validation rules (types, ranges, formats)',
      });
    }
    return findings;
  },
};

export const environmentRule: Rule = {
  name: 'environment-spec',
  category: 'completeness',
  description: 'Checks for environment/runtime requirements',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasEnvRef = /\benvironment|deploy|runtime|server|container|docker|node\s+version/i.test(fullText);
    const hasEnvSpec = /\bnode\s*[><=]+\s*\d|python\s*[><=]+\s*\d|docker|dockerfile|\.env|environment\s+variables/i.test(fullText);
    if (!hasEnvRef && !hasEnvSpec) {
      findings.push({
        rule: 'environment-spec',
        category: 'completeness',
        severity: 'info',
        message: 'No environment/runtime requirements specified',
        suggestion: 'Specify target runtime, versions, and environment variables',
      });
    }
    return findings;
  },
};

export const authSpecRule: Rule = {
  name: 'auth-spec',
  category: 'completeness',
  description: 'Checks if auth is mentioned but not specified',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasAuthRef = /\bauth|login|permission|role|access\s+control|token|jwt|oauth|api\s+key\b/i.test(fullText);
    const hasAuthDetail = /\bbearer|jwt|oauth\s*2|api[_\s]key|session|cookie|rbac|acl|scope|claim\b/i.test(fullText);
    if (hasAuthRef && !hasAuthDetail) {
      findings.push({
        rule: 'auth-spec',
        category: 'completeness',
        severity: 'warning',
        message: 'Authentication/authorization mentioned but not detailed',
        suggestion: 'Specify auth method (JWT, OAuth2, API key), roles, and permissions',
      });
    }
    return findings;
  },
};

export const dataModelRule: Rule = {
  name: 'data-model',
  category: 'completeness',
  description: 'Checks if data entities are defined',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasDataRef = /\bdatabase|table|model|entity|schema|record|document|collection\b/i.test(fullText);
    const hasDataDef = /\bcolumn|field|property|type\s*:|interface\s|CREATE\s+TABLE|schema\s*{/i.test(fullText);
    if (hasDataRef && !hasDataDef) {
      findings.push({
        rule: 'data-model',
        category: 'completeness',
        severity: 'warning',
        message: 'Data storage referenced but no data model defined',
        suggestion: 'Define entity schemas, fields, types, and relationships',
      });
    }
    return findings;
  },
};

export const completenessRules: Rule[] = [
  requiredSectionsRule,
  inputValidationRule,
  environmentRule,
  authSpecRule,
  dataModelRule,
];
