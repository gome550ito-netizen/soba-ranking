export type RankedShopInput = {
  averageScore: number;
  createdAt: number;
  updatedAt: number;
};

export type RankedShop<T> = {
  shop: T;
  rank: number;
};

export function sortAndRankShops<T extends RankedShopInput>(
  shops: readonly T[],
): RankedShop<T>[] {
  const sortedShops = [...shops].sort((a, b) => {
    if (a.averageScore !== b.averageScore) {
      return b.averageScore - a.averageScore;
    }
    if (a.updatedAt !== b.updatedAt) {
      return b.updatedAt - a.updatedAt;
    }
    return a.createdAt - b.createdAt;
  });

  return sortedShops.reduce<RankedShop<T>[]>((result, shop, index) => {
    const previous = result[index - 1];
    const rank = previous?.shop.averageScore === shop.averageScore
      ? previous.rank
      : index + 1;

    result.push({ shop, rank });
    return result;
  }, []);
}
