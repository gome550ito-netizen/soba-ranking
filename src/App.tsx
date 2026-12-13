import { useState } from "react";

type ShopScore = {
  name: string;
  score: number;
};

function App(){
  const [shopName, setShopName] = useState("");
  const [score, setScore] = useState("");
  const [ranking, setRanking] = useState<ShopScore[]>([]);

  const register = () => {
    const point = Number(score);

    const existing = ranking.find(
      (item) => item.name === shopName
    );

    if (existing) {
      const updated = ranking.map((item) =>
        item.name === shopName
          ? {
              ...item,
              score: item.score + point,
            }
          : item
      );

      setRanking(updated);
    } else {
      setRanking([
        ...ranking,
        {
          name: shopName,
          score: point,
        },
      ]);
    }

    setShopName("");
    setScore("");
  };

  return (
    <div>
      <h1>立ち食いそばランキング</h1>

      <div>
        <input
          type="text"
          value={shopName}
          placeholder="店名"
          onChange={(e) => setShopName(e.target.value)}
        />

        <input
          type="number"
          min="0"
          max="100"
          value={score}
          placeholder="点数"
          onChange={(e) => setScore(e.target.value)}
        />

        <button onClick={register}>
          登録
        </button>

      </div>

      <hr />

      <table>
        <tbody>
          {[...ranking]
            .sort((a, b) => b.score - a.score)
            .map((item, index) => (
              <tr key={item.name}>
                <td>{index + 1}位</td>
                <td>{item.name}</td>
                <td>{item.score}</td>
              </tr>
            ))}
        </tbody>
      </table>

    </div>
  );
}

export default App;
