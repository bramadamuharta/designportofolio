import { OptionsPhone, type ScreenName } from './OptionsPhone';

type Word = { term: string; text: string };

/**
 * The four ways to order an option, as the table they really are: buying or
 * selling, across starting something new or ending what one has. Beside it the
 * one screen that asks for them.
 */
export function FourWords({
  caption,
  heads,
  rows,
  screen,
  label,
}: {
  /** What the table is, for screen readers. */
  caption: string;
  heads: readonly [string, string];
  rows: readonly { name: string; words: readonly [Word, Word] }[];
  screen: ScreenName;
  label: string;
}) {
  return (
    <div className="op-four md:pl-[clamp(0rem,2vw,1.5rem)]">
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <td />
            {heads.map((head) => (
              <th key={head} scope="col">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              {row.words.map((word, i) => (
                <td key={word.term} className="glass-tile">
                  {/* The column's name again where the table is stacked. */}
                  <span className="op-head">{heads[i]}</span>
                  <strong>{word.term}</strong>
                  <span>{word.text}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <OptionsPhone screen={screen} label={label} />
    </div>
  );
}
