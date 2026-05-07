import type { Rule, Finding, SpecLine } from '../types.js';

const IMPLICIT_REFS: Array<{ pattern: RegExp; what: string; ask: string }> = [
  { pattern: /\bthe\s+database\b/i, what: 'the database', ask: 'Which database? Connection details?' },
  { pattern: /\bthe\s+API\b/, what: 'the API', ask: 'Which endpoint? Auth method?' },
  { pattern: /\bthe\s+server\b/i, what: 'the server', ask: 'Which server? URL/host?' },
  { pattern: /\bthe\s+user\b/i, what: 'the user', ask: 'Which user type? Authenticated or anonymous?' },
  { pattern: /\bthe\s+service\b/i, what: 'the service', ask: 'Which service? Internal or external?' },
  { pattern: /\bthe\s+queue\b/i, what: 'the queue', ask: 'Which queue system? Topic/channel?' },
  { pattern: /\bthe\s+cache\b/i, what: 'the cache', ask: 'Which cache? Redis, in-memory, CDN?' },
  { pattern: /\bthe\s+config\b/i, what: 'the config', ask: 'Which config? File, env vars, remote?' },
];

export const implicitReferenceRule: Rule = {
  name: 'no-implicit-references',
  category: 'assumptions',
  description: 'Detects implicit references to undefined systems',
  check(lines) {
    const findings: Finding[] = [];
    for (const line of lines) {
      for (const { pattern, what, ask } of IMPLICIT_REFS) {
        if (pattern.test(line.text)) {
          findings.push({
            rule: 'no-implicit-references',
            category: 'assumptions',
            severity: 'warning',
            message: `"${what}" — ${ask}`,
            line: line.number,
          });
        }
      }
    }
    return findings;
  },
};

export const assumedKnowledgeRule: Rule = {
  name: 'no-assumed-knowledge',
  category: 'assumptions',
  description: 'Detects assumed domain knowledge',
  check(lines) {
    const findings: Finding[] = [];
    const pattern = /\b(obviously|clearly|of\s+course|as\s+you\s+know|everyone\s+knows|naturally|needless\s+to\s+say)\b/i;
    for (const line of lines) {
      if (pattern.test(line.text)) {
        findings.push({
          rule: 'no-assumed-knowledge',
          category: 'assumptions',
          severity: 'warning',
          message: 'Assumes reader knowledge — state the assumption explicitly',
          line: line.number,
        });
      }
    }
    return findings;
  },
};

export const undefinedAcronymRule: Rule = {
  name: 'no-undefined-acronyms',
  category: 'assumptions',
  description: 'Detects acronyms that may not be defined',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const acronyms = new Set<string>();
    const defined = new Set<string>();
    const commonAcronyms = new Set(['API', 'URL', 'HTTP', 'HTTPS', 'HTML', 'CSS', 'JSON', 'XML', 'SQL', 'REST', 'CLI', 'UI', 'UX', 'ID', 'OK', 'PR', 'CI', 'CD', 'OS', 'CPU', 'RAM', 'SSD', 'AWS', 'GCP', 'SDK', 'NPM', 'JWT', 'OAuth', 'CRUD', 'YAML', 'CSV', 'PDF', 'SSH', 'DNS', 'TCP', 'UDP', 'IP', 'TLS', 'SSL']);

    for (const line of lines) {
      const matches = line.text.match(/\b[A-Z]{2,}\b/g);
      if (matches) {
        for (const m of matches) {
          if (!commonAcronyms.has(m)) acronyms.add(m);
        }
      }
      // Check for definitions like "ABC (Something Something)"
      const defMatches = line.text.matchAll(/\b([A-Z]{2,})\s*\(([^)]+)\)/g);
      for (const dm of defMatches) defined.add(dm[1]);
      // Or "Something Something (ABC)"
      const defMatches2 = line.text.matchAll(/\([A-Z]{2,}\)/g);
      for (const dm of defMatches2) defined.add(dm[0].slice(1, -1));
    }

    for (const acr of acronyms) {
      if (!defined.has(acr)) {
        findings.push({
          rule: 'no-undefined-acronyms',
          category: 'assumptions',
          severity: 'info',
          message: `Acronym "${acr}" used but not defined`,
          suggestion: `Define "${acr}" on first use`,
        });
      }
    }
    return findings;
  },
};

export const implicitOrderRule: Rule = {
  name: 'no-implicit-ordering',
  category: 'assumptions',
  description: 'Detects assumed ordering without explicit specification',
  check(lines) {
    const findings: Finding[] = [];
    const pattern = /\b(then|after\s+that|next|before\s+this|first|finally|lastly)\b/i;
    let count = 0;
    for (const line of lines) {
      if (pattern.test(line.text)) count++;
    }
    if (count > 3) {
      const hasNumbered = lines.some(l => /^\s*\d+[\.\)]\s/.test(l.text));
      if (!hasNumbered) {
        findings.push({
          rule: 'no-implicit-ordering',
          category: 'assumptions',
          severity: 'info',
          message: 'Multiple sequential steps described in prose — use a numbered list for clarity',
        });
      }
    }
    return findings;
  },
};

export const platformAssumptionRule: Rule = {
  name: 'no-platform-assumptions',
  category: 'assumptions',
  description: 'Detects assumed platform/OS specifics',
  check(lines, fullText) {
    const findings: Finding[] = [];
    const hasPathRef = /[A-Z]:\\|\/usr\/|\/etc\/|~\/|%APPDATA%/i.test(fullText);
    const hasPlatformSpec = /\b(windows|linux|macos|darwin|platform|cross-platform|os-specific)\b/i.test(fullText);
    if (hasPathRef && !hasPlatformSpec) {
      findings.push({
        rule: 'no-platform-assumptions',
        category: 'assumptions',
        severity: 'info',
        message: 'OS-specific paths used but target platform not specified',
        suggestion: 'Specify target OS or use platform-agnostic paths',
      });
    }
    return findings;
  },
};

export const assumptionRules: Rule[] = [
  implicitReferenceRule,
  assumedKnowledgeRule,
  undefinedAcronymRule,
  implicitOrderRule,
  platformAssumptionRule,
];
