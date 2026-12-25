import { memo, type CSSProperties } from 'react';
import { redline, type CarWords } from '@/content/explorations/redline';
import { words } from './letters';
import { names, picture, shade } from './pictures';
import { pictures, type CarKey } from './wheels';

const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/**
 * A car's room, in two windows: the wall and the floor. The next room wipes over the one
 * before it: its windows slide in, upright on the wall and at a slant on the floor, while
 * the picture in them is moved back as far and so stands still (Showroom.tsx).
 */
export const Room = memo(function Room({ car }: { car: CarKey }) {
  const boards = (
    <img
      className="red-boards"
      {...picture('room', car)}
      sizes="(min-aspect-ratio: 6/5) 100vw, 260vw"
      width={1536}
      height={960}
      alt=""
      decoding="sync"
      draggable={false}
    />
  );
  return (
    <div className="red-room" data-car={car} aria-hidden="true">
      <div className="red-wall" data-window="">
        <div className="red-still" data-still="" data-lit="">
          {boards}
        </div>
        <p className="red-header red-still" data-still="">
          <span>{redline.name}</span>
          <span>{redline.concept}</span>
        </p>
      </div>
      <div className="red-ground" data-window="">
        <div className="red-still" data-still="" data-lit="">
          {boards}
        </div>
      </div>
    </div>
  );
});

/**
 * A car's name in letters that come up out of the floor one after another, the floor showing
 * them upside down, and its maker's sign, which turns to the front as it comes up behind them.
 */
export const Name = memo(function Name({ car }: { car: CarKey }) {
  const { wide, sign } = names[car];
  const { width, height, cells } = words[car];
  const long = cells.reduce((sum, [, cell]) => sum + cell, 0);
  const letters = (part: 'letters' | 'floor') => {
    let before = 0;
    return cells.map(([x, cell]) => {
      const from = before;
      before += cell;
      return (
        <i
          key={x}
          data-letter={part}
          style={{
            left: percent(x, width),
            width: percent(cell, width),
            backgroundImage: `url("${picture(part, car).src}")`,
            backgroundSize: `${percent(long, cell)} 100%`,
            backgroundPosition: percent(from, long - cell),
          }}
        />
      );
    });
  };
  const [w, h, gap] = sign;
  const style = {
    '--wide': wide,
    '--tall': (wide * height) / width,
    '--sign-w': w,
    '--sign-h': h,
    '--gap': gap,
  } as CSSProperties;
  return (
    <div className="red-word" style={style} aria-hidden="true">
      <div className="red-above">
        <div className="red-sign" data-sign="">
          {/* Three behind one another: seen from the side, the sign has an edge. */}
          {[2, 1, 0].map((deep) => (
            <img
              key={deep}
              src={picture('logo', car).src}
              width={w}
              height={h}
              alt=""
              style={{ '--deep': deep } as CSSProperties}
              draggable={false}
            />
          ))}
        </div>
        {letters('letters')}
      </div>
      <div className="red-below">{letters('floor')}</div>
    </div>
  );
});

/** A car on its own dark patch of floor, with rims that can turn. */
export const Car = memo(function Car({ car, alt }: { car: CarKey; alt?: string }) {
  const { width, height, rims, lights } = pictures[car];
  const turning = `url("${picture('wheels', car).src}")`;
  return (
    <div className="red-car" aria-hidden={alt ? undefined : true}>
      <img className="red-shade" src={shade} width={477} height={128} alt="" draggable={false} />
      <span className="red-tail" data-tail="" />
      <div className="red-body" data-body="">
        <img
          {...picture('car', car)}
          sizes="(min-aspect-ratio: 6/5) 60vw, 96vw"
          width={width}
          height={height}
          alt={alt ?? ''}
          decoding="sync"
          draggable={false}
        />
        {rims.map(([x, y, rx, ry, lean], i) => (
          <span
            key={x}
            className="red-rim"
            data-rim={ry / width}
            style={{
              left: percent(x, width),
              top: percent(y, height),
              width: percent(ry * 2, width),
              transform: `translate(-50%, -50%) rotate(${lean}deg) scaleX(${(rx / ry).toFixed(4)})`,
            }}
          >
            {[0, 100].map((row) => (
              <i
                key={row}
                style={{ backgroundImage: turning, backgroundPosition: `${i * 100}% ${row}%` }}
              />
            ))}
          </span>
        ))}
        {lights.map(([x, y]) => (
          <span
            key={x}
            className="red-light"
            style={{ left: percent(x, width), top: percent(y, height) }}
          />
        ))}
      </div>
    </div>
  );
});

/** What is said of the car in the middle, each line in a slot of its own to come up in. */
export const Words = memo(function Words({ car }: { car: CarWords }) {
  return (
    <>
      <div className="red-name">
        <h1>
          <span data-said="">{car.name}</span>
        </h1>
        <p>
          <span data-said="">{car.paint}</span>
        </p>
      </div>
      <dl className="red-facts">
        {(['price', 'year', 'speed'] as const).map((fact) => (
          <div key={fact}>
            <dt>
              <span data-said="">{redline.facts[fact]}</span>
            </dt>
            <dd>
              <span data-said="">{car[fact]}</span>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
});
