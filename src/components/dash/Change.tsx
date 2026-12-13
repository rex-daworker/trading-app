import { formatChange } from "../../lib/heat";

interface ChangeProps {
  dp: number;
  className?: string;
}

/** A daily % change with an arrow and sign, so colour is never the only cue. */
function Change({ dp, className = "" }: ChangeProps) {
  const tone =
    dp > 0
      ? "text-emerald-700 dark:text-teal-300"
      : dp < 0
        ? "text-rose-700 dark:text-rose-300"
        : "text-gray-500 dark:text-gray-400";
  return (
    <span className={`font-medium tabular-nums ${tone} ${className}`}>
      {formatChange(dp)}
    </span>
  );
}

export default Change;
