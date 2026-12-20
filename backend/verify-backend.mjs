const API = "https://keczene5he.execute-api.ap-south-1.amazonaws.com";

const req = async (path, method = "GET", body) => {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, data: await r.json() };
};

const s0 = await req("/state");
console.log(
  "1. Seed check:",
  s0.data.collectionPoints.length,
  "points,",
  s0.data.shelters.length,
  "shelters"
);

const target = s0.data.collectionPoints.find(
  (p) => p.blanketsAvailable >= 2 && p.jacketsAvailable >= 1
);
if (!target) {
  throw new Error("No collection point has at least 2 blankets and 1 jacket available.");
}
console.log("   Testing on:", target.pointId, "| version:", target.version);

const payload = (name) => ({
  volunteerName: name,
  pointId: target.pointId,
  shelterId: "sh-1",
  blanketsQty: 2,
  jacketsQty: 1,
  expectedVersion: target.version,
});
const [c1, c2] = await Promise.all([
  req("/claims", "POST", payload("Asha")),
  req("/claims", "POST", payload("Ravi")),
]);
console.log("2. Race test statuses (expect 201 & 409):", c1.status, c2.status);
const winner = c1.status === 201 ? c1.data.claim : c2.data.claim;

if (!winner) {
  console.error("Neither claim succeeded:", c1.data, c2.data);
  process.exit(1);
}

await req(`/claims/${winner.claimId}`, "PATCH", { status: "IN_TRANSIT" });
const shUpdate = await req("/shelters/sh-1", "PATCH", { blanketsNeeded: 1, jacketsNeeded: 0 });
const s1 = await req("/state");
const flagged = s1.data.claims.find((c) => c.claimId === winner.claimId);
console.log(
  "3. Alert check:",
  flagged.alert,
  "| Suggested:",
  flagged.suggestedShelterId,
  "| Flagged:",
  shUpdate.data.flaggedClaims
);

const badReroute = await req(`/claims/${winner.claimId}`, "PATCH", { newShelterId: "sh-999" });
const goodReroute = await req(`/claims/${winner.claimId}`, "PATCH", {
  newShelterId: flagged.suggestedShelterId,
});
console.log("4. Reroute check (expect 404 & 200):", badReroute.status, goodReroute.status);

const cancel = await req(`/claims/${winner.claimId}`, "PATCH", { status: "CANCELLED" });
await req("/shelters/sh-1", "PATCH", { blanketsNeeded: 12, jacketsNeeded: 4 });
const sFinal = await req("/state");
const pointAfter = sFinal.data.collectionPoints.find((p) => p.pointId === target.pointId);
console.log(
  "5. Cancel & restore check:",
  cancel.status,
  "| blankets restored to:",
  pointAfter.blanketsAvailable
);