import pluginVue from 'eslint-plugin-vue'
import pluginPlaywright from 'eslint-plugin-playwright'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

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
)
