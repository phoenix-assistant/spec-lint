import type { ParsedSpec, SpecLine, Section } from '../types.js';

export function parseMarkdown(text: string, filename: string = 'spec.md'): ParsedSpec {
  const rawLines = text.split('\n');
  const lines: SpecLine[] = rawLines.map((raw, i) => ({
    number: i + 1,
    text: raw.trim(),
    raw,
  }));

  const sections = extractSections(lines);
  const hasCheckboxes = rawLines.some(l => /^\s*[-*]\s*\[[ x]\]/i.test(l));
  const hasCodeBlocks = /```[\s\S]*?```/.test(text);
  const hasTables = rawLines.some(l => /\|.*\|.*\|/.test(l));

  return { lines, fullText: text, sections, hasCheckboxes, hasCodeBlocks, hasTables };
}

function extractSections(lines: SpecLine[]): Section[] {
  const sections: Section[] = [];
  let current: { title: string; level: number; startLine: number; contentLines: string[] } | null = null;

  for (const line of lines) {
    const match = line.text.match(/^(#{1,6})\s+(.+)/);
    if (match) {
      if (current) {
        sections.push({
          title: current.title,
          level: current.level,
          startLine: current.startLine,
          endLine: line.number - 1,
          content: current.contentLines.join('\n'),
        });
      }
      current = {
        title: match[2],
        level: match[1].length,
        startLine: line.number,
        contentLines: [],
      };
    } else if (current) {
      current.contentLines.push(line.raw);
    }
  }

  if (current) {
    sections.push({
      title: current.title,
      level: current.level,
      startLine: current.startLine,
      endLine: lines.length,
      content: current.contentLines.join('\n'),
    });
  }

  return sections;
}
