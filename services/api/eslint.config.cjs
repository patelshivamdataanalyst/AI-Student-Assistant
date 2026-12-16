const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');

module.exports = [
  {
    files: ['src/**/*.ts'],
    ignores: ['node_modules', 'dist', 'tests'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        project: './tsconfig.json',
      },
      globals: {
        node: true,
        process: true,
        console: true,
        setTimeout: true,
        clearTimeout: true,
        Map: true,
        Set: true,
        Promise: true,
        Date: true,
        Array: true,
        Object: true,
        String: true,
        Number: true,
        Boolean: true,
        Error: true,
        JSON: true,
        Math: true,
        require: true,
        module: true,
        exports: true,
        __dirname: true,
        __filename: true,
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-empty-interface': 'warn',
      '@typescript-eslint/no-namespace': 'off',
      'no-console': 'off',
      'no-unused-vars': 'off',
    },
  },
];