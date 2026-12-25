import type { CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { who, type Face } from './faces';
import { Band, Picture, Wallet } from './parts';

const { end } = nefton;
/** Who stands where: the middle of each picture from the middle of the page, and its width. */
const crowd = [
  { key: 'proboscis', x: -660, w: 470 },
  { key: 'macaque', x: 665, w: 470 },
  { key: 'orangutan', x: -458, w: 500 },
  { key: 'gorilla', x: 460, w: 500 },
  { key: 'tarsier', x: -250, w: 460 },
  { key: 'mandrill', x: 248, w: 470 },
] as const;

/** All six, and among them the face that was made on the reels. */
export function End({
  face,
  wallet,
  onWallet,
}: {
  face: Face;
  wallet: boolean;
  onWallet: () => void;
}) {
  const names = face.map((at) => nefton.who[who(at)].name) as [string, string, string];
  const [hair, eyes, mouth] = [who(face[0]), who(face[1]), who(face[2])];
  const sizes = ['28vw', '64vw'] as const;
  return (
    <section className="nef-end" aria-labelledby="nef-end">
      <h2 id="nef-end" className="nef-title" data-enter="title">
        {end.title}
      </h2>
      <p className="nef-lead">{end.text}</p>
      <p className="nef-actions">
        <Wallet on={wallet} onPress={onWallet} tone="ink" />
      </p>
      <div className="nef-crowd" data-enter="crowd">
        {crowd.map(({ key, x, w }, i) => (
          <span key={key} style={{ '--x': x, '--p': w, '--i': i } as CSSProperties}>
            <Picture name={key} sizes={['35vw', '80vw']} />
          </span>
        ))}
        <span className="nef-yours" role="img" aria-label={end.alt(...names)}>
          <span className="nef-ring" />
          <span className="nef-face">
            <Band who={hair} part="hair" sizes={sizes} />
            <Band who={eyes} part="eyes" sizes={sizes} />
            <Band who={mouth} part="mouth" sizes={sizes} />
          </span>
        </span>
      </div>
    </section>
  );
}
