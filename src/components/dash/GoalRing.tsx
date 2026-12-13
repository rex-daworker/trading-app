interface GoalRingProps {
  progress: number; // 0..1
  size?: number;
  label: string;
}

function GoalRing({ progress, size = 104, label }: GoalRingProps) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const pct = Math.round(progress * 100);
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={label}
    >
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        strokeWidth="10"
        className="stroke-gray-200 dark:stroke-white/10"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#8b7fff"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${circumference * progress} ${circumference}`}
        transform="rotate(-90 50 50)"
      />
      <text
        x="50"
        y="57"
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        className="fill-gray-900 dark:fill-gray-100"
      >
        {pct}%
      </text>
    </svg>
  );
}

export default GoalRing;
