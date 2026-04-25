import { describe, expect, it } from 'vitest';
import { validateDescription, validateIdentifier, validatePassword, validateTitle } from './validation';

describe('frontend validation', () => {
  it('validates login identifier and password constraints', () => {
    expect(validateIdentifier('ab')).toContain('minimal 3');
    expect(validateIdentifier('demo@example.com')).toBe('');
    expect(validateIdentifier('demo_user-1')).toBe('');
    expect(validatePassword('1234567')).toContain('minimal 8');
    expect(validatePassword('password123')).toBe('');
  });

  it('rejects invalid task title and long description', () => {
    expect(validateTitle('   ')).toContain('wajib');
    expect(validateTitle('Valid task')).toBe('');
    expect(validateDescription('x'.repeat(501))).toContain('maksimal 500');
  });
});
