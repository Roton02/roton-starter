import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

// Architecture rules enforced by lint:
//  1. Features are imported through their index file ("@/features/ui"), never their internals.
//  2. components/ui is a leaf layer: it must not depend on features, store or config.
const featureInternals = {
  group: ['@/features/*/**'],
  message: 'Import features through their index file, e.g. "@/features/ui".',
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      eqeqeq: ['error', 'always'],
      'no-restricted-imports': ['error', { patterns: [featureInternals] }],
    },
  },
  {
    files: ['src/components/ui/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            featureInternals,
            {
              group: [
                '@/features',
                '@/features/*',
                '@/store',
                '@/store/*',
                '@/config/*',
                '@/app/*',
              ],
              message:
                'components/ui is a leaf layer and must not depend on features, store, config or routes.',
            },
          ],
        },
      ],
    },
  },
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
]);

export default eslintConfig;
