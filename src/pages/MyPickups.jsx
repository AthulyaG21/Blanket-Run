
import { useState } from "react";
import { createClaim, updateClaim } from "../services/api";

function MyPickups({ points, shelters, claims, onRefresh }) {
  const [filter, setFilter] = useState("All");
  const [volunteerName, setVolunteerName] = useState("");
  const [pointId, setPointId] = useState("");
  const [shelterId, setShelterId] = useState("");
  const [blanketsQty, setBlanketsQty] = useState(0);
  const [jacketsQty, setJacketsQty] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [rerouteTargets, setRerouteTargets] = useState({});

  if (!points || !shelters || !claims) {
    return <p>Loading pickup information...</p>;
  }

  const selectedPoint = points.find(
    (point) => point.pointId === pointId
  );

  const filteredClaims = claims.filter(
    (claim) => filter === "All" || claim.status === filter
  );

  const getPointName = (id) =>
    points.find((point) => point.pointId === id)?.name || "Unknown point";

  const getShelterName = (id) =>
    shelters.find((shelter) => shelter.shelterId === id)?.name || "Unknown shelter";

  // Create a real claim in AWS
  const handleClaim = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedPoint || !shelterId || !volunteerName.trim()) {
      setMessage("Please fill in all required details.");
      return;
    }

    if (Number(blanketsQty) + Number(jacketsQty) <= 0) {
      setMessage("Please select at least one item.");
      return;
    }

    if (
      Number(blanketsQty) > selectedPoint.blanketsAvailable ||
      Number(jacketsQty) > selectedPoint.jacketsAvailable
    ) {
      setMessage("Requested quantity exceeds available stock.");
      return;
    }

    try {
      setLoading(true);

      await createClaim({
        volunteerName: volunteerName.trim(),
        pointId,
        shelterId,
        blanketsQty: Number(blanketsQty),
        jacketsQty: Number(jacketsQty),
        expectedVersion: selectedPoint.version,
      });

      setMessage("Pickup claimed successfully!");
      setBlanketsQty(0);
      setJacketsQty(0);

      await onRefresh();
     } catch (err) {
      if (err.status === 409) {
        setMessage("⚠ Stock conflict! Another volunteer has already claimed this stock. Data refreshed. Please try again.");
      } else {
        setMessage(err.message);
      }

      await onRefresh();
      } 
      finally {
      setLoading(false);
      }
  };

  // Update claim status in AWS
  const handleStatusUpdate = async (claimId, status) => {
    setMessage("");

    try {
      await updateClaim(claimId, { status });
      setMessage(`Pickup status updated to ${status}.`);
      await onRefresh();
    } catch (err) {
      setMessage(err.message);
      await onRefresh();
    }
  };

  // Cancel a claim and restore stock
  const handleCancel = async (claimId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this pickup?"
    );

    if (!confirmed) return;

    try {
      await updateClaim(claimId, { status: "CANCELLED" });
      setMessage("Pickup cancelled and stock restored.");
      await onRefresh();
    } catch (err) {
      setMessage(err.message);
      await onRefresh();
    }
  };
  
  const handleReroute = async (claimId) => {
  const newShelterId = rerouteTargets[claimId];

  if (!newShelterId) {
    setMessage("Please select another shelter.");
    return;
  }

  try {
    await updateClaim(claimId, { newShelterId });

    setMessage("Pickup successfully rerouted!");
    await onRefresh();
  } catch (err) {
    setMessage(err.message);
    await onRefresh();
  }
};
  const activeCount = claims.filter(
    (c) => c.status === "CLAIMED" || c.status === "IN_TRANSIT"
  ).length;

  return (
    <div className="pickup-page">
      <div className="pickup-intro">
        <div>
          <h2>Manage donation pickups</h2>
          <p>Claim available stock and track your delivery progress.</p>
        </div>
      </div>

      {/* Create pickup form */}
      <div className="pickup-card">
        <h3>Create a Pickup Claim</h3>

        <form onSubmit={handleClaim}>
          <div className="collection-controls">
            <input
              type="text"
              placeholder="Volunteer name"
              value={volunteerName}
              onChange={(e) => setVolunteerName(e.target.value)}
              required
            />

            <select
              value={pointId}
              onChange={(e) => setPointId(e.target.value)}
              required
            >
              <option value="">Select collection point</option>
              {points.map((point) => (
                <option key={point.pointId} value={point.pointId}>
                  {point.name}
                </option>
              ))}
            </select>

            <select
              value={shelterId}
              onChange={(e) => setShelterId(e.target.value)}
              required
            >
              <option value="">Select destination shelter</option>
              {shelters.map((shelter) => (
                <option key={shelter.shelterId} value={shelter.shelterId}>
                  {shelter.name}
                </option>
              ))}
            </select>
          </div>

          {selectedPoint && (
            <p>
              Available stock: {selectedPoint.blanketsAvailable} blankets,
              {" "}{selectedPoint.jacketsAvailable} jackets
            </p>
          )}

          <div className="collection-controls">
            <input
              type="number"
              min="0"
              max={selectedPoint?.blanketsAvailable ?? 0}
              placeholder="Blankets quantity"
              value={blanketsQty}
              onChange={(e) => setBlanketsQty(e.target.value)}
            />

            <input
              type="number"
              min="0"
              max={selectedPoint?.jacketsAvailable ?? 0}
              placeholder="Jackets quantity"
              value={jacketsQty}
              onChange={(e) => setJacketsQty(e.target.value)}
            />
          </div>

          <button className="claim-button" type="submit" disabled={loading}>
            {loading ? "Processing..." : "Claim Pickup"}
          </button>
        </form>
      </div>

      {message && (
  <p className={message.includes("Stock conflict") ? "error-toast" : "success-toast"}>
    {message}
  </p>
)}

      {/* Pickup summary */}
      <div className="pickup-summary">
        <div>
          <span>Active Pickups</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <span>Delivered</span>
          <strong>
            {claims.filter((c) => c.status === "DELIVERED").length}
          </strong>
        </div>

        <div>
          <span>Cancelled</span>
          <strong>
            {claims.filter((c) => c.status === "CANCELLED").length}
          </strong>
        </div>
      </div>

      {/* Claims list */}
      <div className="pickup-list-heading">
        <h3>Pickup Claims</h3>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="All">All Pickups</option>
          <option value="CLAIMED">Claimed</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="pickup-list">
        {filteredClaims.map((claim) => (
          <div className="pickup-card" key={claim.claimId}>
            <div className="pickup-card-main">
              <div className="pickup-item-icon">▤</div>

              <div>
                <h3>
                  {claim.blanketsQty} Blankets, {claim.jacketsQty} Jackets
                </h3>

                <p>Volunteer: {claim.volunteerName}</p>
                <p>From: {getPointName(claim.pointId)}</p>
                <p>Destination: {getShelterName(claim.shelterId)}</p>
              </div>
            </div>

            <div className="pickup-actions">
              <span className={`pickup-status ${claim.status.toLowerCase()}`}>
                {claim.status.replace("_", " ")}
              </span>

             {claim.alert === "SHELTER_NEED_CHANGED" &&
  (claim.status === "CLAIMED" || claim.status === "IN_TRANSIT") && (
  <div className="shelter-alert">
    <strong>⚠ Shelter requirement changed</strong>
    <p>
      The destination shelter's needs have changed.
    </p>
    <p>
      Suggested alternative:{" "}
      {getShelterName(claim.suggestedShelterId)}
    </p>
    <select
  value={rerouteTargets[claim.claimId] || ""}
  onChange={(e) =>
    setRerouteTargets((prev) => ({
      ...prev,
      [claim.claimId]: e.target.value,
    }))
  }
>
  <option value="">Choose another shelter</option>

  {shelters
    .filter((shelter) => shelter.shelterId !== claim.shelterId)
    .map((shelter) => (
      <option key={shelter.shelterId} value={shelter.shelterId}>
        {shelter.name}
      </option>
    ))}
</select>

<button
  className="deliver-button"
  onClick={() => handleReroute(claim.claimId)}
>
  Reroute
</button>
  </div>
)}

              {claim.status === "CLAIMED" && (
                <>
                  <button
                    className="deliver-button"
                    onClick={() =>
                      handleStatusUpdate(claim.claimId, "IN_TRANSIT")
                    }
                  >
                    Start Route
                  </button>

                  <button
                    className="claim-button"
                    onClick={() => handleCancel(claim.claimId)}
                  >
                    Cancel
                  </button>
                </>
              )}

              {claim.status === "IN_TRANSIT" && (
                <>
                  <button
                    className="deliver-button"
                    onClick={() =>
                      handleStatusUpdate(claim.claimId, "DELIVERED")
                    }
                  >
                  Delivered
                  </button>

                  <button
                    className="claim-button"
                    onClick={() => handleCancel(claim.claimId)}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {filteredClaims.length === 0 && (
          <p className="empty-state">No pickup claims found.</p>
        )}
      </div>
    </div>
  );
}

export default MyPickups;
