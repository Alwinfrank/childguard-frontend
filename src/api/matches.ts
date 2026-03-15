import api from "./api";

export interface MatchResult {
  missingChild: {
    id: number;
    name: string;
    age: number;
    photoUrl?: string;
    lastSeenLocation?: string;
  };
  foundChild: {
    id: number;
    approxAge: number;
    foundLocation: string;
    photoUrl?: string;
  };
  similarity: number;
  ageDifference: number;
  distanceKm: number;
  decision?: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
}

export interface MatchEngineStatus {
  mode: "CNN" | "RULE_BASED_FALLBACK" | string;
  faceEngineUp: boolean;
  faceEngineUrl: string;
  faceEngineRequired: boolean;
}

export async function fetchMatches() {
  const response = await api.get<MatchResult[]>("/api/matches");
  return response.data;
}

export async function fetchMatchEngineStatus() {
  const response = await api.get<MatchEngineStatus>("/api/matches/status");
  return response.data;
}

export async function submitMatchDecision(
  missingChildId: number,
  foundChildId: number,
  decision: "PENDING_REVIEW" | "APPROVED" | "REJECTED",
) {
  const response = await api.post("/api/matches/decision", {
    missingChildId,
    foundChildId,
    decision,
  });
  return response.data;
}
