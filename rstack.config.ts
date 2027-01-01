import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginTypeCheck } from '@rsbuild/plugin-type-check';
import { RsdoctorRspackPlugin } from '@rsdoctor/core';
import { define } from 'rstack';

import { readFileSync } from 'node:fs';
import path from 'node:path';

import prettierPlugin from 'eslint-config-prettier';

import { remarkTreeCodeView } from './src/remark/treeCodeView';
import { CJK_STYLESHEET_DIR, cjkStylesheets } from './src/theme/cjk';
import { withRspressTexts } from './src/theme/i18n';

/** Parse package.json content */
const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  name: string;
  description: string;
  author: {
    name: string;
    email: string;
  };
  license: string;
  version: string;
  homepage: string;
};

const buildDate = new Date().toISOString();
const bannerText = `/**
* ${packageJson.name}
*
* @description ${packageJson.description}
* @author ${packageJson.author.name} <${packageJson.author.email}>
* @license ${packageJson.license}
* @version ${packageJson.version}
* @see {@link ${packageJson.homepage}}
*/
`;

const createBuildDefines = () => ({
  'import.meta.env.APP_VERSION': JSON.stringify(packageJson.version),
  'import.meta.env.BUILD_DATE': JSON.stringify(buildDate)
});

const IGNORE_PATTERNS = [
  // AI agents skill docs.
  '**/.agent/**',
  '**/.agents/**',
  '**/.claude/**',
  '**/.cursor/**',
  '**/.windsurf/**',
  // Build intermediate artifacts.
  '**/.cache/**',
  '**/.data/**',
  '**/.mf/**',
  '**/.nitro/**',
  '**/.nuxt/**',
  '**/.pnpm/**',
  '**/.rsdoctor/**',
  '**/.rstack/**',
  '**/.vitest/**',
  '**/.weangler/**',
  // Test coverage reports.
  '**/coverage/**',
  '**/e2e/**',
  '**/playwright-report/**',
  '**/reports/**',
  '**/test-results/**',
  // Build artifacts.
  '**/dist/**',
  '**/docs/**',
  '**/storybook-static/**',
  // Demo build embedded in the docs site.
  '**/src-docs/public/demo/**',
  '**/target/**',
  // Wrangler
  '**/worker-configuration.d.ts',
  // Node modules
  '**/node_modules/**'
];

const APP_FILES = ['**/*.{ts,mts,tsx,js,mjs,jsx,json,jsonc,vue,astro,svelte}'];
const TEST_FILES = ['**/*.{test,spec}.{ts,mts,tsx,js,mjs,jsx}'];

/**
 * Rslib Config
 * @see {@link https://rslib.rs/config/ | Rslib Config}
 */
