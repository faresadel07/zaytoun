const AMOUNT = /^([\d.,]+(?:\s*[-–]\s*[\d.,]+)?\s*(?:غم|غ|كغم|كغ|مل|لتر|g|kg|ml|l|oz|lb))(?=\s)\s+(.+)$/i;

/** "500 g cooked beans" as the thing and its weight, so weights can line up in their own column. */
export function splitAmount(line: string): { amount?: string; name: string } {
  const m = AMOUNT.exec(line.trim());
  return m ? { amount: m[1], name: m[2] } : { name: line };
}
