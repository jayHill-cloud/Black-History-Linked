
const API_BASE = "/api";

// Get all published historical events
export async function getEvents() {
  const response = await fetch(`${API_BASE}/events`);

  if (!response.ok) {
    throw new Error("Unable to retrieve historical events.");
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Unexpected events API response.");
  }

  return data;
}

// Get one historical event with its full details
export async function getEventById(id) {
  const response = await fetch(
    `${API_BASE}/events/${encodeURIComponent(id)}`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to retrieve event details.");
  }

  return response.json();
}

// Get the six historical pathways
export async function getPathways() {
  const response = await fetch(`${API_BASE}/pathways`);

  if (!response.ok) {
    throw new Error("Unable to retrieve historical pathways.");
  }

  return response.json();
}

export async function getIssues() {
  const response = await fetch("/api/issues");

  if (!response.ok) {
    throw new Error(
      `Failed to load modern issues (${response.status})`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error(
      "The Modern Issues API returned an unexpected format."
    );
  }

  return data;
}


export async function getIssueById(id) {
  const response = await fetch(
    `/api/issues/${encodeURIComponent(id)}`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Unable to retrieve modern issue (${response.status}).`
    );
  }

  return response.json();
}

export async function getGraph() {
  const response = await fetch("/api/graph");

  if (!response.ok) {
    throw new Error(
      `Unable to load connections graph (${response.status})`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data.nodes) || !Array.isArray(data.links)) {
    throw new Error("Unexpected graph API response.");
  }

  return data;
}