define.lib({
  plugins: [pluginTypeCheck()],
  banner: {
    css: bannerText,
    dts: bannerText,
    js: bannerText
  },
  bundle: true,
  syntax: 'esnext',
  source: {
    define: createBuildDefines(),
    tsconfigPath: './tsconfig.rslib.json'
  },
  output: {
    target: 'node',
    autoExternal: true
  },
  lib: [
    {
      format: 'esm',
      dts: {
        // isolated: true,  // SWC fast_dts
        bundle: false,
        autoExtension: true,
        tsgo: true // Enable TypeScript 7 native compiler
      },
      source: {
        entry: {
          index: './src/index.ts',
          'remark-tree-view': './src/remark/treeCodeView.ts'
        }
      },
      output: {
        filename: {
          js: '[name].es.js'
        },
        sourceMap: true
      }
    },
    {
      // React theme components (`@c60/rspress/theme`), rendered with Carbon Web Components.
      // Rspress, React and Carbon stay external: the consumer's Rspress build resolves
      // `@rspress/core/theme-original` and loads the Carbon modules in the browser.
      // Declarations come from the plugin entry above, which emits every file under src/.
      format: 'esm',
      source: {
        entry: {
          theme: './src/theme/index.tsx'
        }
      },
      output: {
        target: 'web',
        cleanDistPath: false,
        externals: [
          /^@rspress\/core(\/|$)/,
          /^@carbon\/web-components(\/|$)/,
          /^react(\/|$)/,
          /^react-dom(\/|$)/
        ],
        filename: {
          js: '[name].es.js'
        },
        sourceMap: true
      },
      tools: {
        swc: {
          jsc: {
            transform: {
              react: {
                runtime: 'automatic'
              }
            }
          }
        }
      }
    },
    {
      // Separate entry for Rspress globalComponents, whose name comes from the filename.
      format: 'esm',
      source: {
        entry: {
          TreeCodeView: './src/theme/TreeCodeView.tsx'
        }
      },
      output: {
        target: 'web',
        cleanDistPath: false,
        externals: [
          /^@rspress\/core(\/|$)/,
          /^@carbon\/web-components(\/|$)/,
          /^react(\/|$)/,
          /^react-dom(\/|$)/
        ],
        filename: {
          js: '[name].js'
        },
        sourceMap: true
      },
      tools: {
        swc: {
          jsc: {
            transform: {
              react: {
                runtime: 'automatic'
              }
            }
          }
        }
      }
    },
    {
      // Prebuilt theme stylesheet (`dist/style.css`). Consumers get plain CSS, so they
      // need neither Sass nor `@carbon/styles`.
      format: 'esm',
      plugins: [pluginSass()],
      source: {
        entry: {
          style: './src/styles/index.scss',
          // CJK faces, one stylesheet per language (see src/theme/cjk.ts).
          'cjk-ja': './src/styles/cjk/ja.scss',
          'cjk-ko': './src/styles/cjk/ko.scss',
          'cjk-zh-hans': './src/styles/cjk/zh-hans.scss',
          'cjk-zh-hant': './src/styles/cjk/zh-hant.scss'
        }
      },
      output: {
        // CSS is only emitted for browser targets.
        target: 'web',
        cleanDistPath: false,
        minify: true,
        sourceMap: false
      }
    }
  ],
  tools: {
    rspack: {
      plugins: [
        // Only register the plugin when RSDOCTOR is true, as the plugin will increase the build time.
        process.env.RSDOCTOR &&
          new RsdoctorRspackPlugin({
            // plugin options
            // @see {@link https://rsdoctor.rs/guide/start/features | Rsdoctor Docs}
            output: {
              // Do not output report in dist dir.
              reportDir: '.rstack/'
            }
          })
      ].filter(Boolean)
    }
  }
});

/**
 * Rsbuild (Demo application) config
 * @see {@link https://rsbuild.rs/config | Rsbuild Config}
 */
define.app({
  plugins: [pluginSass(), pluginTypeCheck()],
  source: {
    define: createBuildDefines(),
    entry: {
      index: './src-demo/index.ts'
    },
    include: ['./src'],
    tsconfigPath: './tsconfig.rsbuild.json'
  },
  html: {
    template: './src-demo/index.html'
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src')
    }
  },
  output: {
    assetPrefix: './',
    distPath: {
      root: './src-docs/public/demo/'
    },
    filenameHash: true
  }
});

/**
 * Rspress Config
 * To use this, you will need to install @rspress/core separately.
 *
 * @see {@link https://rstack.rs/guide/cli/doc | Doc Config}
 * @see {@link https://rspress.rs/api/ | Rspress Config}
 */
