
const BASE_URL =
  "https://keczene5he.execute-api.ap-south-1.amazonaws.com";

// Fetch collection points, shelters, and claims
export async function getState() {
  const response = await fetch(`${BASE_URL}/state`);

  if (!response.ok) {
    throw new Error("Failed to fetch application data");
  }

  return await response.json();
}

// Create a new pickup claim
export async function createClaim(claimData) {
  const response = await fetch(`${BASE_URL}/claims`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(claimData),
  });

  const data = await response.json();

  if (!response.ok) {
  const error = new Error(
    data.error || "Failed to create claim"
  );

  error.status = response.status;
  throw error;
}

  return data;
}

// Update an existing pickup claim
export async function updateClaim(claimId, updateData) {
  const response = await fetch(
    `${BASE_URL}/claims/${claimId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updateData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
  const error = new Error(
    data.error || "Failed to update claim"
  );

  error.status = response.status;
  throw error;
}

  return data;
}

