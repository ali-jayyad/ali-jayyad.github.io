const BASE = import.meta.env.BASE_URL || './';

export function resolvePublicAsset(relativePath: string): string {
  const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
  const cleanPath = relativePath.startsWith('/') ? relativePath.slice(1) : relativePath;
  return `${cleanBase}${cleanPath}`;
}

export const ASSET_PATHS = {
  resumePdf: resolvePublicAsset('assets/aistudio/Resume_-_Muhammad_Ali_97595885.pdf'),
  projectsBriefPdf: resolvePublicAsset('assets/aistudio/Porjects_brief_-_Muhammad_Ali_9d4c2761.pdf'),
};
