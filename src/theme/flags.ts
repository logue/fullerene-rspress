/** Shown for a language that has no country, or a tag that isn't valid. */
const GLOBE = '🌐';

/**
 * Languages whose customary flag isn't the one of the country where most of their
 * speakers live, which is what `Intl.Locale` gives.
 */
const CUSTOMARY_REGIONS = new Map([
  ['en', 'GB'],
  ['pt', 'PT'],
  ['ar', 'SA']
]);

const regionOf = (lang: string): string | undefined => {
  try {
    const locale = new Intl.Locale(lang);
    const { language, script } = locale.maximize();
    if (language === 'zh') {
      return script === 'Hant' ? 'TW' : 'CN';
    }
    if (language === 'pt' && locale.region === 'BR') {
      return 'BR';
    }
    return CUSTOMARY_REGIONS.get(language) ?? new Intl.Locale(language).maximize().region;
  } catch {
    return undefined;
  }
};

/**
 * The flag emoji for a language tag. By custom a flag stands for the language and not
 * for the region in the tag, so `en-US` has the British flag. The exceptions are Chinese,
 * where Simplified has China's flag and Traditional (`zh-Hant`, `zh-TW`, `zh-HK`) has
 * Taiwan's, and Brazilian Portuguese.
 */
export const flagOf = (lang: string): string => {
  const region = regionOf(lang);
  if (!region || !/^[A-Z]{2}$/.test(region)) {
    return GLOBE;
  }
  // A flag is the two letters of the country as regional indicator symbols.
  return String.fromCodePoint(
    ...Array.from(region, letter => 0x1_f1_e6 + (letter.codePointAt(0) ?? 0) - 65)
  );
};
