/**
 * The deck's cards, built from the site's content so nothing is written
 * twice: the published works, every stop of the career journey, the hero's
 * photographs, the letter and the footer's links. Adding a work, a stop or a
 * photograph in site.ts adds its card here.
 */
import { interleave } from '@/components/deck/stack';
import {
  deckUi,
  footer,
  hero,
  journey,
  letter,
  periodOf,
  profiles,
  work,
  type Bilingual,
  type Picture,
} from './site';

export type DeckGroup = 'works' | 'journey' | 'moments' | 'info';
export type DeckFilter = 'all' | DeckGroup;

/** The flat fields a type card can wear; each is a token pair in index.css. */
export type DeckField = 'cta' | 'ice' | 'signal' | 'surface';

export type DeckAction = {
  label: Bilingual;
  /** An in-site route. */
  to?: string;
  /** An outside link or a file. */
  href?: string;
  download?: boolean;
  primary?: boolean;
};

export type DeckCard = {
  id: string;
  group: DeckGroup;
  title: Bilingual;
  /** One line under the title. */
  kind: Bilingual;
  year?: string;
  face:
    | { type: 'picture'; picture: Picture }
    | { type: 'type'; field: DeckField; lines: readonly Bilingual[] };
  sheet: {
    lead?: Bilingual;
    body?: readonly Bilingual[];
    signature?: string;
    facts?: ReadonlyArray<{ label: Bilingual; value: Bilingual }>;
    list?: { heading: Bilingual; items: readonly string[] };
    actions?: readonly DeckAction[];
  };
};

const same = (text: string): Bilingual => ({ en: text, id: text });

const works: DeckCard[] = [
  ...work.items.flatMap((item): DeckCard[] =>
    item.status === 'published'
      ? [
          {
            id: `work-${item.title}`,
            group: 'works',
            title: same(item.title),
            kind: item.kind,
            year: String(item.year),
            face: { type: 'picture', picture: item.cover },
            sheet: {
              facts: [
                { label: { en: 'Kind', id: 'Jenis' }, value: item.kind },
                { label: { en: 'Year', id: 'Tahun' }, value: same(String(item.year)) },
              ],
              actions: [
                ...(item.to ? [{ label: deckUi.readCase, to: item.to, primary: true }] : []),
                { label: work.cta.label, to: work.cta.to },
              ],
            },
          },
        ]
      : [],
  ),
  {
    id: 'all-works',
    group: 'works',
    title: work.title,
    kind: deckUi.allWorks.kind,
    face: { type: 'type', field: 'ice', lines: [work.title] },
    sheet: {
      lead: deckUi.allWorks.lead,
      actions: [{ label: work.cta.label, to: work.cta.to, primary: true }],
    },
  },
];

// Newest first: the journey is listed oldest first.
const stops: DeckCard[] = [...journey.stops].reverse().map((stop) => {
  const period = { en: periodOf(stop, stop.to.en), id: periodOf(stop, stop.to.id) };
  return {
    id: `journey-${stop.place}`,
    group: 'journey',
    title: same(stop.place),
    kind: same(stop.role),
    year: period.en,
    face: stop.photo
      ? { type: 'picture', picture: stop.photo }
      : { type: 'type', field: 'surface', lines: [same(stop.place)] },
    sheet: {
      facts: [
        ...(stop.field ? [{ label: journey.detail.field, value: stop.field }] : []),
        { label: journey.detail.period, value: period },
        { label: journey.detail.role, value: same(stop.role) },
      ],
      ...(stop.projects?.length
        ? { list: { heading: journey.detail.projects, items: stop.projects } }
        : {}),
      actions: [{ label: journey.cta.label, to: journey.cta.to }],
    },
  };
});

const moments: DeckCard[] = hero.photos.map((photo, index) => ({
  id: `moment-${index}`,
  group: 'moments',
  title: deckUi.moment.title,
  kind: deckUi.moment.kind,
  face: { type: 'picture', picture: photo },
  sheet: { lead: photo.alt },
}));

const info: DeckCard[] = [
  {
    id: 'about',
    group: 'info',
    title: deckUi.about,
    kind: hero.greeting,
    face: { type: 'picture', picture: letter.backdrop },
    sheet: {
      lead: hero.greeting,
      body: [hero.belief, letter.body, letter.afterthought],
      signature: letter.signature,
      actions: [{ label: letter.cta.label, to: letter.cta.to, primary: true }],
    },
  },
  {
    id: 'contact',
    group: 'info',
    title: {
      en: `${footer.title[0].en} ${footer.title[1].en}`,
      id: `${footer.title[0].id} ${footer.title[1].id}`,
    },
    kind: deckUi.contact.kind,
    face: { type: 'type', field: 'cta', lines: [footer.title[0], footer.title[1]] },
    sheet: {
      actions: [
        ...footer.links.map((key, index) => {
          const link = profiles[key];
          return {
            label: link.label,
            href: link.href,
            download: 'download' in link ? link.download : undefined,
            primary: index === 0,
          };
        }),
        { label: footer.atsCv.label, href: footer.atsCv.href, download: true },
      ],
    },
  },
];

const byGroup: Record<DeckGroup, readonly DeckCard[]> = { works, journey: stops, moments, info };

/**
 * Every card: works, stops and info dealt in turn, with a moment between each
 * of them, so the full deck shows a little of everything early on.
 */
export const deckCards: readonly DeckCard[] = interleave([
  interleave([works, stops, info]),
  moments,
]);

export function cardsFor(filter: DeckFilter): readonly DeckCard[] {
  return filter === 'all' ? deckCards : byGroup[filter];
}

export const deckFilters: readonly DeckFilter[] = ['all', 'works', 'journey', 'moments', 'info'];
