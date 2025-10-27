import { useState, useEffect } from "react";
import "./App.css"; // Միացրու CSS-ը այստեղ

export default function App() {
  const [parcels, setParcels] = useState(localStorage.getItem("parcels") || "");
  const [locations, setLocations] = useState(localStorage.getItem("locations") || "");
  const [combined, setCombined] = useState(
    JSON.parse(localStorage.getItem("combined") || "[]")
  );

  // 🔒 Պահպանում է localStorage-ում ամեն փոփոխություն
  useEffect(() => {
    localStorage.setItem("parcels", parcels);
    localStorage.setItem("locations", locations);
    localStorage.setItem("combined", JSON.stringify(combined));
  }, [parcels, locations, combined]);

  // ⚙️ Համադրում և դասավորում ըստ դարակի (այբբենական)
  const combineAndSort = () => {
    const parcelArr = parcels
      .split(",")
      .map(x => x.trim())
      .filter(Boolean);
    const locationArr = locations
      .split(",")
      .map(x => x.trim())
      .filter(Boolean);

    const result = parcelArr.map((parcel, i) => ({
      parcel,
      location: locationArr[i] || "❌ Չկա տվյալ",
      found: true,
    }));

    result.sort((a, b) => a.location.localeCompare(b.location));
    setCombined(result);
  };

  // 🚫 Նշում է, որ ապրանքը չի գտնվել կամ գտնվել է
  const toggleFound = (index) => {
    const updated = combined.map((item, i) =>
      i === index ? { ...item, found: !item.found } : item
    );
    setCombined(updated);
  };

  // 🔁 Վերականգնում է բոլոր դաշտերը
  const resetAll = () => {
    if (window.confirm("Վստա՞հ ես, որ ուզում ես մաքրել ամեն ինչ։")) {
      setParcels("");
      setLocations("");
      setCombined([]);
      localStorage.clear();
    }
  };

  return (
    <>
      <header>📦 Դարակների դասավորիչ համակարգ</header>

      <div className="container">
        <div className="controls">
          <textarea
            placeholder="📦 Parcel ID-ները (օր. A-14-Head, B-12-Body...)"
            value={parcels}
            onChange={(e) => setParcels(e.target.value)}
          />
          <textarea
            placeholder="📍 Տեղադրություններ (օր. Shelf 1, Shelf 2...)"
            value={locations}
            onChange={(e) => setLocations(e.target.value)}
          />
        </div>

        <div className="controls">
          <button onClick={combineAndSort}>Համադրել և դասավորել</button>
          <button onClick={resetAll} className="secondary">🔄 Մաքրել ամեն ինչ</button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Դարակ</th>
              <th>Ապրանքի ID</th>
              <th>Գործողություն</th>
            </tr>
          </thead>
          <tbody>
            {combined.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: "center", padding: "15px" }}>
                  🗂️ Առայժմ ոչ մի տվյալ չկա
                </td>
              </tr>
            ) : (
              combined.map((item, i) => (
                <tr
                  key={i}
                  className={!item.found ? "not-found" : ""}
                >
                  <td data-label="Դարակ">{item.location}</td>
                  <td data-label="Ապրանքի ID">{item.parcel}</td>
                  <td data-label="Գործողություն">
                    <button onClick={() => toggleFound(i)}>
                      {item.found ? "Չգտա 🚫" : "Գտա ✅"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <footer>© Դարակների կառավարում — հեշտացրու առաքումը 🧠</footer>
      </div>
    </>
  );
}
