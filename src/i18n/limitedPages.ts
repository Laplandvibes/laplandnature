/**
 * Sivut, jotka on julkaistu vain osalla kielistä (scripts/routes.json locales).
 * Kielivalitsin vie muut kielet valitun kielen etusivulle, ei 404:ään.
 */
export const LIMITED_PAGE_LOCALES: Readonly<Record<string, readonly string[]>> = {
  '/from-above/viiankiaapa': ['en', 'fi'],
};

export function limitedPageLocalesFor(path: string): readonly string[] | null {
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return LIMITED_PAGE_LOCALES[clean] ?? null;
}
