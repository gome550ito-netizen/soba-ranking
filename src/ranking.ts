export type RankedShopInput = {
  averageScore: number | null;
  createdAt: number;
  updatedAt: number;
};

export type RankedMenuInput = {
  score: number | null;
  createdAt: number;
  updatedAt: number;
};

export type RankedItem<T> = {
  item: T;
  rank: number | null;
};

export function calculateShopScore(menus: readonly { score: number | null }[]) {
  const scoredMenus = menus.filter(
    (menu): menu is { score: number } => menu.score !== null,
  );
  const totalScore = scoredMenus.reduce((total, menu) => total + menu.score, 0);

  return {
    averageScore: scoredMenus.length === 0
      ? null
      : Math.round(totalScore / scoredMenus.length),
    scoredMenuCount: scoredMenus.length,
  };
}

export function sortAndRankShops<T extends RankedShopInput>(
  shops: readonly T[],
): RankedItem<T>[] {
  const sortedShops = [...shops].sort((a, b) => {
    if (a.averageScore === null && b.averageScore === null) {
      return a.createdAt - b.createdAt;
    }
    if (a.averageScore === null) return 1;
    if (b.averageScore === null) return -1;
    if (a.averageScore !== b.averageScore) {
      return b.averageScore - a.averageScore;
    }
    if (a.updatedAt !== b.updatedAt) {
      return b.updatedAt - a.updatedAt;
    }
    return a.createdAt - b.createdAt;
  });

  return sortedShops.reduce<RankedItem<T>[]>((result, shop, index) => {
    const previous = result[index - 1];
    const rank = shop.averageScore === null
      ? null
      : previous?.item.averageScore === shop.averageScore
        ? previous.rank
        : index + 1;

    result.push({ item: shop, rank });
    return result;
  }, []);
}

export function sortAndRankMenus<T extends RankedMenuInput>(
  menus: readonly T[],
): RankedItem<T>[] {
  const sortedMenus = [...menus].sort((a, b) => {
    if (a.score === null && b.score === null) {
      return a.createdAt - b.createdAt;
    }
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    if (a.score !== b.score) return b.score - a.score;
    return b.updatedAt - a.updatedAt;
  });

  return sortedMenus.reduce<RankedItem<T>[]>((result, menu, index) => {
    const previous = result[index - 1];
    const rank = menu.score === null
      ? null
      : previous?.item.score === menu.score
        ? previous.rank
        : index + 1;

    result.push({ item: menu, rank });
    return result;
  }, []);
}
