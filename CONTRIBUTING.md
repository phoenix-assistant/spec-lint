# Contributing to spec-lint

Thanks for your interest in contributing! Here's how to get started.

## Development Setup

```bash
git clone https://github.com/phoenix-assistant/spec-lint.git
cd spec-lint
npm install
npm run build
npm test
```

## Adding a New Rule

1. Choose the appropriate category: `clarity`, `completeness`, `assumptions`, `testability`, or `edge-cases`
2. Create or edit the rule file in `src/rules/<category>.ts`
3. Implement the `Rule` interface:

```typescript
import type { Rule } from '../types.js';

export const myRule: Rule = {
  name: 'my-rule-name',
  category: 'clarity',
  description: 'What this rule checks',
  check(lines, fullText) {
    const findings = [];
    // Your detection logic here
    return findings;
  },
};
```

4. Add the rule to the category's exported array
5. Add tests in `test/`
6. Run `npm test` to verify

## Pull Request Process

1. Fork the repo and create a feature branch
2. Add tests for new functionality
3. Ensure all tests pass (`npm test`)
4. Ensure the build succeeds (`npm run build`)
5. Submit a PR with a clear description

## Code Style

- TypeScript strict mode
- ESM imports (use `.js` extensions)
- No external NLP dependencies for core rules (keep it lightweight)

## Reporting Issues

Open an issue on GitHub with:
- What you expected
- What happened
- A sample spec that reproduces the issue
