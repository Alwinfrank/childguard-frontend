interface MissingChildProps {
  name: string;
  age: number;
  location: string;
  date: string;
  status: string;
  photo: string;
}

export default function MissingChildCard({
  name,
  age,
  location,
  date,
  status,
  photo,
}: MissingChildProps) {
  return (
    <div className="glass-card p-4 flex gap-4">
      <img
        src={photo}
        alt={name}
        className="w-24 h-24 rounded-lg object-cover"
      />

      <div className="flex-1">
        <h3 className="text-lg font-semibold text-foreground">
          {name}
        </h3>

        <p className="text-sm text-muted-foreground">
          Age: {age}
        </p>

        <p className="text-sm text-muted-foreground">
          Last Seen: {location}
        </p>

        <p className="text-sm text-muted-foreground">
          Date: {date}
        </p>

        <span className="inline-block mt-2 px-3 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400">
          {status}
        </span>
      </div>
    </div>
  );
}
