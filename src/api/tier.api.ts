export const getRerollTier = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/identity/reroll`;

  const response = await fetch(uri, {
    cache: "no-cache",
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const getKeywordTier = async () => {
  const uri = `${process.env.NEXT_PUBLIC_API_URL}/dictionary/tier/identity/keyword`;

  const response = await fetch(uri, {
    cache: "no-cache",
    next: { revalidate: 86400 },
  });
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};
