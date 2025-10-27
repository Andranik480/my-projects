import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
	const [parcels, setParcels] = useState(
		localStorage.getItem("parcels") || ""
	);
	const [locations, setLocations] = useState(
		localStorage.getItem("locations") || ""
	);
	const [combined, setCombined] = useState(
		JSON.parse(localStorage.getItem("combined") || "[]")
	);
	const [showNotFound, setShowNotFound] = useState(false); // 👈 մոդալի տեսանելիություն

	// 🔒 Պահպանում է localStorage-ում ամեն փոփոխություն
	useEffect(() => {
		localStorage.setItem("parcels", parcels);
		localStorage.setItem("locations", locations);
		localStorage.setItem("combined", JSON.stringify(combined));
	}, [parcels, locations, combined]);

	// ⚙️ Համադրում և դասավորում
	const combineAndSort = () => {
		const parcelArr = parcels
			.split(",")
			.map((x) => x.trim())
			.filter(Boolean);
		const locationArr = locations
			.split(",")
			.map((x) => x.trim())
			.filter(Boolean);

		const result = parcelArr.map((parcel, i) => ({
			parcel,
			location: locationArr[i] || "❌ Չկա տվյալ",
			found: true,
		}));

		// Տառ + թիվ աճման կարգով
		result.sort((a, b) => {
			const getParts = (loc) => {
				const match = loc.match(/^([A-Za-z]+)-(\d+)/);
				return match ? [match[1], parseInt(match[2])] : [loc, 0];
			};
			const [letterA, numA] = getParts(a.location);
			const [letterB, numB] = getParts(b.location);
			return letterA === letterB
				? numA - numB
				: letterA.localeCompare(letterB);
		});

		setCombined(result);
	};

	// 🚫 Նշում է, որ ապրանքը չի գտնվել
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

	// 📊 Վիճակագրություն
	const parcelCount = parcels
		.split(",")
		.map((x) => x.trim())
		.filter(Boolean).length;
	const locationCount = locations
		.split(",")
		.map((x) => x.trim())
		.filter(Boolean).length;
	const countsMatch = parcelCount === locationCount && parcelCount > 0;

	const notFoundItems = combined.filter((x) => !x.found);
	// const foundItems = combined.filter((x) => x.found);
	// Utility ֆունկցիա CSV-ով արտահանելու համար
	const downloadCSV = (data, filename = "parcels.csv") => {
		if (!data.length) return;

		const headers = Object.keys(data[0]);
		const csvRows = [
			headers.join(","), // վերնագրեր
			...data.map((row) =>
				headers.map((field) => `"${row[field]}"`).join(",")
			),
		];

		const csvString = csvRows.join("\n");
		const blob = new Blob([csvString], { type: "text/csv" });
		const url = URL.createObjectURL(blob);

		const link = document.createElement("a");
		link.href = url;
		link.download = filename;
		link.click();

		URL.revokeObjectURL(url);
	};

	return (
		<>
			<header>📦 Դարակների դասավորիչ համակարգ</header>

			<div className="container">
				{/* 📊 Վիճակագրություն */}
				<div className="stats">
					<p>
						Parcel ID-ներ՝ <strong>{parcelCount}</strong> |
						Դարակներ՝ <strong>{locationCount}</strong> | Ընդհանուր՝{" "}
						<strong>{combined.length}</strong>
					</p>
					{countsMatch ? (
						<span className="ok">✅ Քանակները համընկնում են</span>
					) : (
						<span className="warn">
							⚠️ Քանակները չեն համընկնում ({parcelCount} vs{" "}
							{locationCount})
						</span>
					)}
					<p>
						Չգտնված ապրանքներ՝{" "}
						<strong>{notFoundItems.length}</strong>
					</p>
				</div>

				<div className="controls">
					<textarea
						placeholder="📦 Parcel ID-ները"
						value={parcels}
						onChange={(e) => setParcels(e.target.value)}
					/>
					<textarea
						placeholder="📍 Տեղադրություններ (օր. A-14-Head, B-12-Body...)"
						value={locations}
						onChange={(e) => setLocations(e.target.value)}
					/>
				</div>

				<div className="controls">
					<button onClick={combineAndSort}>
						Համադրել և դասավորել
					</button>
					<button onClick={() => downloadCSV(combined)}>
						💾 Ներբեռնել CSV
					</button>
					<button
						onClick={() => setShowNotFound(true)}
						className="notfound-btn"
					>
						🚫 Չգտնված ապրանքներ ({notFoundItems.length})
					</button>
					<button onClick={resetAll} className="secondary">
						🔄 Ջնջել ամբողջը
					</button>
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
								<td
									colSpan="3"
									style={{
										textAlign: "center",
										padding: "15px",
									}}
								>
									🗂️ Առայժմ ոչ մի տվյալ չկա
								</td>
							</tr>
						) : (
							combined.map((item, i) => (
								<tr
									key={i}
									className={!item.found ? "not-found" : ""}
								>
									<td>{item.location}</td>
									<td>{item.parcel}</td>
									<td>
										<button onClick={() => toggleFound(i)}>
											{item.found ? "Չգտա 🚫" : "Գտա ✅"}
										</button>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>

				<footer>© 2025</footer>
			</div>

			{/* 🚫 Չգտնվածների մոդալ պատուհան */}
			{showNotFound && (
				<div className="modal">
					<div className="modal-content">
						<h2>🚫 Չգտնված ապրանքներ ({notFoundItems.length})</h2>
						{notFoundItems.length === 0 ? (
							<p>✅ Բոլորը գտնված են</p>
						) : (
							<ul>
								{notFoundItems.map((item, i) => (
									<li key={i}>
										<strong>{item.parcel}</strong> →{" "}
										{item.location}
									</li>
								))}
							</ul>
						)}
						<button
							onClick={() => setShowNotFound(false)}
							className="close-btn"
						>
							Փակել ✖️
						</button>
					</div>
				</div>
			)}
		</>
	);
}
