import { useState } from 'react';
import { GotradePhone } from './GotradePhone';
import type { ScreenName } from './scenes';

type Side = {
  screen: ScreenName;
  /** What the phone shows, for screen readers. */
  label: string;
  /** The button under it. */
  pick: string;
  /** Whether this account can buy a stock, in a word or two, and how one can tell. */
  name: string;
  answer: string;
  can?: boolean;
};

/**
 * The question the case study turns on (Brama, 2026-12-23): two people's
 * phones, only one of whom can buy a stock. The visitor picks one and reads
 * both answers; "just tell me" gives them without guessing. `told` shows the
 * answers from the start, for when they no longer have to be guessed.
 */
export function Guess({
  question,
  sides,
  tell,
  verdict,
  told,
}: {
  question: string;
  sides: readonly [Side, Side];
  /** The way to the answers without guessing. */
  tell?: string;
  verdict?: { right: string; wrong: string };
  told?: boolean;
}) {
  const [picked, setPicked] = useState<ScreenName | null>(null);
  const right = sides.find((side) => side.can)?.screen === picked;
  const answers = sides.map((side) => (
    <div key={side.screen} className="glass-tile px-4 py-4 sm:px-6 sm:py-5" data-direct={side.can}>
      <h4 className="font-tall text-[1.375rem] leading-tight font-bold sm:text-[1.625rem]">
        {side.name}
      </h4>
      <p className="mt-2 text-[1rem] leading-relaxed">{side.answer}</p>
    </div>
  ));

  return (
    <div className="grid gap-[clamp(1.5rem,3vw,2rem)]">
      <h3 className="text-center font-tall text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-bold text-balance">
        {question}
      </h3>
      <div className="gt-guess">
        {sides.map((side) => (
          <GotradePhone key={side.screen} screen={side.screen} label={side.label} />
        ))}
        {told
          ? answers
          : sides.map((side) => (
              <button
                key={side.screen}
                type="button"
                aria-pressed={picked === side.screen}
                onClick={() => setPicked(side.screen)}
                className="gt-pick space-glass space-button cursor-pointer justify-self-center"
              >
                {side.pick}
              </button>
            ))}
      </div>
      {told ? null : (
        <>
          <div role="status">
            {picked ? (
              <>
                <p className="mb-5 text-center font-tall text-[1.625rem] leading-tight text-sunlight">
                  {right ? verdict?.right : verdict?.wrong}
                </p>
                <div className="gt-guess">{answers}</div>
              </>
            ) : null}
          </div>
          {picked ? null : (
            <details className="gt-tell">
              <summary>{tell}</summary>
              <div className="gt-guess mt-5">{answers}</div>
            </details>
          )}
        </>
      )}
    </div>
  );
}
