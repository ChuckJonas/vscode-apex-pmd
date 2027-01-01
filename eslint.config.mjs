// @ts-check

import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default defineConfig([
  {
    files: ['**/*.{js,ts}'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': [0],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          caughtErrorsIgnorePattern: '^ignore',
        },
      ],
    },
  },
  prettier,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          EXPERIMENTAL_backend: 'tsgo',
        },
      },
    },
  },
]);
