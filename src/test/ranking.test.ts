import { describe, expect, it } from "vitest";
import { calculateShopScore, sortAndRankMenus, sortAndRankShops } from "../ranking";

describe("ショップランキング", () => {
  it("点数順に並べ、同点は同順位にする", () => {
    const shops = [
      { name: "70点の店", averageScore: 70, createdAt: 4, updatedAt: 4 },
      { name: "80点の店B", averageScore: 80, createdAt: 3, updatedAt: 3 },
      { name: "100点の店", averageScore: 100, createdAt: 1, updatedAt: 1 },
      { name: "80点の店A", averageScore: 80, createdAt: 2, updatedAt: 2 },
    ];

    const result = sortAndRankShops(shops);

    expect(result.map(({ item, rank }) => [item.averageScore, rank])).toEqual([
      [100, 1],
      [80, 2],
      [80, 2],
      [70, 4],
    ]);
  });

  it("点数なしのショップを最下位にし、作成日時順に並べる", () => {
    const shops = [
      { name: "後の店", averageScore: null, createdAt: 3, updatedAt: 3 },
      { name: "点数あり", averageScore: 50, createdAt: 1, updatedAt: 1 },
      { name: "先の店", averageScore: null, createdAt: 2, updatedAt: 2 },
    ];

    const result = sortAndRankShops(shops);

    expect(result.map(({ item, rank }) => [item.name, rank])).toEqual([
      ["点数あり", 1],
      ["先の店", null],
      ["後の店", null],
    ]);
  });

  it("元の配列を変更しない", () => {
    const shops = [
      { name: "低い店", averageScore: 20, createdAt: 2, updatedAt: 2 },
      { name: "高い店", averageScore: 90, createdAt: 1, updatedAt: 1 },
    ];

    const result = sortAndRankShops(shops);

    expect(result[0]?.item.name).toBe("高い店");
    expect(shops[0]?.name).toBe("低い店");
  });
});

describe("メニューランキングとショップ平均点", () => {
  it("点数降順に同順位を付け、点数なしを最後に作成日時順で並べる", () => {
    const menus = [
      { name: "点数なし後", score: null, createdAt: 6, updatedAt: 6 },
      { name: "70点", score: 70, createdAt: 4, updatedAt: 4 },
      { name: "80点B", score: 80, createdAt: 3, updatedAt: 3 },
      { name: "100点", score: 100, createdAt: 1, updatedAt: 1 },
      { name: "80点A", score: 80, createdAt: 2, updatedAt: 2 },
      { name: "点数なし先", score: null, createdAt: 5, updatedAt: 5 },
    ];

    const result = sortAndRankMenus(menus);

    expect(result.map(({ item, rank }) => [item.name, rank])).toEqual([
      ["100点", 1],
      ["80点B", 2],
      ["80点A", 2],
      ["70点", 4],
      ["点数なし先", null],
      ["点数なし後", null],
    ]);
  });

  it("点数入力済みメニューだけで平均を計算し、四捨五入する", () => {
    expect(calculateShopScore([
      { score: 100 },
      { score: 80 },
      { score: 80 },
      { score: 70 },
      { score: null },
    ])).toEqual({ averageScore: 83, scoredMenuCount: 4 });
  });

  it("点数入力済みメニューがなければ平均点をnullにする", () => {
    expect(calculateShopScore([{ score: null }])).toEqual({
      averageScore: null,
      scoredMenuCount: 0,
    });
  });
});