define.doc({
  // Directory settings
  root: 'src-docs',
  outDir: 'docs',
  markdown: {
    globalComponents: [path.resolve(import.meta.dirname, 'src/theme/TreeCodeView.tsx')],
    remarkPlugins: [remarkTreeCodeView]
  },
  // The package name (@c60/rspress) differs from the repository name.
  base: '/fullerene-rspress/',
  route: {
    exclude: ['components/**'],
    // Links to a translated page open that page, whatever the browser's language is.
    localeRedirect: 'only-default-lang'
  },
  themeConfig: {
    editLink: {
      docRepoBaseUrl: 'https://github.com/logue/fullerene-rspress/edit/main/src-docs'
    },
    // Read from the Git history, so CI needs a full clone.
    lastUpdated: true,
    socialLinks: [
      {
        icon: 'x',
        mode: 'link',
        content: 'https://x.com/logue256'
      },
      {
        icon: 'github',
        mode: 'link',
        content: packageJson.homepage
      },
      {
        icon: 'npm',
        mode: 'link',
        content: `https://www.npmjs.com/package/${packageJson.name}`
      }
    ],
    footer: {
      message:
        '<p>&copy; 2026 by <a href="https://v.logue.dev">Logue</a>.<br />Licensed under the <a href="https://opensource.org/license/mit">MIT License</a>.</p>'
    }
  },
  // The site uses the theme from source (see `theme/index.tsx`) and not `pluginFullerene()`, so
  // what else the plugin does is set here. The CJK stylesheets come from the library build.
  i18nSource: withRspressTexts,
  builderConfig: {
    plugins: [pluginSass()],
    source: {
      define: {
        // A fixed example for the page of `ReleaseDownload`, in place of the `release` option.
        'import.meta.env.FULLERENE_RELEASE': readFileSync('./src-demo/release.json', 'utf-8')
      }
    },
    output: {
      copy: Object.values(cjkStylesheets).map(file => ({
        from: path.resolve(import.meta.dirname, 'dist', file),
        to: `${CJK_STYLESHEET_DIR}/${file}`
      }))
    }
  },
  // Site information settings
  title: packageJson.name,
  description: packageJson.description,
  head: [['meta', { name: 'author', content: packageJson.author.name }]],
  lang: 'en',
  logo: '/logo.png',
  locales: [
    {
      lang: 'en',
      label: 'English',
      title: 'Fullerene for Rspress',
      description: "Logue's Rspress theme, a design based on IBM Carbon"
    },
    {
      lang: 'ja',
      label: '日本語',
      title: 'Fullerene for Rspress',
      description: 'IBM Carbon をベースにした、Logue による Rspress テーマ'
    },
    {
      lang: 'zh',
      label: '简体中文',
      title: 'Fullerene for Rspress',
      description: '基于 IBM Carbon 设计、由 Logue 制作的 Rspress 主题'
    }
  ],
  // generate llms.txt
  llms: true
});

/**
 * Rstest Config
 * @see {@link https://rstest.rs/config/ | Rstest Config}
 */
define.test({
  source: {
    tsconfigPath: './tsconfig.rstest.json'
  },
  // The theme tests render JSX with React's automatic runtime, as the theme build does.
  tools: {
    swc: {
      jsc: {
        transform: {
          react: {
            runtime: 'automatic'
          }
        }
      }
    }
  }
});

/**
 * Rslint Config
 * @see {@link https://rslint.rs/config/ | Rslint Config}
 */
