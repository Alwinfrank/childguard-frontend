interface MatchResultCardProps {
  id: string;
  reportedOn: string;
  missingChild: {
    name: string;
    age: number;
    photo: string;
  };
  foundChild: {
    location: string;
    photo: string;
  };
  confidence: number;
  confidenceLevel: string;
  status: string;
}

export default function MatchResultCard({
  id,
  reportedOn,
  missingChild,
  foundChild,
  confidence,
  confidenceLevel,
  status,
}: MatchResultCardProps) {
  return (
    <div className="glass-card p-6 space-y-6">
      {/* Case Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            AI Match Result
          </h3>
          <p className="text-sm text-muted-foreground">
            Case ID: {id} • Reported On: {reportedOn}
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs bg-secondary border border-border text-foreground">
          {status}
        </span>
      </div>

      {/* Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Missing Child */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Missing Child (Reported)
          </p>
          <img
            src={missingChild.photo}
            alt={`Missing child photograph - ${missingChild.name}`}
            className="w-32 h-32 mx-auto rounded-md border"
          />
          <p className="mt-2 font-medium text-foreground">
            {missingChild.name}
          </p>
          <p className="text-sm text-muted-foreground">
            Age: {missingChild.age}
          </p>
        </div>

        {/* Confidence */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-1">
            Match Confidence
          </p>
          <p className="text-xs text-muted-foreground mb-1">
            {confidenceLevel} Confidence Match
          </p>
          <p className="text-4xl font-bold text-primary">
            {confidence}%
          </p>
        </div>

        {/* Found Child */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Found Child (Captured)
          </p>
          <img
            src={foundChild.photo}
            alt="Found child photograph"
            className="w-32 h-32 mx-auto rounded-md border"
          />
          <p className="mt-2 text-sm text-muted-foreground">
            Location
          </p>
          <p className="text-sm text-foreground">
            {foundChild.location}
          </p>
        </div>
      </div>

      {/* AI Explanation */}
      <div className="text-sm text-muted-foreground border-t border-border pt-4">
        This match is generated based on facial feature similarity including
        eyes, nose, and facial structure. AI results are indicative and must be
        verified by an authorized officer.
      </div>

      {/* Actions */}
      <div className="flex gap-4 pt-2">
        <button className="flex-1 py-2 rounded-md bg-primary text-primary-foreground font-medium">
          Approve Match
        </button>

        <button className="flex-1 py-2 rounded-md bg-secondary border border-border text-foreground">
          Reject Match
        </button>
      </div>

      {/* Action Note */}
      <p className="text-xs text-muted-foreground text-center">
        Approval will initiate manual verification and guardian notification
        process. All actions are logged for audit purposes.
      </p>
    </div>
  );
}
