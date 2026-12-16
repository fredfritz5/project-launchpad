import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  { ignores: ['dist/**', '.prerender/**', 'test-results/**', 'playwright-report/**'] },
  { files: ['**/*.{ts,tsx}'], ...js.configs.recommended },
  ...tseslint.configs.recommended,
];