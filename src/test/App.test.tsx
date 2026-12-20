import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

async function registerShop(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole("button", { name: "ショップ登録" }));
  await user.type(screen.getByLabelText(/ショップ名/), name);
  await user.click(screen.getByRole("button", { name: "登録する" }));
}

async function openMenuPage(user: ReturnType<typeof userEvent.setup>, shopName: string) {
  await user.click(screen.getByRole("button", { name: `${shopName}のメニュー` }));
}

async function registerMenu(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  score?: string,
) {
  await user.click(screen.getByRole("button", { name: "メニュー登録" }));
  await user.type(screen.getByLabelText(/メニュー名/), name);
  if (score !== undefined) {
    await user.type(screen.getByLabelText(/点数/), score);
  }
  await user.click(screen.getByRole("button", { name: "登録する" }));
}

describe("ショップとメニュー画面", () => {
  beforeEach(() => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(window, "alert").mockImplementation(() => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("ショップを確認ダイアログなしで登録し、登録済み名を候補に表示する", async () => {
    const user = userEvent.setup();
    render(<App />);

    await registerShop(user, "駅前そば");
    expect(screen.getByRole("row", { name: /駅前そば/ })).toBeInTheDocument();
    expect(window.confirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "ショップ登録" }));
    expect(
      document.querySelector('#registered-shop-names option[value="駅前そば"]'),
    ).toBeInTheDocument();
  });

  it("同じショップ名の重複登録を防ぐ", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");

    await user.click(screen.getByRole("button", { name: "ショップ登録" }));
    await user.type(screen.getByLabelText(/ショップ名/), "駅前そば");
    await user.click(screen.getByRole("button", { name: "登録する" }));

    expect(window.alert).toHaveBeenCalledWith("同じショップ名は登録済みです。");
    expect(screen.getAllByRole("row", { name: /駅前そば/ })).toHaveLength(1);
  });

  it("ショップ編集をキャンセルすると、変更破棄を確認する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");

    await user.click(screen.getByRole("button", { name: "駅前そばを編集" }));
    const nameInput = screen.getByLabelText(/ショップ名/);
    await user.clear(nameInput);
    await user.type(nameInput, "新しい店名");

    vi.mocked(window.confirm).mockReturnValue(false);
    await user.click(screen.getByRole("button", { name: "キャンセル" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "キャンセル" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("row", { name: /駅前そば/ })).toBeInTheDocument();
  });

  it("ショップを編集して保存する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");

    await user.click(screen.getByRole("button", { name: "駅前そばを編集" }));
    await user.type(screen.getByLabelText(/備考/), "駅の近く");
    await user.click(screen.getByRole("button", { name: "変更を保存" }));

    expect(screen.getByRole("row", { name: /駅前そば.*駅の近く/ })).toBeInTheDocument();
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it("ショップ削除を確認し、キャンセルまたは確定できる", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");

    vi.mocked(window.confirm).mockReturnValue(false);
    await user.click(screen.getByRole("button", { name: "駅前そばを削除" }));
    expect(screen.getByRole("row", { name: /駅前そば/ })).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "駅前そばを削除" }));
    expect(screen.queryByRole("row", { name: /駅前そば/ })).not.toBeInTheDocument();
  });

  it("点数の平均を四捨五入し、メニューを同順位で表示する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");
    await openMenuPage(user, "駅前そば");

    await registerMenu(user, "天ぷらそば", "100");
    await registerMenu(user, "きつねそば", "80");
    await registerMenu(user, "月見そば", "80");
    await registerMenu(user, "わかめそば", "70");
    await registerMenu(user, "かけそば");

    await user.click(screen.getByRole("button", { name: /ショップ一覧へ戻る/ }));
    const shopRow = screen.getByRole("row", { name: /駅前そば/ });
    expect(within(shopRow).getByText("83")).toBeInTheDocument();
    expect(within(shopRow).getByText("4")).toBeInTheDocument();

    await openMenuPage(user, "駅前そば");
    const tempuraRow = screen.getByRole("row", { name: /天ぷらそば/ });
    const foxRow = screen.getByRole("row", { name: /きつねそば/ });
    const moonRow = screen.getByRole("row", { name: /月見そば/ });
    const wakameRow = screen.getByRole("row", { name: /わかめそば/ });
    const kakeRow = screen.getByRole("row", { name: /かけそば/ });

    expect(within(tempuraRow).getByText("1位")).toBeInTheDocument();
    expect(within(foxRow).getByText("2位")).toBeInTheDocument();
    expect(within(moonRow).getByText("2位")).toBeInTheDocument();
    expect(within(wakameRow).getByText("4位")).toBeInTheDocument();
    expect(within(kakeRow).getAllByText("-")).toHaveLength(2);
  });

  it("メニュー登録済み名を候補に表示し、点数なしも登録できる", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");
    await openMenuPage(user, "駅前そば");
    await registerMenu(user, "かけそば");

    await user.click(screen.getByRole("button", { name: "メニュー登録" }));
    expect(
      document.querySelector('#registered-menu-names option[value="かけそば"]'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/点数/)).toHaveValue(null);
  });

  it("メニュー詳細を表示する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");
    await openMenuPage(user, "駅前そば");
    await registerMenu(user, "天ぷらそば", "90");

    await user.click(screen.getByRole("button", { name: "天ぷらそばの詳細" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("駅前そば");
    expect(screen.getByRole("dialog")).toHaveTextContent("天ぷらそば");
    expect(screen.getByRole("dialog")).toHaveTextContent("90");
    expect(screen.getByRole("dialog")).toHaveTextContent("作成日時");
    expect(screen.getByRole("dialog")).toHaveTextContent("更新日時");
  });

  it("メニュー編集後に平均点を再計算する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");
    await openMenuPage(user, "駅前そば");
    await registerMenu(user, "天ぷらそば", "80");

    await user.click(screen.getByRole("button", { name: "天ぷらそばを編集" }));
    const scoreInput = screen.getByLabelText(/点数/);
    await user.clear(scoreInput);
    await user.type(scoreInput, "100");
    await user.click(screen.getByRole("button", { name: "変更を保存" }));

    await user.click(screen.getByRole("button", { name: /ショップ一覧へ戻る/ }));
    expect(within(screen.getByRole("row", { name: /駅前そば/ })).getByText("100")).toBeInTheDocument();
  });

  it("メニュー削除時に確認し、平均点を再計算する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば");
    await openMenuPage(user, "駅前そば");
    await registerMenu(user, "天ぷらそば", "100");
    await registerMenu(user, "きつねそば", "80");

    vi.mocked(window.confirm).mockReturnValue(false);
    await user.click(screen.getByRole("button", { name: "天ぷらそばを削除" }));
    expect(screen.getByRole("row", { name: /天ぷらそば/ })).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "天ぷらそばを削除" }));
    expect(screen.queryByRole("row", { name: /天ぷらそば/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /ショップ一覧へ戻る/ }));
    expect(within(screen.getByRole("row", { name: /駅前そば/ })).getByText("80")).toBeInTheDocument();
  });
});
