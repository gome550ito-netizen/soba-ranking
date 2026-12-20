import { useRef, useState } from "react";
import { calculateShopScore, sortAndRankMenus, sortAndRankShops } from "./ranking";
import "./App.css";

type Shop = {
  id: number;
  name: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
};

type Menu = {
  id: number;
  shopId: number;
  name: string;
  score: number | null;
  createdAt: number;
  updatedAt: number;
};

type ShopForm = {
  name: string;
  notes: string;
};

type MenuForm = {
  name: string;
  score: string;
};

type Page = "shops" | "menus";
type Modal = "closed" | "shop-form" | "menu-form" | "menu-detail";

const emptyShopForm: ShopForm = { name: "", notes: "" };
const emptyMenuForm: MenuForm = { name: "", score: "" };

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleString("ja-JP");
}

function getCurrentTimestamp() {
  return Date.now();
}

function App() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [page, setPage] = useState<Page>("shops");
  const [selectedShopId, setSelectedShopId] = useState<number | null>(null);
  const [modal, setModal] = useState<Modal>("closed");
  const [editingShopId, setEditingShopId] = useState<number | null>(null);
  const [editingMenuId, setEditingMenuId] = useState<number | null>(null);
  const [selectedMenuId, setSelectedMenuId] = useState<number | null>(null);
  const [shopForm, setShopForm] = useState<ShopForm>(emptyShopForm);
  const [menuForm, setMenuForm] = useState<MenuForm>(emptyMenuForm);
  const nextShopId = useRef(1);
  const nextMenuId = useRef(1);
  const shopRowRefs = useRef<Record<number, HTMLTableRowElement | null>>({});
  const menuRowRefs = useRef<Record<number, HTMLTableRowElement | null>>({});

  const selectedShop = shops.find((shop) => shop.id === selectedShopId);
  const editingShop = shops.find((shop) => shop.id === editingShopId);
  const editingMenu = menus.find((menu) => menu.id === editingMenuId);
  const selectedMenu = menus.find((menu) => menu.id === selectedMenuId);
  const selectedShopMenus = selectedShop
    ? menus.filter((menu) => menu.shopId === selectedShop.id)
    : [];
  const rankedShops = sortAndRankShops(shops.map((shop) => ({
    ...shop,
    ...calculateShopScore(menus.filter((menu) => menu.shopId === shop.id)),
  })));
  const rankedMenus = sortAndRankMenus(selectedShopMenus);

  const closeModal = () => {
    if (modal === "shop-form" && editingShop) {
      const hasChanges = shopForm.name !== editingShop.name || shopForm.notes !== editingShop.notes;
      if (hasChanges && !window.confirm("編集内容を破棄してもよろしいですか？")) return;
    }

    if (modal === "menu-form" && editingMenu) {
      const hasChanges =
        menuForm.name !== editingMenu.name ||
        menuForm.score !== (editingMenu.score === null ? "" : String(editingMenu.score));
      if (hasChanges && !window.confirm("編集内容を破棄してもよろしいですか？")) return;
    }

    setModal("closed");
    setEditingShopId(null);
    setEditingMenuId(null);
    setSelectedMenuId(null);
    setShopForm(emptyShopForm);
    setMenuForm(emptyMenuForm);
  };

  const openShopForm = (shop?: Shop) => {
    setEditingShopId(shop?.id ?? null);
    setShopForm(shop ? { name: shop.name, notes: shop.notes } : emptyShopForm);
    setModal("shop-form");
  };

  const saveShop = () => {
    const name = shopForm.name.trim();
    if (!name) {
      window.alert("ショップ名を入力してください。");
      return;
    }
    if (shops.some((shop) => shop.name === name && shop.id !== editingShopId)) {
      window.alert("同じショップ名は登録済みです。");
      return;
    }

    const now = getCurrentTimestamp();
    if (editingShop) {
      const updatedShop = { ...editingShop, name, notes: shopForm.notes.trim(), updatedAt: now };
      setShops((currentShops) =>
        currentShops.map((shop) => shop.id === editingShop.id ? updatedShop : shop),
      );
      setModal("closed");
      setEditingShopId(null);
      requestAnimationFrame(() => shopRowRefs.current[updatedShop.id]?.scrollIntoView({ block: "center" }));
      return;
    }

    const newShop: Shop = {
      id: nextShopId.current,
      name,
      notes: shopForm.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };
    nextShopId.current += 1;
    setShops((currentShops) => [...currentShops, newShop]);
    setModal("closed");
    setShopForm(emptyShopForm);
    requestAnimationFrame(() => shopRowRefs.current[newShop.id]?.scrollIntoView({ block: "center" }));
  };

  const deleteShop = (shop: Shop) => {
    if (!window.confirm(`「${shop.name}」と登録済みメニューを削除してもよろしいですか？`)) return;
    setShops((currentShops) => currentShops.filter((currentShop) => currentShop.id !== shop.id));
    setMenus((currentMenus) => currentMenus.filter((menu) => menu.shopId !== shop.id));
  };

  const openMenuPage = (shop: Shop) => {
    setSelectedShopId(shop.id);
    setPage("menus");
  };

  const openMenuForm = (menu?: Menu) => {
    if (!selectedShop) return;
    setEditingMenuId(menu?.id ?? null);
    setMenuForm(menu
      ? { name: menu.name, score: menu.score === null ? "" : String(menu.score) }
      : emptyMenuForm);
    setModal("menu-form");
  };

  const saveMenu = () => {
    if (!selectedShop) return;
    const name = menuForm.name.trim();
    if (!name) {
      window.alert("メニュー名を入力してください。");
      return;
    }

    let score: number | null = null;
    if (menuForm.score !== "") {
      const enteredScore = Number(menuForm.score);
      if (!Number.isInteger(enteredScore) || enteredScore < 0 || enteredScore > 100) {
        window.alert("点数は0〜100の整数で入力してください。");
        return;
      }
      score = enteredScore;
    }

    const now = getCurrentTimestamp();
    let savedMenu: Menu;
    if (editingMenu) {
      savedMenu = { ...editingMenu, name, score, updatedAt: now };
      setMenus((currentMenus) =>
        currentMenus.map((menu) => menu.id === editingMenu.id ? savedMenu : menu),
      );
      setEditingMenuId(null);
    } else {
      savedMenu = {
        id: nextMenuId.current,
        shopId: selectedShop.id,
        name,
        score,
        createdAt: now,
        updatedAt: now,
      };
      nextMenuId.current += 1;
      setMenus((currentMenus) => [...currentMenus, savedMenu]);
    }

    setShops((currentShops) =>
      currentShops.map((shop) => shop.id === selectedShop.id ? { ...shop, updatedAt: now } : shop),
    );
    setModal("closed");
    setMenuForm(emptyMenuForm);
    requestAnimationFrame(() => menuRowRefs.current[savedMenu.id]?.scrollIntoView({ block: "center" }));
  };

  const deleteMenu = (menu: Menu) => {
    if (!window.confirm(`「${menu.name}」を削除してもよろしいですか？`)) return;
    const now = getCurrentTimestamp();
    setMenus((currentMenus) => currentMenus.filter((currentMenu) => currentMenu.id !== menu.id));
    setShops((currentShops) =>
      currentShops.map((shop) => shop.id === menu.shopId ? { ...shop, updatedAt: now } : shop),
    );
  };

  const showMenuDetails = (menu: Menu) => {
    setSelectedMenuId(menu.id);
    setModal("menu-detail");
  };

  const backToShops = () => {
    setPage("shops");
    setSelectedShopId(null);
  };

  const shopStats = selectedShop
    ? calculateShopScore(selectedShopMenus)
    : { averageScore: null, scoredMenuCount: 0 };

  return (
    <main className="ranking-app">
      <header className="page-header">
        <p className="eyebrow">SHOP RANKING</p>
        {page === "shops" ? (
          <>
            <h1>ショップランキング</h1>
            <p className="page-description">お気に入りのショップを登録して、ランキングにしましょう。</p>
          </>
        ) : (
          <>
            <button className="back-button" onClick={backToShops}>← ショップ一覧へ戻る</button>
            <h1>{selectedShop?.name} メニューランキング</h1>
          </>
        )}
      </header>

      {page === "shops" ? (
        <section className="ranking-section" aria-label="ショップ一覧">
          <div className="section-heading">
            <div>
              <h2>ショップ一覧</h2>
              <p>{shops.length}件のショップ</p>
            </div>
            <button className="primary-button" onClick={() => openShopForm()}>ショップ登録</button>
          </div>

          {shops.length === 0 ? (
            <div className="empty-state">
              <p>ショップはまだ登録されていません。</p>
              <p>「ショップ登録」から最初のショップを登録してください。</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="shop-table">
                <thead>
                  <tr>
                    <th scope="col">順位</th>
                    <th scope="col">ショップ名</th>
                    <th scope="col">平均点</th>
                    <th scope="col">メニュー登録数</th>
                    <th scope="col">備考</th>
                    <th scope="col">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {rankedShops.map(({ item: shop, rank }) => {
                    const stats = calculateShopScore(menus.filter((menu) => menu.shopId === shop.id));
                    return (
                      <tr
                        key={shop.id}
                        ref={(element) => { shopRowRefs.current[shop.id] = element; }}
                      >
                        <td>{rank === null ? "-" : `${rank}位`}</td>
                        <th scope="row">{shop.name}</th>
                        <td>{stats.averageScore ?? "-"}</td>
                        <td>{stats.scoredMenuCount === 0 ? "-" : stats.scoredMenuCount}</td>
                        <td className="notes-cell">{shop.notes || "-"}</td>
                        <td className="shop-actions">
                          <button className="table-button" aria-label={`${shop.name}のメニュー`} onClick={() => openMenuPage(shop)}>メニュー</button>
                          <button className="table-button" aria-label={`${shop.name}を編集`} onClick={() => openShopForm(shop)}>編集</button>
                          <button className="table-button danger-button" aria-label={`${shop.name}を削除`} onClick={() => deleteShop(shop)}>削除</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : selectedShop ? (
        <>
          <section className="shop-summary" aria-label="ショップ情報">
            <dl>
              <div><dt>平均点</dt><dd>{shopStats.averageScore ?? "-"}</dd></div>
              <div><dt>メニュー登録数</dt><dd>{shopStats.scoredMenuCount === 0 ? "-" : shopStats.scoredMenuCount}</dd></div>
              <div><dt>備考</dt><dd>{selectedShop.notes || "-"}</dd></div>
              <div><dt>作成日時</dt><dd>{formatDate(selectedShop.createdAt)}</dd></div>
              <div><dt>更新日時</dt><dd>{formatDate(selectedShop.updatedAt)}</dd></div>
            </dl>
          </section>
          <section className="ranking-section" aria-label="メニュー一覧">
            <div className="section-heading">
              <div>
                <h2>メニュー一覧</h2>
                <p>{selectedShopMenus.length}件のメニュー</p>
              </div>
              <button className="primary-button" onClick={() => openMenuForm()}>メニュー登録</button>
            </div>

            {selectedShopMenus.length === 0 ? (
              <div className="empty-state">
                <p>メニューはまだ登録されていません。</p>
                <p>「メニュー登録」から最初のメニューを登録してください。</p>
              </div>
            ) : (
              <div className="table-scroll">
                <table className="shop-table">
                  <thead>
                    <tr>
                      <th scope="col">順位</th>
                      <th scope="col">メニュー名</th>
                      <th scope="col">点数</th>
                      <th scope="col">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankedMenus.map(({ item: menu, rank }) => (
                      <tr
                        key={menu.id}
                        ref={(element) => { menuRowRefs.current[menu.id] = element; }}
                      >
                        <td>{rank === null ? "-" : `${rank}位`}</td>
                        <th scope="row">{menu.name}</th>
                        <td>{menu.score ?? "-"}</td>
                        <td className="shop-actions">
                          <button className="table-button" aria-label={`${menu.name}の詳細`} onClick={() => showMenuDetails(menu)}>詳細</button>
                          <button className="table-button" aria-label={`${menu.name}を編集`} onClick={() => openMenuForm(menu)}>編集</button>
                          <button className="table-button danger-button" aria-label={`${menu.name}を削除`} onClick={() => deleteMenu(menu)}>削除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}

      {modal === "shop-form" && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <section className="shop-modal" role="dialog" aria-modal="true" aria-labelledby="shop-modal-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editingShop ? "EDIT SHOP" : "NEW SHOP"}</p>
                <h2 id="shop-modal-title">{editingShop ? "ショップ編集" : "ショップ登録"}</h2>
              </div>
              <button className="close-button" aria-label="閉じる" onClick={closeModal}>×</button>
            </div>
            <label className="form-field">
              <span>ショップ名 <span className="required-label">必須</span></span>
              <input
                autoFocus
                type="text"
                list="registered-shop-names"
                value={shopForm.name}
                onChange={(event) => setShopForm({ ...shopForm, name: event.target.value })}
                placeholder="ショップ名を入力"
                maxLength={100}
              />
              <datalist id="registered-shop-names">
                {shops.map((shop) => <option key={shop.id} value={shop.name} />)}
              </datalist>
            </label>
            <label className="form-field">
              <span>備考 <span className="field-hint">任意</span></span>
              <textarea
                value={shopForm.notes}
                onChange={(event) => setShopForm({ ...shopForm, notes: event.target.value })}
                placeholder="ショップについてのメモ"
                rows={4}
              />
            </label>
            <div className="modal-actions">
              <button className="secondary-button" onClick={closeModal}>キャンセル</button>
              <button className="primary-button" onClick={saveShop}>{editingShop ? "変更を保存" : "登録する"}</button>
            </div>
          </section>
        </div>
      )}

      {modal === "menu-form" && selectedShop && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <section className="shop-modal" role="dialog" aria-modal="true" aria-labelledby="menu-modal-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editingMenu ? "EDIT MENU" : "NEW MENU"}</p>
                <h2 id="menu-modal-title">{editingMenu ? "メニュー編集" : "メニュー登録"}</h2>
              </div>
              <button className="close-button" aria-label="閉じる" onClick={closeModal}>×</button>
            </div>
            <label className="form-field">
              <span>メニュー名 <span className="required-label">必須</span></span>
              <input
                autoFocus
                type="text"
                list="registered-menu-names"
                value={menuForm.name}
                onChange={(event) => setMenuForm({ ...menuForm, name: event.target.value })}
                placeholder="メニュー名を入力"
                maxLength={100}
              />
              <datalist id="registered-menu-names">
                {selectedShopMenus.map((menu) => <option key={menu.id} value={menu.name} />)}
              </datalist>
            </label>
            <label className="form-field">
              <span>点数 <span className="field-hint">0〜100点・未入力可</span></span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={menuForm.score}
                onChange={(event) => setMenuForm({ ...menuForm, score: event.target.value })}
                placeholder="未入力の場合は点数なし"
              />
            </label>
            <div className="modal-actions">
              <button className="secondary-button" onClick={closeModal}>キャンセル</button>
              <button className="primary-button" onClick={saveMenu}>{editingMenu ? "変更を保存" : "登録する"}</button>
            </div>
          </section>
        </div>
      )}

      {modal === "menu-detail" && selectedMenu && selectedShop && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeModal();
        }}>
          <section className="shop-modal" role="dialog" aria-modal="true" aria-labelledby="menu-detail-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow">MENU DETAILS</p>
                <h2 id="menu-detail-title">メニュー詳細</h2>
              </div>
              <button className="close-button" aria-label="閉じる" onClick={closeModal}>×</button>
            </div>
            <dl className="detail-list">
              <div><dt>ショップ名</dt><dd>{selectedShop.name}</dd></div>
              <div><dt>メニュー名</dt><dd>{selectedMenu.name}</dd></div>
              <div><dt>点数</dt><dd>{selectedMenu.score ?? "-"}</dd></div>
              <div><dt>作成日時</dt><dd>{formatDate(selectedMenu.createdAt)}</dd></div>
              <div><dt>更新日時</dt><dd>{formatDate(selectedMenu.updatedAt)}</dd></div>
            </dl>
            <div className="modal-actions">
              <button className="primary-button" onClick={closeModal}>閉じる</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
