export const toImageProxyUrl = (src: string) => {
  const trimmedSrc = src.trim();

  if (!/^https?:\/\//i.test(trimmedSrc)) {
    return trimmedSrc;
  }

  return `/api/image-proxy?url=${encodeURIComponent(trimmedSrc)}`;
};