define.lint(
  ({
    globals,
    // See https://rslint.rs/config/rules-and-presets
    js,
    ts,
    reactPlugin,
    // reactHooksPlugin,
    importPlugin,
    // nodePlugin,
    promisePlugin,
    // jestPlugin,
    rstestPlugin,
    unicornPlugin,
    jsxA11yPlugin
  }) => [
    // `ignores` must live in its own object to act as a global ignore.
    {
      ignores: IGNORE_PATTERNS
    },
    {
      languageOptions: {
        globals: {
          ...globals.browser,
          ...globals.nodeBuiltin
        },
        parserOptions: {
          project: [
            './tsconfig.node.json',
            './tsconfig.rsbuild.json',
            './tsconfig.rslib.json',
            './tsconfig.rspress.json',
            './tsconfig.rstest.json'
          ]
        }
      }
    },

    // Base TypeScript recommended sets.
    js.configs.recommended,
    ts.configs.strictTypeChecked,
    ts.configs.stylisticTypeChecked,
    importPlugin.configs.recommended,
    promisePlugin.configs.recommended,
    unicornPlugin.configs.recommended,
    // nodePlugin.configs.recommended,
    reactPlugin.configs.recommended,
    // reactHooksPlugin.configs.recommended,
    jsxA11yPlugin.configs.recommended,

    {
      name: 'Application',
      files: APP_FILES,
      plugins: ['@typescript-eslint', 'import', 'promise', 'unicorn'],
      rules: {
        '@typescript-eslint/array-type': [
          'error',
          {
            default: 'array'
          }
        ],

        // Keep project lint behavior aligned with the previous baseline.
        '@typescript-eslint/ban-ts-comment': 'off',
        '@typescript-eslint/consistent-generic-constructors': ['error', 'type-annotation'],
        '@typescript-eslint/explicit-function-return-type': 'off',

        // Ignore intentionally unused identifiers with underscore prefix.
        '@typescript-eslint/no-unused-vars': [
          'error',
          {
            args: 'all',
            argsIgnorePattern: '^_',
            caughtErrors: 'all',
            caughtErrorsIgnorePattern: '^_',
            destructuredArrayIgnorePattern: '^_',
            ignoreRestSiblings: true,
            varsIgnorePattern: '^_'
          }
        ],
        '@typescript-eslint/triple-slash-reference': 'off',
        // Use them according to the context (see AGENTS.md).
        '@typescript-eslint/consistent-type-definitions': 'off',

        // Using parent traversal is prohibited in app code. Use @/ alias instead.
        'import/no-relative-parent-imports': [
          'error',
          {
            ignore: ['^@/']
          }
        ],
        'import/order': [
          'error',
          {
            alphabetize: {
              order: 'asc'
            },
            groups: ['builtin', 'external', 'parent', 'sibling', 'index', 'object', 'type'],
            'newlines-between': 'always',
            pathGroups: [
              {
                group: 'builtin',
                pattern:
                  '{@rsbuild/**,@rsdoctor/**,@rslint/**,@rslib/*,@rspack/**,@rstest/**,rstack,rstack/**}',
                position: 'before'
              },
              {
                group: 'internal',
                pattern: '{@/**}',
                position: 'before'
              }
            ],
            pathGroupsExcludedImportTypes: ['builtin']
          }
        ],
        // File names should, in principle, be in PascalCase, with some exceptions.
        'unicorn/filename-case': 'off',
        // `props` is the idiomatic Vue name; do not force `properties`.
        'unicorn/name-replacements': [
          'error',
          {
            replacements: {
              props: false
            }
          }
        ],
        // Vue Options API (`render()`) and webpack loaders rely on `this`.
        'unicorn/no-this-outside-of-class': 'off',
        'unicorn/no-nested-ternary': 'off',
        'unicorn/number-literal-case': 'off'
      },
      settings: {
        'import/resolver': {
          typescript: {
            project: [
              './tsconfig.node.json',
              './tsconfig.rsbuild.json',
              './tsconfig.rspress.json',
              './tsconfig.rslib.json',
              './tsconfig.rstest.json'
            ]
          }
        }
      }
    },

    {
      // Test files intentionally import from parent directories.
      name: 'Tests',
      files: TEST_FILES,
      ...rstestPlugin.configs.recommended,
      rules: {
        // The demo data for the test code should preferably be of type `any`.
        '@typescript-eslint/no-explicit-any': 'warn',
        'import/no-relative-parent-imports': 'off'
      }
    },
    {
      // Since env.d.ts is a definition file, it does not check for some errors.
      name: 'env.d.ts file',
      files: ['**/env.d.ts'],
      rules: {
        '@typescript-eslint/ban-types': 'off',
        '@typescript-eslint/no-empty-object-type': 'off',
        '@typescript-eslint/no-explicit-any': 'off',
        'unicorn/name-replacements': 'off'
      }
    },
    // Finally, disable any conflicts with Prettier's settings.
    prettierPlugin.rules
  ]
);

/**
 * Prettier Configs
 * @see {@link https://prettier.io/docs/options | Prettier Options}
 */
define.fmt({
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: true,
  trailingComma: 'none',
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'avoid',
  endOfLine: 'lf',
  plugins: ['prettier-plugin-yaml'],
  // Vue
  vueIndentScriptAndStyle: true,
  // Bellow is rstack options
  // see https://rstack.rs/guide/formatting
  ignorePatterns: IGNORE_PATTERNS,
  sortPackageJson: true
});

/**
 * Git hooks
 * @see {@link https://rstack.rs/guide/cli/hooks | Git Hooks}
 */
define.staged({
  '*.{js,ts,cjs,mjs,d.cts,d.mts,jsx,tsx}': ['rs lint --fix', 'rs fmt'],
  '*.{json,jsonc,md,mdx,yml,yaml,css,scss,less,html,vue}': 'rs fmt'
});
