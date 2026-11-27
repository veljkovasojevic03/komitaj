import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist', 'playwright-report', 'test-results'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/**/*.tsx'],
    extends: [reactHooks.configs.flat['recommended-latest'], reactRefresh.configs.vite],
  },
  {
    files: ['*.config.ts', 'scripts/**/*.ts', 'tests/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  // The engine must stay pure TypeScript: no React, no DOM, no Node APIs.
  {
    files: ['src/engine/**/*.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-*', 'react/*', 'motion', 'motion/*'],
              message: 'The engine must not import UI code.',
            },
            {
              group: ['node:*', 'fs', 'path', 'child_process'],
              message: 'The engine must not import Node APIs.',
            },
            {
              group: ['../ui/*', '../ui', '../levels/*', '../i18n/*'],
              message: 'The engine must not depend on other app layers.',
            },
          ],
        },
      ],
    },
  },
  prettier,
)
