const stats = [
  { title: "Available Blankets", value: "240", note: "Across all collection points", icon: "▤" },
  { title: "Available Jackets", value: "165", note: "Ready for collection", icon: "♧" },
  { title: "Shelters in Need", value: "12", note: "Awaiting donations", icon: "⌂" },
  { title: "Active Pickups", value: "08", note: "Currently being handled", icon: "↗" },
];

const activities = [
  { volunteer: "Priya S.", action: "claimed a blanket bundle", location: "Central Collection Point", time: "10 min ago", status: "Claimed" },
  { volunteer: "Rahul K.", action: "completed a delivery", location: "Hope Shelter", time: "35 min ago", status: "Delivered" },
  { volunteer: "Ananya M.", action: "claimed a jacket bundle", location: "North Collection Point", time: "1 hour ago", status: "Claimed" },
];

function Dashboard({ collectionPoints = [], shelters = [], claims = [] }) {
  const totalBlankets = collectionPoints.reduce(
    (sum, point) => sum + Number(point.blanketsAvailable || 0),
    0
  );

  const totalJackets = collectionPoints.reduce(
    (sum, point) => sum + Number(point.jacketsAvailable || 0),
    0
  );

  const sheltersInNeed = shelters.filter(
    (shelter) =>
      Number(shelter.blanketsNeeded || 0) > 0 ||
      Number(shelter.jacketsNeeded || 0) > 0
  ).length;

  const activePickups = claims.filter(
    (claim) =>
      claim.status === "CLAIMED" || claim.status === "IN_TRANSIT"
  ).length;

  const stats = [
    {
      title: "Available Blankets",
      value: totalBlankets,
      note: "Across all collection points",
      icon: "▤",
    },
    {
      title: "Available Jackets",
      value: totalJackets,
      note: "Ready for collection",
      icon: "♧",
    },
    {
      title: "Shelters in Need",
      value: sheltersInNeed,
      note: "Awaiting donations",
      icon: "⌂",
    },
    {
      title: "Active Pickups",
      value: activePickups,
      note: "Currently being handled",
      icon: "↗",
    },

    {
  title: "Delivered Pickups",
  value: claims.filter(
    (claim) => claim.status === "DELIVERED"
  ).length,
  note: "Successfully completed",
  icon: "✓",
},
{
  title: "Collection Points",
  value: collectionPoints.length,
  note: "Providing donations",
  icon: "⌂",
},
  ];

  const recentActivities = [...claims]
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  .slice(0, 5);

const getActivityText = (claim) => {
  if (claim.status === "DELIVERED") return "completed a delivery";
  if (claim.status === "IN_TRANSIT") return "is delivering a pickup";
  if (claim.status === "CANCELLED") return "cancelled a pickup";
  return "claimed a pickup";
};

const getTimeAgo = (date) => {
  const minutes = Math.floor(
    (Date.now() - new Date(date).getTime()) / 60000
  );

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour(s) ago`;

  return `${Math.floor(hours / 24)} day(s) ago`;
};
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <p className="eyebrow">COMMUNITY IMPACT</p>
          <h2>Every donation makes a difference.</h2>
          <p>Track donated essentials and help get them where they are needed.</p>
        </div>
        <div className="welcome-icon">♡</div>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-top">
              <span>{stat.title}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <h2>{stat.value}</h2>
            <p>{stat.note}</p>
          </div>
        ))}
      </section>

      <section className="activity-section">
        <div className="section-heading">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest volunteer updates</p>
          </div>
          <span className="live-label">● LIVE UPDATES</span>
        </div>

        <div className="activity-table">
          <div className="table-header">
            <span>VOLUNTEER</span>
            <span>ACTIVITY</span>
            <span>TIME</span>
            <span>STATUS</span>
          </div>

          {recentActivities.length > 0 ? (
  recentActivities.map((claim) => (
    <div className="activity-row" key={claim.claimId}>
      <strong>{claim.volunteerName}</strong>

      <div>
        <span>{getActivityText(claim)}</span>
       <small>
  {collectionPoints.find(
    (point) => point.pointId === claim.pointId
  )?.name || claim.pointId}
  {" → "}
  {shelters.find(
    (shelter) => shelter.shelterId === claim.shelterId
  )?.name || claim.shelterId}
</small>
      </div>

      <span className="activity-time">
        {getTimeAgo(claim.createdAt)}
      </span>

      <span className={`activity-status ${claim.status.toLowerCase()}`}>
        {claim.status}
      </span>
    </div>
  ))
) : (
  <p>No pickup activity yet.</p>
)}
        </div>
      </section>
    </div>
  );
}

export default Dashboard;