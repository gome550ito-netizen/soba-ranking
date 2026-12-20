import { useRef, useState } from "react";
import { sortAndRankShops } from "./ranking";
import "./App.css";

type Shop = {
  id: number;
  name: string;
  averageScore: number;
  notes: string;
  createdAt: number;
  updatedAt: number;
};

type ShopForm = {
  name: string;
  averageScore: string;
  notes: string;
};

const emptyForm: ShopForm = {
  name: "",
  averageScore: "",
  notes: "",
};

function App() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShopId, setEditingShopId] = useState<number | null>(null);
  const [form, setForm] = useState<ShopForm>(emptyForm);
  const nextId = useRef(1);
  const rowRefs = useRef<Record<number, HTMLTableRowElement | null>>({});

  const editingShop = shops.find((shop) => shop.id === editingShopId);
  const rankedShops = sortAndRankShops(shops);

  const openRegistrationModal = () => {
    setEditingShopId(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (shop: Shop) => {
    setEditingShopId(shop.id);
    setForm({
      name: shop.name,
      averageScore: String(shop.averageScore),
      notes: shop.notes,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (editingShop) {
      const hasChanges =
        form.name !== editingShop.name ||
        form.averageScore !== String(editingShop.averageScore) ||
        form.notes !== editingShop.notes;

      if (hasChanges && !window.confirm("編集内容を破棄してもよろしいですか？")) {
        return;
      }
    }

    setForm(emptyForm);
    setEditingShopId(null);
    setIsModalOpen(false);
  };

  const saveShop = () => {
    const name = form.name.trim();
    const averageScore = Number(form.averageScore);

    if (!name) {
      window.alert("ショップ名を入力してください。");
      return;
    }

    if (
      form.averageScore === "" ||
      !Number.isInteger(averageScore) ||
      averageScore < 0 ||
      averageScore > 100
    ) {
      window.alert("平均点は0〜100の整数で入力してください。");
      return;
    }

    if (shops.some((shop) => shop.name === name && shop.id !== editingShopId)) {
      window.alert("同じショップ名は登録済みです。");
      return;
    }

    const now = Date.now();

    if (editingShop) {
      const updatedShop: Shop = {
        ...editingShop,
        name,
        averageScore,
        notes: form.notes.trim(),
        updatedAt: now,
      };

      setShops((currentShops) =>
        currentShops.map((shop) => shop.id === editingShop.id ? updatedShop : shop),
      );
      setForm(emptyForm);
      setEditingShopId(null);
      setIsModalOpen(false);
      requestAnimationFrame(() => rowRefs.current[updatedShop.id]?.scrollIntoView({ block: "center" }));
      return;
    }

    const newShop: Shop = {
      id: nextId.current,
      name,
      averageScore,
      notes: form.notes.trim(),
      createdAt: now,
      updatedAt: now,
    };

    nextId.current += 1;
    setShops((currentShops) => [...currentShops, newShop]);
    setForm(emptyForm);
    setIsModalOpen(false);
    requestAnimationFrame(() => rowRefs.current[newShop.id]?.scrollIntoView({ block: "center" }));
  };

  const deleteShop = (shop: Shop) => {
    if (!window.confirm(`「${shop.name}」を削除してもよろしいですか？`)) {
      return;
    }

    setShops((currentShops) => currentShops.filter((currentShop) => currentShop.id !== shop.id));
  };

  return (
    <main className="ranking-app">
      <header className="page-header">
        <p className="eyebrow">SHOP RANKING</p>
        <h1>ショップランキング</h1>
        <p className="page-description">お気に入りのショップを登録して、ランキングにしましょう。</p>
      </header>

      <section className="ranking-section" aria-label="ショップ一覧">
        <div className="section-heading">
          <div>
            <h2>ショップ一覧</h2>
            <p>{shops.length}件のショップ</p>
          </div>
          <button className="primary-button" onClick={openRegistrationModal}>
            ショップ登録
          </button>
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
                {rankedShops.map(({ shop, rank }) => (
                  <tr
                    key={shop.id}
                    ref={(element) => {
                      rowRefs.current[shop.id] = element;
                    }}
                  >
                    <td>{rank}位</td>
                    <th scope="row">{shop.name}</th>
                    <td>{shop.averageScore}</td>
                    <td>-</td>
                    <td className="notes-cell">{shop.notes || "-"}</td>
                    <td className="shop-actions">
                      <button
                        className="table-button"
                        aria-label={`${shop.name}を編集`}
                        onClick={() => openEditModal(shop)}
                      >
                        編集
                      </button>
                      <button
                        className="table-button danger-button"
                        aria-label={`${shop.name}を削除`}
                        onClick={() => deleteShop(shop)}
                      >
                        削除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className="shop-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-modal-title"
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">{editingShop ? "EDIT SHOP" : "NEW SHOP"}</p>
                <h2 id="shop-modal-title">{editingShop ? "ショップ編集" : "ショップ登録"}</h2>
              </div>
              <button className="close-button" aria-label="閉じる" onClick={closeModal}>
                ×
              </button>
            </div>

            <label className="form-field">
              <span>ショップ名 <span className="required-label">必須</span></span>
              <input
                autoFocus
                type="text"
                list="registered-shop-names"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="ショップ名を入力"
                maxLength={100}
              />
              <datalist id="registered-shop-names">
                {shops.map((shop) => <option key={shop.id} value={shop.name} />)}
              </datalist>
            </label>

            <label className="form-field">
              <span>平均点 <span className="field-hint">0〜100点</span></span>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={form.averageScore}
                onChange={(event) => setForm({ ...form, averageScore: event.target.value })}
                placeholder="例：80"
              />
            </label>

            <label className="form-field">
              <span>備考 <span className="field-hint">任意</span></span>
              <textarea
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                placeholder="ショップについてのメモ"
                rows={4}
              />
            </label>

            <div className="modal-actions">
              <button className="secondary-button" onClick={closeModal}>キャンセル</button>
              <button className="primary-button" onClick={saveShop}>
                {editingShop ? "変更を保存" : "登録する"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

export default App;
