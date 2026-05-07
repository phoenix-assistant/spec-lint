import type { Rule, Finding, SpecLine } from '../types.js';

const VAGUE_PATTERNS: Array<{ pattern: RegExp; suggestion: string }> = [
  { pattern: /\bshould\s+work\s+well\b/i, suggestion: 'Define specific success criteria' },
  { pattern: /\bhandle\s+edge\s+cases?\b/i, suggestion: 'List specific edge cases to handle' },
  { pattern: /\bshould\s+be\s+fast\b/i, suggestion: 'Define latency target in ms' },
  { pattern: /\bappropriate(ly)?\b/i, suggestion: 'Specify exact behavior expected' },
  { pattern: /\bas\s+needed\b/i, suggestion: 'Define when and what is needed' },
  { pattern: /\betc\.?\b/i, suggestion: 'List all items explicitly' },
  { pattern: /\band\s+so\s+on\b/i, suggestion: 'List all items explicitly' },
  { pattern: /\bshould\s+be\s+easy\b/i, suggestion: 'Define UX requirements or steps' },
  { pattern: /\bshould\s+be\s+secure\b/i, suggestion: 'Specify security requirements (auth, encryption, etc.)' },
  { pattern: /\bshould\s+be\s+scalable\b/i, suggestion: 'Define scale targets (users, RPS, data volume)' },
  { pattern: /\bshould\s+be\s+reliable\b/i, suggestion: 'Define uptime SLA or failure tolerance' },
  { pattern: /\bshould\s+be\s+robust\b/i, suggestion: 'Specify failure modes and recovery behavior' },
  { pattern: /\buser[\s-]?friendly\b/i, suggestion: 'Define specific UX requirements' },
  { pattern: /\bsimple\s+(to|and)\b/i, suggestion: 'Define what "simple" means in measurable terms' },
  { pattern: /\bminimal\b/i, suggestion: 'Specify exact scope or constraints' },
  { pattern: /\breasonable\b/i, suggestion: 'Define specific thresholds or limits' },
  { pattern: /\bsufficient\b/i, suggestion: 'Specify exact requirements' },
  { pattern: /\bvarious\b/i, suggestion: 'List the specific items' },
  { pattern: /\bseveral\b/i, suggestion: 'Specify the exact count or list' },
  { pattern: /\bmight\s+need\b/i, suggestion: 'Decide: is it required or not?' },
  { pattern: /\bpossibly\b/i, suggestion: 'Decide: is it in scope or not?' },
  { pattern: /\bmaybe\b/i, suggestion: 'Decide: is it required or not?' },
  { pattern: /\bprobably\b/i, suggestion: 'Confirm the requirement' },
  { pattern: /\bshould\s+be\s+good\s+enough\b/i, suggestion: 'Define acceptance criteria' },
  { pattern: /\bnice\s+to\s+have\b/i, suggestion: 'Classify as P0/P1/P2 explicitly' },
];

function isInCodeBlock(lines: SpecLine[], lineNum: number): boolean {
  let inBlock = false;
  for (const l of lines) {
    if (l.number >= lineNum) break;
    if (l.text.startsWith('```')) inBlock = !inBlock;
  }
  return inBlock;
}

export const vagueLanguageRule: Rule = {
  name: 'no-vague-language',
  category: 'clarity',
  description: 'Detects vague or ambiguous language',
  check(lines) {
    const findings: Finding[] = [];
    for (const line of lines) {
      if (isInCodeBlock(lines, line.number)) continue;
      for (const { pattern, suggestion } of VAGUE_PATTERNS) {
        if (pattern.test(line.text)) {
          const match = line.text.match(pattern);
          findings.push({
            rule: 'no-vague-language',
            category: 'clarity',
            severity: 'warning',
            message: `"${match?.[0]}" — vague, ${suggestion.toLowerCase()}`,
            line: line.number,
            suggestion,
          });
        }
      }
    }
    return findings;
  },
};

export const passiveVoiceRule: Rule = {
  name: 'no-passive-voice',
  category: 'clarity',
  description: 'Detects passive voice that obscures responsibility',
  check(lines) {
    const findings: Finding[] = [];
    const passivePattern = /\b(is|are|was|were|be|been|being)\s+(to\s+be\s+)?([\w]+ed|[\w]+en)\b/i;
    for (const line of lines) {
      if (isInCodeBlock(lines, line.number)) continue;
      if (passivePattern.test(line.text)) {
        findings.push({
          rule: 'no-passive-voice',
          category: 'clarity',
          severity: 'info',
          message: 'Passive voice detected — specify who/what performs the action',
          line: line.number,
        });
      }
    }
    return findings;
  },
};

export const undefinedPronounRule: Rule = {
  name: 'no-undefined-pronouns',
  category: 'clarity',
  description: 'Detects pronouns without clear antecedents',
  check(lines) {
    const findings: Finding[] = [];
    const pronounPattern = /\b(it|this|that|these|those)\s+(should|must|will|can|needs?|has)\b/i;
    for (const line of lines) {
      if (isInCodeBlock(lines, line.number)) continue;
      if (pronounPattern.test(line.text)) {
        findings.push({
          rule: 'no-undefined-pronouns',
          category: 'clarity',
          severity: 'warning',
          message: 'Ambiguous pronoun — specify what "it/this/that" refers to',
          line: line.number,
        });
      }
    }
    return findings;
  },
};

export const unclearQuantifierRule: Rule = {
  name: 'no-unclear-quantifiers',
  category: 'clarity',
  description: 'Detects unclear quantifiers',
  check(lines) {
    const findings: Finding[] = [];
    const pattern = /\b(a\s+lot|many|few|some|most|much|often|rarely|sometimes|frequently)\b/i;
    for (const line of lines) {
      if (isInCodeBlock(lines, line.number)) continue;
      if (pattern.test(line.text)) {
        const match = line.text.match(pattern);
        findings.push({
          rule: 'no-unclear-quantifiers',
          category: 'clarity',
          severity: 'info',
          message: `"${match?.[0]}" — use specific numbers or thresholds`,
          line: line.number,
        });
      }
    }
    return findings;
  },
};

export const todoPlaceholderRule: Rule = {
  name: 'no-todo-placeholders',
  category: 'clarity',
  description: 'Detects TODO/TBD/TBA placeholders',
  check(lines) {
    const findings: Finding[] = [];
    const pattern = /\b(TODO|TBD|TBA|FIXME|HACK|XXX)\b/;
    for (const line of lines) {
      if (isInCodeBlock(lines, line.number)) continue;
      if (pattern.test(line.text)) {
        const match = line.text.match(pattern);
        findings.push({
          rule: 'no-todo-placeholders',
          category: 'clarity',
          severity: 'error',
          message: `"${match?.[0]}" placeholder found — resolve before spec is ready`,
          line: line.number,
        });
      }
    }
    return findings;
  },
};

export const clarityRules: Rule[] = [
  vagueLanguageRule,
  passiveVoiceRule,
  undefinedPronounRule,
  unclearQuantifierRule,
  todoPlaceholderRule,
];
