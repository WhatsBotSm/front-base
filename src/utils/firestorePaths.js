const PLACEHOLDER_PATTERN = /:\w+/g;
const PLACEHOLDER_TEST_PATTERN = /:\w+/;

export const normalizeFirestorePath = (path) =>
  String(path || "")
    .trim()
    .replace(/\/+/g, "/")
    .replace(/^\/|\/$/g, "");

export const hasFirestorePlaceholders = (path) =>
  PLACEHOLDER_TEST_PATTERN.test(normalizeFirestorePath(path));

export const isValidFirestoreCollectionPath = (path) => {
  const normalizedPath = normalizeFirestorePath(path);
  if (!normalizedPath || hasFirestorePlaceholders(normalizedPath)) return false;

  const segments = normalizedPath.split("/").filter(Boolean);
  return segments.length > 0 && segments.length % 2 === 1;
};

export const joinFirestorePath = (...segments) =>
  normalizeFirestorePath(
    segments
      .flat()
      .filter((segment) => segment !== undefined && segment !== null && segment !== "")
      .join("/"),
  );

export const appendFirestorePath = (basePath, detailPath) =>
  joinFirestorePath(basePath, detailPath);

export const resolveFirestorePath = (template, replacements = {}) => {
  const normalizedTemplate = normalizeFirestorePath(template);

  return normalizeFirestorePath(
    normalizedTemplate.replace(PLACEHOLDER_PATTERN, (match) => {
      const key = match.slice(1);
      const value = replacements[key];

      return value === undefined || value === null || value === "" ? match : String(value);
    }),
  );
};
