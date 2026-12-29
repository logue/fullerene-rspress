import { useLang } from '@rspress/core/runtime';

/**
 * The theme's own texts: the ones that Carbon's components show by default in English,
 * or that Rspress has no translation for. Everything else comes from Rspress's `useI18n`.
 */
const en = {
  /** Feedback of a copy button. */
  copied: 'Copied!',
  copyCode: 'Copy to clipboard',
  showMore: 'Show more',
  showLess: 'Show less',
  /** Tooltip of the combo button's chevron. */
  moreActions: 'Additional actions',
  /** What a chat is asked when it opens with the page. `{{url}}` is the page's Markdown. */
  chatQuestion: 'Read {{url}}, I want to ask questions about it.',
  /** Accessible name of the AI label, after "AI - ". */
  showInformation: 'Show information',
  promptTitle: 'Agent Prompt',
  promptEyebrow: 'For your Agent',
  promptExplanation:
    'This text is written for AI tools. Give it to your AI agent, and check the result before you use it.',
  /** Accessible name of a tree. */
  directoryStructure: 'Directory structure'
};

export type ThemeText = typeof en;

/** Languages may be incomplete: a missing text is shown in English. */
const translations: Partial<Record<string, Partial<ThemeText>>> = {
  ja: {
    copied: 'コピーしました',
    copyCode: 'クリップボードにコピー',
    showMore: 'さらに表示',
    showLess: '表示を減らす',
    moreActions: 'その他の操作',
    chatQuestion: '{{url}} を読んでください。この内容について質問があります。',
    showInformation: '情報を表示',
    promptTitle: 'エージェント用プロンプト',
    promptEyebrow: 'AI エージェント向け',
    promptExplanation:
      'このテキストは AI ツール向けに書かれています。お使いの AI エージェントに渡し、結果を確認してから利用してください。',
    directoryStructure: 'ディレクトリ構成'
  },
  zh: {
    copied: '已复制',
    copyCode: '复制到剪贴板',
    showMore: '展开更多',
    showLess: '收起',
    moreActions: '更多操作',
    chatQuestion: '请阅读 {{url}} ，我想就其内容提问。',
    showInformation: '显示信息',
    promptTitle: '智能体提示词',
    promptEyebrow: '供 AI 智能体使用',
    promptExplanation: '这段文字是为 AI 工具编写的。请将其交给你的 AI 智能体，并在使用前检查结果。',
    directoryStructure: '目录结构'
  },
  'zh-hant': { copied: '已複製' },
  ko: { copied: '복사했습니다' }
};

/** `zh` alone means Simplified Chinese, so Traditional Chinese must not fall back to it. */
const TRADITIONAL_CHINESE = /^zh-(?:hant|tw|hk|mo)\b/;

/** The theme's texts for a page language (`ja`, `ja-JP`, `zh-CN`, …). */
export const themeText = (lang: string): ThemeText => {
  const tag = lang.toLowerCase();
  const key = TRADITIONAL_CHINESE.test(tag) ? 'zh-hant' : (tag.split('-')[0] ?? '');
  return { ...en, ...translations[key] };
};

/** The theme's texts for the language of the current page. */
export const useThemeText = (): ThemeText => themeText(useLang());
