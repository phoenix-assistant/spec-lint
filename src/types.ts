// Core types for spec-lint

export interface SpecLine {
  number: number;
  text: string;
  raw: string;
}

export interface Finding {
  rule: string;
  category: Category;
  severity: 'error' | 'warning' | 'info';
  message: string;
  line?: number;
  suggestion?: string;
}

export type Category = 'clarity' | 'completeness' | 'assumptions' | 'testability' | 'edge-cases';

export interface CategoryScore {
  score: number;
  findings: Finding[];
}

export interface AnalysisResult {
  file: string;
  score: number;
  ready: boolean;
  categories: Record<Category, CategoryScore>;
  summary: string;
}

export interface Rule {
  name: string;
  category: Category;
  description: string;
  check(lines: SpecLine[], fullText: string): Finding[];
}

export interface Config {
  rules?: Record<string, boolean | Record<string, unknown>>;
  threshold?: number;
  format?: 'json' | 'text';
}

export interface ParsedSpec {
  lines: SpecLine[];
  fullText: string;
  sections: Section[];
  hasCheckboxes: boolean;
  hasCodeBlocks: boolean;
  hasTables: boolean;
}

export interface Section {
  title: string;
  level: number;
  startLine: number;
  endLine: number;
  content: string;
}
