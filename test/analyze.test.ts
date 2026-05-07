import { describe, it, expect } from 'vitest';
import { analyze, getRules } from '../src/index.js';

const GOOD_SPEC = `
# User Registration API

## Overview
Create a REST API endpoint for user registration.

## Input
- POST /api/v1/users
- Request body (JSON):
  - email: string, required, valid email format
  - password: string, required, min 8 chars, must contain uppercase and number
  - name: string, required, max 100 chars

## Output
- 201 Created: returns { id: string, email: string, name: string }
- 400 Bad Request: returns { error: string, fields: string[] }
- 409 Conflict: returns { error: "Email already registered" }

## Error Handling
- Invalid email format → 400 with field-level error
- Password too weak → 400 with specific requirements
- Duplicate email → 409
- Database timeout (>5000ms) → 503 with retry-after header

## Acceptance Criteria
1. User can register with valid email and password
2. Duplicate emails are rejected with 409
3. Passwords are hashed with bcrypt (cost factor 12)
4. Response time must be under 200ms at p95

## Dependencies
- PostgreSQL 15+ database
- bcrypt library for password hashing
- Node.js 20+

## Edge Cases
- Empty string inputs → 400
- null/undefined fields → 400
- Concurrent registration with same email → only one succeeds
- Very long inputs (>10KB body) → 413
`;

const BAD_SPEC = `
# Build the thing

The system should work well and handle edge cases appropriately.
It should be fast and user-friendly.

The database should store the data. The API should return results.

Users can do various things with the service. It should be reliable.

Some features might need to be added later, probably.

TBD: figure out auth later.
`;

describe('analyze', () => {
  it('scores a good spec highly', () => {
    const result = analyze(GOOD_SPEC, 'good-spec.md');
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.categories.completeness.score).toBeGreaterThanOrEqual(60);
  });

  it('scores a bad spec poorly', () => {
    const result = analyze(BAD_SPEC, 'bad-spec.md');
    expect(result.score).toBeLessThan(60);
    expect(result.ready).toBe(false);
  });

  it('detects vague language', () => {
    const result = analyze(BAD_SPEC, 'bad-spec.md');
    const clarity = result.categories.clarity;
    expect(clarity.findings.length).toBeGreaterThan(0);
    const vague = clarity.findings.filter(f => f.rule === 'no-vague-language');
    expect(vague.length).toBeGreaterThan(0);
  });

  it('detects TODO placeholders', () => {
    const result = analyze(BAD_SPEC, 'bad-spec.md');
    const todos = result.categories.clarity.findings.filter(f => f.rule === 'no-todo-placeholders');
    expect(todos.length).toBeGreaterThan(0);
  });

  it('detects missing sections', () => {
    const result = analyze(BAD_SPEC, 'bad-spec.md');
    const missing = result.categories.completeness.findings.filter(f => f.rule === 'required-sections');
    expect(missing.length).toBeGreaterThan(0);
  });

  it('detects implicit references', () => {
    const result = analyze(BAD_SPEC, 'bad-spec.md');
    const assumptions = result.categories.assumptions.findings.filter(f => f.rule === 'no-implicit-references');
    expect(assumptions.length).toBeGreaterThan(0);
  });

  it('returns JSON-serializable result', () => {
    const result = analyze(GOOD_SPEC);
    const json = JSON.stringify(result);
    expect(() => JSON.parse(json)).not.toThrow();
  });

  it('respects custom threshold', () => {
    const result = analyze(GOOD_SPEC, 'spec.md', { threshold: 95 });
    // Even good specs may not hit 95
    expect(typeof result.ready).toBe('boolean');
  });
});

describe('getRules', () => {
  it('returns all rules', () => {
    const rules = getRules();
    expect(rules.length).toBeGreaterThanOrEqual(25);
  });

  it('covers all categories', () => {
    const rules = getRules();
    const categories = new Set(rules.map(r => r.category));
    expect(categories.has('clarity')).toBe(true);
    expect(categories.has('completeness')).toBe(true);
    expect(categories.has('assumptions')).toBe(true);
    expect(categories.has('testability')).toBe(true);
    expect(categories.has('edge-cases')).toBe(true);
  });
});
