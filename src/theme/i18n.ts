/**
 * The theme's own texts: the ones that Carbon's components show by default in English,
 * or that Rspress has no translation for. Components read them with `useThemeText`.
 * Everything else comes from Rspress's `useI18n`.
 *
 * The plugin imports this file in Node.js, so it must not import Rspress's runtime.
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
  directoryStructure: 'Directory structure',
  /** A release's files. `{{platform}}` is macOS, Windows or Linux. */
  download: 'Download',
  downloadFor: 'Download for {{platform}}',
  otherDownloads: 'Other platforms and formats',
  allDownloads: 'All platforms and formats',
  latestRelease: 'Latest release',
  releaseNotes: 'Release notes on GitHub',
  /** A macOS file for both Apple silicon and Intel. */
  universal: 'Universal'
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
    directoryStructure: 'ディレクトリ構成',
    download: 'ダウンロード',
    downloadFor: '{{platform}} 版をダウンロード',
    otherDownloads: 'その他の環境と形式',
    allDownloads: 'すべての環境と形式',
    latestRelease: '最新リリース',
    releaseNotes: 'GitHub のリリースノート',
    universal: 'ユニバーサル'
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
    directoryStructure: '目录结构',
    download: '下载',
    downloadFor: '下载 {{platform}} 版',
    otherDownloads: '其他平台和格式',
    allDownloads: '所有平台和格式',
    latestRelease: '最新版本',
    releaseNotes: 'GitHub 上的发行说明',
    universal: '通用'
  },
  'zh-hant': {
    copied: '已複製',
    copyCode: '複製到剪貼簿',
    showMore: '顯示更多',
    showLess: '收合',
    moreActions: '更多操作',
    chatQuestion: '請閱讀 {{url}} ，我想詢問有關其內容的問題。',
    showInformation: '顯示資訊',
    promptTitle: 'AI 代理提示詞',
    promptEyebrow: '供 AI 代理使用',
    promptExplanation: '這段文字是為 AI 工具撰寫的。請將其交給您的 AI 代理，並在使用前檢查結果。',
    directoryStructure: '目錄結構',
    download: '下載',
    downloadFor: '下載 {{platform}} 版',
    otherDownloads: '其他平台與格式',
    allDownloads: '所有平台與格式',
    latestRelease: '最新版本',
    releaseNotes: 'GitHub 上的版本說明',
    universal: '通用'
  },
  ko: {
    copied: '복사했습니다',
    copyCode: '클립보드에 복사',
    showMore: '더 보기',
    showLess: '간단히 보기',
    moreActions: '추가 작업',
    chatQuestion: '{{url}} 을(를) 읽어 주세요. 이 내용에 대해 질문하고 싶습니다.',
    showInformation: '정보 표시',
    promptTitle: '에이전트용 프롬프트',
    promptEyebrow: 'AI 에이전트용',
    promptExplanation:
      '이 텍스트는 AI 도구를 위해 작성되었습니다. 사용 중인 AI 에이전트에 전달하고, 결과를 확인한 후 사용하세요.',
    directoryStructure: '디렉터리 구조',
    download: '다운로드',
    downloadFor: '{{platform}}용 다운로드',
    otherDownloads: '다른 플랫폼 및 형식',
    allDownloads: '모든 플랫폼 및 형식',
    latestRelease: '최신 릴리스',
    releaseNotes: 'GitHub 릴리스 노트',
    universal: '유니버설'
  }
};

/** `zh` alone means Simplified Chinese, so Traditional Chinese must not fall back to it. */
const TRADITIONAL_CHINESE = /^zh-(?:hant|tw|hk|mo)\b/;

/** The theme's texts for a page language (`ja`, `ja-JP`, `zh-CN`, …). */
export const themeText = (lang: string): ThemeText => {
  const tag = lang.toLowerCase();
  const key = TRADITIONAL_CHINESE.test(tag) ? 'zh-hant' : (tag.split('-')[0] ?? '');
  return { ...en, ...translations[key] };
};

/**
 * Rspress's own texts that the theme words differently, by Rspress's key and language: the
 * ones of the 404 page and the error page. All links to the home page say the same thing.
 * Other languages keep Rspress's texts.
 */
export const rspressTexts: Record<string, Record<string, string>> = {
  notFoundText: {
    en: 'Page not found',
    ja: 'ページが見つかりません',
    zh: '页面未找到',
    'zh-Hant': '找不到頁面',
    ko: '페이지를 찾을 수 없습니다'
  },
  takeMeHomeText: {
    en: 'Return to the home page',
    ja: 'ホームに戻る',
    zh: '返回首页',
    'zh-Hant': '返回首頁',
    ko: '홈으로 돌아가기'
  },
  errorTitleText: {
    en: 'Something went wrong',
    ja: 'エラーが発生しました',
    zh: '页面出了点问题',
    'zh-Hant': '發生錯誤',
    ko: '문제가 발생했습니다'
  },
  errorDescriptionText: {
    en: 'This page could not be loaded. Try reloading it or return to the home page.',
    ja: 'ページを読み込めませんでした。再読み込みするか、ホームに戻ってください。',
    zh: '页面未能正常加载，请尝试重新加载，或返回首页。',
    'zh-Hant': '無法載入此頁面。請重新載入或返回首頁。',
    ko: '페이지를 불러올 수 없습니다. 새로고침하거나 홈으로 돌아가세요.'
  },
  reloadPageText: {
    en: 'Reload page',
    ja: '再読み込み',
    zh: '重新加载',
    'zh-Hant': '重新載入頁面',
    ko: '새로고침'
  },
  errorDetailsText: {
    en: 'Error details',
    ja: 'エラーの詳細',
    zh: '错误详情',
    'zh-Hant': '錯誤詳細資訊',
    ko: '오류 세부 정보'
  }
};

/**
 * Puts {@link rspressTexts} over Rspress's default texts. It is the plugin's `i18nSource` hook,
 * which runs before a site's own `i18n.json` and `i18nSource`, so a site can still change them.
 */
export const withRspressTexts = (
  source: Record<string, Record<string, string>>
): Record<string, Record<string, string>> => ({
  ...source,
  ...Object.fromEntries(
    Object.entries(rspressTexts).map(([key, texts]) => [
      key,
      // Rspress matches a site's language exactly and has `zh-TW` beside `zh-Hant`.
      { ...source[key], ...texts, 'zh-TW': texts['zh-Hant'] }
    ])
  )
});
