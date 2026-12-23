import { app, type Car } from '@/content/goldenbird-app';
import face from '@/assets/case-studies/goldenbird-stock-management/app/face.svg';
import faceOut from '@/assets/case-studies/goldenbird-stock-management/app/face-out.svg';
import { Icon } from './icons';

/** A flat picture of the app at its size in the app's points. */
export function Art({ src, width, height }: { src: string; width: number; height: number }) {
  return <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />;
}

export function Face({ size, out }: { size: number; out?: boolean }) {
  return <Art src={out ? faceOut : face} width={size} height={size} />;
}

/** A field to choose from: its question while empty, then a small label over the answer. */
export function Select({
  ask,
  label,
  value,
  open,
}: {
  ask: string;
  label: string;
  value?: string | null;
  open?: boolean;
}) {
  return (
    <div
      className="gb-select"
      data-unfolded={open || undefined}
      data-filled={value ? true : undefined}
    >
      {value ? (
        <p>
          <small>{label}</small>
          {value}
        </p>
      ) : (
        <p>{ask}</p>
      )}
      <Icon name={open ? 'up' : 'down'} size={20} />
    </div>
  );
}

/** The list a field opens: each type and how many there are. */
export function TypeList({
  head,
  order,
  stock,
  lit,
}: {
  head: readonly [string, string];
  order: readonly Car[];
  stock: Partial<Record<Car, number>>;
  /** The one about to be chosen. */
  lit?: Car;
}) {
  return (
    <div className="gb-list">
      <p>
        <b>{head[0]}</b>
        <b>{head[1]}</b>
      </p>
      {order.map((car) => (
        <p key={car} data-lit={car === lit || undefined}>
          <span>{car}</span>
          <span>{stock[car]}</span>
        </p>
      ))}
    </div>
  );
}

export const order = app.queue.order;
