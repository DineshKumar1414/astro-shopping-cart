import js from '@eslint/js';
import astro from 'eslint-plugin-astro';

export default [
  {
    ignores: ['**/.astro/**', 'dist/', 'node_modules/', 'data/', 'coverage/'],
  },
  js.configs.recommended,
  ...astro.configs['flat/recommended'],
  {
    files: ['src/**/*.astro'],
    languageOptions: {
      globals: {
        initialItems: 'readonly',
      },
    },
  },
];
