import { useEffect, useState } from "react";
import axios from "axios";
import {
  fetchMatchEngineStatus,
  fetchMatches,
  submitMatchDecision,
  type MatchEngineStatus,
  type MatchResult,
} from "../api/matches";

type Decision = "PENDING_REVIEW" | "APPROVED" | "REJECTED";

export default function MatchResults() {
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [engineStatus, setEngineStatus] = useState<MatchEngineStatus | null>(null);

  const getCaseKey = (match: MatchResult) => `${match.missingChild.id}-${match.foundChild.id}`;

  const getCaseId = (match: MatchResult, index: number) => {
    const missingId = String(match.missingChild.id ?? "0").padStart(4, "0");
    const foundId = String(match.foundChild.id ?? "0").padStart(4, "0");
    return `CG-${new Date().getFullYear()}-${missingId}${foundId}-${index + 1}`;
  };

  const getDecision = (match: MatchResult): Decision => {
    return decisions[getCaseKey(match)] ?? "PENDING_REVIEW";
  };

  const activeMatches = matches.filter((match) => getDecision(match) === "PENDING_REVIEW");
  const resolvedCount = matches.length - activeMatches.length;

  const handleDecision = async (match: MatchResult, decision: Decision) => {
    const key = getCaseKey(match);
    setSaving((prev) => ({ ...prev, [key]: true }));

    try {
      await submitMatchDecision(
        Number(match.missingChild.id),
        Number(match.foundChild.id),
        decision,
      );
      setDecisions((prev) => ({ ...prev, [key]: decision }));
    } catch (e) {
      console.error("Failed to submit decision", e);
      alert("Failed to submit decision.");
    } finally {
      setSaving((prev) => ({ ...prev, [key]: false }));
    }
  };

  const getConfidence = (similarity: number) => Math.max(0, Math.min(100, similarity * 100));

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 85) return "HIGH CONFIDENCE MATCH";
    if (confidence >= 65) return "MEDIUM CONFIDENCE MATCH";
    return "LOW CONFIDENCE MATCH";
  };

  const getDecisionBadge = (decision: Decision) => {
    if (decision === "APPROVED") return "text-green-300";
    if (decision === "REJECTED") return "text-red-300";
    return "text-slate-200";
  };

  const formatDate = () =>
    new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date());

  useEffect(() => {
    const load = async () => {
      try {
        const [data, status] = await Promise.all([
          fetchMatches(),
          fetchMatchEngineStatus().catch(() => null),
        ]);

        setMatches(data);
        setEngineStatus(status);

        const fromServer: Record<string, Decision> = {};
        data.forEach((match) => {
          const key = getCaseKey(match);
          fromServer[key] = (match.decision as Decision) || "PENDING_REVIEW";
        });
        setDecisions(fromServer);
        setError("");
      } catch (e) {
        console.error("Failed to fetch matches", e);
        if (axios.isAxiosError(e)) {
          const message = e.response?.data;
          setError(
            typeof message === "string" && message.trim().length > 0
              ? message
              : `Failed to load matches (${e.response?.status ?? "network error"}).`,
          );
        } else {
          setError("Failed to load matches.");
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <div className="text-white">Loading matches...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="glass-card p-6">
        <h1 className="text-5xl font-bold text-foreground tracking-tight">AI Match Results</h1>
        <p className="text-muted-foreground mt-2 text-2xl">
          Review AI-identified matches and take appropriate action.
        </p>
      </div>

      <div className="glass-card p-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg text-muted-foreground">Match Engine Mode</p>
          <p className="text-2xl font-semibold text-foreground">
            {engineStatus?.mode ?? "Checking..."}
          </p>
        </div>
        <div className={`text-sm px-4 py-2 rounded-full border ${
          engineStatus?.faceEngineUp
            ? "border-green-500/40 bg-green-500/10 text-green-200"
            : "border-amber-500/40 bg-amber-500/10 text-amber-200"
        }`}>
          {engineStatus?.faceEngineUp
            ? "CNN face engine connected"
            : "Running without live CNN engine"}
        </div>
      </div>

      {error ? (
        <div className="glass-card p-6 border border-red-500/30 bg-red-500/10">
          <h2 className="text-2xl font-semibold text-red-200">Match feed unavailable</h2>
          <p className="mt-2 text-red-100">{error}</p>
          <p className="mt-3 text-sm text-red-100/80">
            If the CNN engine is offline and backend fallback is disabled, this page cannot generate results.
          </p>
          {engineStatus ? (
            <p className="mt-2 text-sm text-red-100/80">
              Current engine mode: {engineStatus.mode} | Face engine required: {String(engineStatus.faceEngineRequired)}
            </p>
          ) : null}
        </div>
      ) : null}

      {!error && (
        <div className="glass-card p-6 flex items-center justify-between">
          <div>
            <p className="text-lg text-muted-foreground">Active review queue</p>
            <p className="text-3xl font-semibold text-foreground">{activeMatches.length} pending matches</p>
          </div>
          <div className="text-right">
            <p className="text-lg text-muted-foreground">Resolved today</p>
            <p className="text-3xl font-semibold text-foreground">{resolvedCount}</p>
          </div>
        </div>
      )}

      {!error && activeMatches.length === 0 ? (
        <div className="glass-card p-6 text-muted-foreground">
          No pending matches to review. Approved and rejected matches have been removed from the active queue.
        </div>
      ) : (
        activeMatches.map((match, index) => {
          const key = getCaseKey(match);
          const decision = getDecision(match);

          return (
            <div key={`${match.missingChild.id}-${match.foundChild.id}-${index}`} className="glass-card p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-4xl font-bold text-foreground tracking-tight">AI Match Result</h2>
                  <p className="mt-2 text-lg text-muted-foreground">
                    Case ID: {getCaseId(match, index)} • Reported On: {formatDate()}
                  </p>
                </div>
                <span className={`text-3xl font-semibold ${getDecisionBadge(decision)}`}>
                  {decision.replaceAll("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                <div className="space-y-3">
                  <p className="text-muted-foreground text-xl">Missing Child (Reported)</p>
                  <div className="w-full h-56 rounded-2xl overflow-hidden border border-border/80 bg-muted flex items-center justify-center text-muted-foreground text-2xl">
                    {match.missingChild.photoUrl ? (
                      <img
                        src={match.missingChild.photoUrl}
                        alt="Missing child"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>Missing Child Photo</span>
                    )}
                  </div>
                  <p className="text-3xl font-semibold text-foreground">{match.missingChild.name || "Unknown"}</p>
                  <p className="text-2xl text-muted-foreground">Age: {match.missingChild.age ?? "N/A"}</p>
                </div>

                <div className="text-center flex flex-col items-center justify-center pt-2">
                  <p className="text-3xl text-muted-foreground">Match Confidence</p>
                  <p className="text-xl font-semibold mt-2">
                    {getConfidenceLabel(getConfidence(match.similarity))}
                  </p>
                  <p className="text-8xl font-extrabold mt-2">
                    {getConfidence(match.similarity).toFixed(0)}%
                  </p>
                  <p className="text-lg text-muted-foreground mt-3">
                    Distance: {match.distanceKm.toFixed(2)} km • Age Diff: {match.ageDifference}
                  </p>
                </div>

                <div className="space-y-3 text-right">
                  <p className="text-muted-foreground text-xl">Found Child (Captured)</p>
                  <div className="w-full h-56 rounded-2xl overflow-hidden border border-border/80 bg-muted flex items-center justify-center text-muted-foreground text-2xl">
                    {match.foundChild.photoUrl ? (
                      <img
                        src={match.foundChild.photoUrl}
                        alt="Found child"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>Found Child Photo</span>
                    )}
                  </div>
                  <p className="text-3xl font-semibold text-foreground">Location</p>
                  <p className="text-2xl text-muted-foreground">{match.foundChild.foundLocation || "N/A"}</p>
                </div>
              </div>

              <p className="text-xl text-muted-foreground mt-8 leading-relaxed">
                This match is generated based on facial feature similarity including eyes, nose, and facial structure.
                AI results are indicative and must be verified by an authorized officer.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                <button
                  type="button"
                  onClick={() => handleDecision(match, "APPROVED")}
                  disabled={saving[key]}
                  className="bg-primary text-primary-foreground font-semibold text-3xl py-4 rounded-2xl hover:opacity-90 transition disabled:opacity-60"
                >
                  {saving[key] ? "Saving..." : "Approve Match"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision(match, "REJECTED")}
                  disabled={saving[key]}
                  className="bg-secondary text-foreground font-semibold text-3xl py-4 rounded-2xl hover:opacity-90 transition disabled:opacity-60"
                >
                  {saving[key] ? "Saving..." : "Reject Match"}
                </button>
              </div>

              <p className="text-lg text-muted-foreground mt-5">
                Approval will initiate manual verification and guardian notification process. All actions are logged for
                audit purposes.
              </p>
            </div>
          );
        })
      )}
    </div>
  );
}
