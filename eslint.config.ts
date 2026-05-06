import pluginVue from 'eslint-plugin-vue';
import pluginPlaywright from 'eslint-plugin-playwright';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting';

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/node_modules/**'],
  },
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  // eslint-plugin-playwright: enable on E2E specs only so the
  // playwright/no-wait-for-timeout rule (and its inline disable directives in
  // e2e/pause-resume.spec.ts) is recognised. Phase 6 Plan 06-03 — D-07.
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['e2e/**/*.{ts,mts,tsx}'],
  },
  skipFormatting,
  // Readability: every control statement gets braces + a real block, so
  // single-line forms like `if (!horse) continue` always expand to a
  // multi-line { continue } that scans clearly in code review and diff
  // navigation. Placed AFTER skipFormatting because @vue/eslint-config-prettier
  // disables `curly` as a "formatting" rule by default — we re-enable it
  // here on purpose since Prettier does NOT add braces, only reflows
  // existing whitespace.
  {
    name: 'app/control-flow-readability',
    rules: {
      curly: ['error', 'all'],
      'id-length': [
        'error',
        {
          min: 2,
          exceptions: ['i', 'j', 'k', '_', 'a', 'b', 'x', 'y'],
          // i,j,k = loop indices; _ = unused; a,b = sort comparators;
          // x,y = coordinate semantics (engine uses x for pixel position).
        },
      ],
    },
  },
);
