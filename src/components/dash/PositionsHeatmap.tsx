import type { ReactNode } from "react";
import { heatColor, formatChange } from "../../lib/heat";
import { splitBalanced } from "../../lib/treemap";

export interface HeatTile {
  symbol: string;
  weight: number; // share of portfolio, 0..1
  dp: number; // daily % change
}

function Tile({ tile }: { tile: HeatTile }) {
  return (
    <div
      className="flex h-full min-h-0 min-w-0 flex-col justify-end overflow-hidden rounded-xl p-2 text-white"
      style={{ backgroundColor: heatColor(tile.dp) }}
      title={`${tile.symbol} ${formatChange(tile.dp)} · ${(tile.weight * 100).toFixed(0)}% of positions`}
    >
      {/*
       * Symbol and change share one line. Stacked, they needed about two
       * lines of height, which the smallest tile in a three-position
       * portfolio does not have, and the tile clipped the symbol in half.
       */}
      <div className="flex min-w-0 items-baseline gap-1.5">
        <span className="truncate text-sm font-bold leading-none sm:text-base">
          {tile.symbol}
        </span>
        <span className="shrink-0 text-xs font-semibold tabular-nums leading-none">
          {formatChange(tile.dp)}
        </span>
      </div>
    </div>
  );
}

function layout(tiles: HeatTile[], horizontal: boolean): ReactNode {
  if (tiles.length === 1) return <Tile tile={tiles[0]} />;

  const [a, b] = splitBalanced(tiles);
  const sum = (xs: HeatTile[]) => xs.reduce((s, t) => s + t.weight, 0);
  return (
    <div
      className={`flex h-full w-full gap-1 ${horizontal ? "flex-row" : "flex-col"}`}
    >
      <div
        className="min-h-0 min-w-0"
        style={{ flex: `${sum(a)} 1 0%` }}
      >
        {layout(a, !horizontal)}
      </div>
      <div
        className="min-h-0 min-w-0"
        style={{ flex: `${sum(b)} 1 0%` }}
      >
        {layout(b, !horizontal)}
      </div>
    </div>
  );
}

interface PositionsHeatmapProps {
  tiles: HeatTile[];
  className?: string;
}

/** Treemap of positions: size is portfolio weight, colour is today's move. */
function PositionsHeatmap({ tiles, className = "" }: PositionsHeatmapProps) {
  const visible = tiles.filter((t) => t.weight > 0);
  if (visible.length === 0) return null;
  return <div className={className}>{layout(visible, true)}</div>;
}

export default PositionsHeatmap;
