export interface LocaleInfo {
  code: string;
  name: string;
  native: string;
  dir: 'ltr' | 'rtl';
  og: string;
}

export interface CategoryInfo {
  id: string;
  icon: string;
}

export interface UIStrings {
  siteDesc: string;
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSub: string;
  searchPlaceholder: string;
  allTools: string;
  cat_all: string;
  cat_audio: string;
  cat_dev: string;
  cat_network: string;
  cat_media: string;
  cat_daily: string;
  liveBadge: string;
  soonBadge: string;
  openTool: string;
  recentTitle: string;
  privacyNote: string;
  coffeeBtn: string;
  coffeeTitle: string;
  coffeeText: string;
  backHome: string;
  about: string;
  guideTitle: string;
  faqTitle: string;
  langSwitch: string;
  themeToggle: string;
  noResults: string;
  roadmapTitle: string;
  roadmapSub: string;
  aboutTitle: string;
  aboutBody: string;
  [key: string]: string;
}

export interface ToolLocaleMeta {
  name: string;
  shortDesc: string;
  seoTitle: string;
  seoDesc: string;
  keywords: string;
  guide: string[];
  faqs: { q: string; a: string }[];
}

export interface ToolDef {
  slug: string;
  category: string;
  status: 'live' | 'soon';
  icon: string;
  accent: string;
  i18n: Record<string, ToolLocaleMeta>;
}

export interface UpcomingTool {
  slug: string;
  category: string;
  icon: string;
  name: string;
  desc: string;
}

export declare const LOCALES: LocaleInfo[];
export declare const LOCALE_CODES: string[];
export declare const CATEGORIES: CategoryInfo[];
export declare const UI: Record<string, UIStrings>;
export declare const TOOLS: ToolDef[];
export declare const UPCOMING_TOOLS: UpcomingTool[];
export declare function getUI(locale: string): UIStrings;
export declare function getToolMeta(tool: ToolDef, locale: string): ToolLocaleMeta;
