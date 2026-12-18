import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist', '.angular', 'coverage']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    // Visitor texts in the content files go through $localize, so they reach the translation files.
    files: ['src/app/content/**/*.ts'],
    // Texts shown in the three languages at once: data, not $localize (ADR 6).
    ignores: ['src/app/content/multilingual-content.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'Literal[value=/[A-Za-z]/]:not(ImportDeclaration > Literal, TSLiteralType > Literal, Property[key.name=/^(value|icon|url|page|brandName)$/] > Literal)',
          message: 'Mark visitor text with $localize, so it is translated.',
        },
        {
          selector: 'TemplateLiteral:not(TaggedTemplateExpression > TemplateLiteral)',
          message: 'Mark visitor text with $localize, so it is translated.',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
  {
    // Inline templates count too: the processor lints them as HTML files.
    files: ['src/app/**/*.html'],
    rules: {
      // Every text in a template is translated: without the i18n mark it would stay in Spanish.
      '@angular-eslint/template/i18n': [
        'error',
        {
          checkId: false,
          checkText: true,
          checkAttributes: true,
          // Attributes that hold identifiers or options, never text for visitors.
          ignoreAttributes: [
            'aria-controls',
            'aria-current',
            'aria-describedby',
            'aria-labelledby',
            'ariaCurrentWhenActive',
            'inputmode',
            'tone',
            'variant',
          ],
        },
      ],
    },
  },
);
