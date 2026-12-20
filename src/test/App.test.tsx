import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

async function registerShop(
  user: ReturnType<typeof userEvent.setup>,
  name: string,
  score: string,
) {
  await user.click(screen.getByRole("button", { name: "ショップ登録" }));
  await user.type(screen.getByLabelText(/ショップ名/), name);
  await user.type(screen.getByLabelText(/平均点/), score);
  await user.click(screen.getByRole("button", { name: "登録する" }));
}

describe("ショップ画面", () => {
  beforeEach(() => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(window, "alert").mockImplementation(() => undefined);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("新規ショップを確認ダイアログなしで登録する", async () => {
    const user = userEvent.setup();
    render(<App />);

    await registerShop(user, "駅前そば", "85");

    expect(screen.getByRole("row", { name: /駅前そば/ })).toBeInTheDocument();
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it("登録済みのショップ名を入力候補に表示する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば", "85");

    await user.click(screen.getByRole("button", { name: "ショップ登録" }));

    expect(
      document.querySelector('#registered-shop-names option[value="駅前そば"]'),
    ).toBeInTheDocument();
  });

  it("同じショップ名の重複登録を防ぐ", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば", "85");

    await user.click(screen.getByRole("button", { name: "ショップ登録" }));
    await user.type(screen.getByLabelText(/ショップ名/), "駅前そば");
    await user.type(screen.getByLabelText(/平均点/), "90");
    await user.click(screen.getByRole("button", { name: "登録する" }));

    expect(window.alert).toHaveBeenCalledWith("同じショップ名は登録済みです。");
    expect(screen.getAllByRole("row", { name: /駅前そば/ })).toHaveLength(1);
  });

  it("編集をキャンセルすると、変更破棄を確認する", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば", "85");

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
    await registerShop(user, "駅前そば", "85");

    await user.click(screen.getByRole("button", { name: "駅前そばを編集" }));
    const scoreInput = screen.getByLabelText(/平均点/);
    await user.clear(scoreInput);
    await user.type(scoreInput, "92");
    await user.click(screen.getByRole("button", { name: "変更を保存" }));

    expect(screen.getByRole("row", { name: /駅前そば.*92/ })).toBeInTheDocument();
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it("削除を確認し、キャンセルまたは確定できる", async () => {
    const user = userEvent.setup();
    render(<App />);
    await registerShop(user, "駅前そば", "85");

    vi.mocked(window.confirm).mockReturnValue(false);
    await user.click(screen.getByRole("button", { name: "駅前そばを削除" }));
    expect(screen.getByRole("row", { name: /駅前そば/ })).toBeInTheDocument();

    vi.mocked(window.confirm).mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "駅前そばを削除" }));
    expect(screen.queryByRole("row", { name: /駅前そば/ })).not.toBeInTheDocument();
  });
});
