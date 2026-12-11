import { expect, test } from 'vitest';
import { scopeDescription, scopeLabel } from './scopes';

test('known scopes get copy', () => {
	expect(scopeLabel('records.write')).toBe('写入成绩');
	expect(scopeDescription('sync.trigger')).toContain('水鱼');
});

test('unknown scopes fall back to their wire name', () => {
	expect(scopeLabel('future.scope')).toBe('future.scope');
	expect(scopeDescription('future.scope')).toBe('');
});
