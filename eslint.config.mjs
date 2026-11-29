import { globalIgnores } from 'eslint/config'
import { eslintPresets } from '@lark-apaas/coding-presets-react'
import pluginVue from 'eslint-plugin-vue'
import tsParser from '@typescript-eslint/parser'

// eslint-plugin-vue 的 flat 预设默认 file 匹配是 *.vue，这里显式限定，避免影响 .ts
// 用 essential 而不是 recommended：recommended 里大量 max-attributes-per-line 之类的排版规则，
// 对这个已经成型的项目只会刷出几百条 warning，掩盖真正的错误
const vueConfigs = pluginVue.configs['flat/essential'].map((config) => ({
  ...config,
  files: ['**/*.vue'],
}))

export default [
  globalIgnores(['dist', 'dist-check', 'source_package']),
  ...eslintPresets.client,
  ...vueConfigs,
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: {
        // <script setup lang="ts"> 的 TS 语法交给 @typescript-eslint/parser 解析
        parser: tsParser,
        ecmaVersion: 'latest',
        sourceType: 'module',
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      // 组件文件名沿用现有约定（App.vue / GlassCard.vue），不做多词强制
      'vue/multi-word-component-names': 'off',
      // 模板里调 pinia 的 useXxxStore() 会被 react-hooks 误判成 Hook 调用
      'react-hooks/rules-of-hooks': 'off',
      'react-hooks/exhaustive-deps': 'off',
    },
  },
]
