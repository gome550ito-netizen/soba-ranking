import { describe, expect, it } from "vitest";
import { sortAndRankShops } from "../ranking";

describe("sortAndRankShops", () => {
  it("点数順に並べ、同点は同順位にする", () => {
    const shops = [
      { name: "70点の店", averageScore: 70, createdAt: 4, updatedAt: 4 },
      { name: "80点の店B", averageScore: 80, createdAt: 3, updatedAt: 3 },
      { name: "100点の店", averageScore: 100, createdAt: 1, updatedAt: 1 },
      { name: "80点の店A", averageScore: 80, createdAt: 2, updatedAt: 2 },
    ];

    const result = sortAndRankShops(shops);

    expect(result.map(({ shop, rank }) => [shop.averageScore, rank])).toEqual([
      [100, 1],
      [80, 2],
      [80, 2],
      [70, 4],
    ]);
  });

  it("元の配列を変更しない", () => {
    const shops = [
      { name: "低い店", averageScore: 20, createdAt: 2, updatedAt: 2 },
      { name: "高い店", averageScore: 90, createdAt: 1, updatedAt: 1 },
    ];

    const result = sortAndRankShops(shops);

    expect(result[0]?.shop.name).toBe("高い店");
    expect(shops[0]?.name).toBe("低い店");
  });
});
