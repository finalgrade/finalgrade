import eslintReact from '@eslint-react/eslint-plugin'
import eslintPluginBetterTailwindcss from 'eslint-plugin-better-tailwindcss'
import pluginReactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import { config as baseConfig } from './base.js'

/**
 * A custom ESLint configuration for libraries that use React.
 *
 * @type {import("eslint").Linter.Config[]} */
export const config = [
  ...baseConfig,
  {
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      'better-tailwindcss': eslintPluginBetterTailwindcss,
    },
    rules: {
      // enable all recommended rules to report a warning
      ...eslintPluginBetterTailwindcss.configs['recommended-warn'].rules,
      // enable all recommended rules to report an error
      ...eslintPluginBetterTailwindcss.configs['recommended-error'].rules,
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',

      'better-tailwindcss/no-conflicting-classes': 'warn',
    },
    settings: {
      'better-tailwindcss': {
        callees: ['classNames', 'cn', 'clsx', 'class', 'tw', 'twMerge', 'tv'],
        entryPoint: 'style.css',
      },
    },
  },
  {
    ...eslintReact.configs['recommended-typescript'],
    files: ['**/*.{tsx,ts}'],
    languageOptions: {
      ...eslintReact.configs.recommended.languageOptions,
      globals: {
        ...globals.serviceworker,
        ...globals.browser,
      },
    },
    plugins: {
      ...eslintReact.configs['recommended-typescript'].plugins,
      'react-hooks': pluginReactHooks,
    },
    rules: {
      ...pluginReactHooks.configs.recommended.rules,
      ...eslintReact.configs['recommended-typescript'].rules,
      ...eslintReact.configs['disable-conflict-eslint-plugin-react-hooks']
        .rules,
      ...eslintReact.configs['disable-naming-convention'].rules,
      ...eslintReact.configs['disable-experimental'].rules,
      '@eslint-react/no-array-index-key': 'off',

      //

      // this rules handled by biome
      '@eslint-react/rules-of-hooks': 'off',
      // 'react/jsx-uses-react': 'error',
      // 'react/jsx-uses-vars': 'error',
      // 'react/jsx-filename-extension': 0,
      // 'react/no-danger': 0,
      // 'react/require-default-props': 0,
      // 'react/jsx-props-no-spreading': 0,
      // 'react/display-name': 0,
      // 'react/self-closing-comp': 'warn',
      // 'react/prop-types': 'off',
      // 'react/react-in-jsx-scope': 'off',
      // 'react/no-array-index-key': 'off',
      // 'react/jsx-key': [
      //   1,
      //   {
      //     checkFragmentShorthand: true,
      //   },
      // ],

      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/rules-of-hooks': 'off',
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
]
