
import { useState } from "react";

function ShelterRequirements({ shelters }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  if (!shelters) {
    return <p>Loading shelter requirements...</p>;
  }

  // Temporary display rule because the backend
  // does not currently provide an urgency field.
  const getUrgency = (shelter) => {
    const total =
      (Number(shelter.blanketsNeeded) || 0) +
      (Number(shelter.jacketsNeeded) || 0);

    if (total >= 50) return "High";
    if (total >= 20) return "Medium";
    return "Low";
  };

  const filteredShelters = shelters.filter((shelter) => {
    const matchesSearch =
      shelter.name.toLowerCase().includes(search.toLowerCase()) ||
      shelter.address.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || getUrgency(shelter) === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="shelter-page">
      <div className="shelter-intro">
        <div>
          <h2>Shelters needing support</h2>
          <p>Find shelters waiting for blankets and jackets.</p>
        </div>

        <span className="point-count">
          {shelters.length} Shelters
        </span>
      </div>

      <div className="shelter-controls">
        <input
          placeholder="Search shelter or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Urgency Levels</option>
          <option value="High">High Urgency</option>
          <option value="Medium">Medium Urgency</option>
          <option value="Low">Low Urgency</option>
        </select>
      </div>

      <div className="shelter-grid">
        {filteredShelters.map((shelter) => {
          const blankets = Number(shelter.blanketsNeeded) || 0;
          const jackets = Number(shelter.jacketsNeeded) || 0;
          const urgency = getUrgency(shelter);

          return (
            <div className="shelter-card" key={shelter.shelterId}>
              <div className="shelter-card-top">
                <span className="shelter-icon">⌂</span>

                <span className={`urgency ${urgency.toLowerCase()}`}>
                  {urgency} Priority
                </span>
              </div>

              <h3>{shelter.name}</h3>
              <p className="shelter-address">⌖ {shelter.address}</p>

              <div className="requirement-box">
                <div>
                  <span>Blankets needed</span>
                  <strong>{blankets}</strong>
                </div>

                <div>
                  <span>Jackets needed</span>
                  <strong>{jackets}</strong>
                </div>
              </div>

              <div className="requirement-total">
                <span>Total items needed</span>
                <strong>{blankets + jackets}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {filteredShelters.length === 0 && (
        <p className="empty-state">No shelters found.</p>
      )}
    </div>
  );
}

export default ShelterRequirements;
