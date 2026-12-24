import locked from '@/assets/case-studies/gotrade-referral/app/bonus-referral.webp';
import claim from '@/assets/case-studies/gotrade-referral/app/bonus-claim.webp';
import claimed from '@/assets/case-studies/gotrade-referral/app/bonus-claimed.webp';
import './referral.css';

const pictures = { locked, claim, claimed };

/** The line of bonuses, cut out of the page it stands on, in each of its states. */
export function Bonus({
  title,
  text,
  states,
}: {
  title: string;
  text: string;
  states: readonly { state: keyof typeof pictures; name: string; alt: string }[];
}) {
  return (
    <section className="rf-bonus">
      <div className="rf-words">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <ul>
        {states.map(({ state, name, alt }) => (
          <li key={state}>
            <h4>{name}</h4>
            <img src={pictures[state]} width={1125} height={492} alt={alt} loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  );
}
