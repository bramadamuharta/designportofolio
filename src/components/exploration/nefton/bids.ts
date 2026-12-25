export type Bid = { who: string; eth: number };

const tidy = (eth: number) => Math.round(eth * 1000) / 1000;

/** The least the next bid may be. The list has the highest first. */
export const nextBid = (bids: readonly Bid[]) => tidy(bids[0]!.eth + 0.1);

/** The list with this bid in it, or the same list when it is too low. */
export function placed(bids: readonly Bid[], who: string, eth: number): readonly Bid[] {
  if (!(eth >= nextBid(bids))) return bids;
  return [{ who, eth: tidy(eth) }, ...bids.filter((bid) => bid.who !== who)];
}

/** What another bidder does about it: a tenth more, up to the most they will pay. */
export function answered(bids: readonly Bid[], who: string, most: number): readonly Bid[] {
  if (bids[0]!.who === who || nextBid(bids) > most) return bids;
  return placed(bids, who, nextBid(bids));
}

/** Seconds as hh:mm:ss. */
export function clock(seconds: number): string {
  const left = Math.max(0, Math.floor(seconds));
  return [left / 3600, (left / 60) % 60, left % 60]
    .map((part) => String(Math.floor(part)).padStart(2, '0'))
    .join(':');
}
