
import { useState } from "react";

function CollectionPoints({ points }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Wait until backend data is received
  if (!points) {
    return <p>Loading collection points...</p>;
  }

  const filteredPoints = points.filter((point) => {
    const matchesSearch =
      point.name.toLowerCase().includes(search.toLowerCase()) ||
      point.address.toLowerCase().includes(search.toLowerCase());

    const blankets = Number(point.blanketsAvailable) || 0;
    const jackets = Number(point.jacketsAvailable) || 0;

    const matchesFilter =
      filter === "All" ||
      (filter === "Blankets" && blankets > 0) ||
      (filter === "Jackets" && jackets > 0);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="collection-page">
      <div className="collection-intro">
        <div>
          <h2>Find available donations</h2>
          <p>Explore collection points and check their current stock.</p>
        </div>

        <span className="point-count">
          {points.length} Collection Points
        </span>
      </div>

      <div className="collection-controls">
        <input
          type="text"
          placeholder="Search by name or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Items</option>
          <option value="Blankets">Blankets</option>
          <option value="Jackets">Jackets</option>
        </select>
      </div>

      <div className="collection-grid">
        {filteredPoints.map((point) => {
          const blankets = Number(point.blanketsAvailable) || 0;
          const jackets = Number(point.jacketsAvailable) || 0;

          return (
            <div className="collection-card" key={point.pointId}>
              <div className="collection-card-top">
                <span className="location-icon">⌖</span>
                <span className="available-badge">Collection Point</span>
              </div>

              <h3>{point.name}</h3>
              <p className="point-address">⌖ {point.address}</p>

              <div className="stock-details">
                <div className="stock-item">
                  <span>Blankets</span>
                  <strong>{blankets}</strong>
                </div>

                <div className="stock-item">
                  <span>Jackets</span>
                  <strong>{jackets}</strong>
                </div>
              </div>

              <div className="stock-total">
                Total available items
                <strong>{blankets + jackets}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {filteredPoints.length === 0 && (
        <p className="empty-state">No collection points found.</p>
      )}
    </div>
  );
}

export default CollectionPoints;
