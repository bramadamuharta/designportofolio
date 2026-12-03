import { describe, expect, it } from 'vitest';
import { parseCaseStudy } from '@/content/schema';

const valid = {
  title: '  School Bus Tracker ',
  summary: 'Parents see the bus.',
  client: 'Bluebird School Bus',
  role: 'Lead designer',
  year: 2024,
  tags: ['Mobile app'],
};

describe('parseCaseStudy', () => {
  it('trims strings and fills in the defaults', () => {
    const entry = parseCaseStudy('bus.mdx', 'bus', valid);
    expect(entry).toMatchObject({ slug: 'bus', title: 'School Bus Tracker', year: 2024 });
    expect(entry.featured).toBe(false);
    expect(entry.draft).toBe(false);
    expect(entry.order).toBe(Number.MAX_SAFE_INTEGER);
  });

  it('leaves optional fields out when they are not set', () => {
    const entry = parseCaseStudy('bus.mdx', 'bus', valid);
    expect('subject' in entry).toBe(false);
    expect('cover' in entry).toBe(false);
  });

  it('names the file when the frontmatter block is missing', () => {
    expect(() => parseCaseStudy('bus.mdx', 'bus', undefined)).toThrow(/bus\.mdx.*frontmatter/);
  });

  it('rejects a year that is not a four-digit integer', () => {
    expect(() => parseCaseStudy('bus.mdx', 'bus', { ...valid, year: '2024' })).toThrow(/"year"/);
    expect(() => parseCaseStudy('bus.mdx', 'bus', { ...valid, year: 24 })).toThrow(/"year"/);
  });

  it('rejects tags that are not a list of strings', () => {
    expect(() => parseCaseStudy('bus.mdx', 'bus', { ...valid, tags: 'Mobile app' })).toThrow(
      /"tags"/,
    );
  });

  it('requires alt text whenever there is a cover', () => {
    expect(() => parseCaseStudy('bus.mdx', 'bus', { ...valid, cover: 'a.webp' })).toThrow(
      /"coverAlt"/,
    );
  });

  it('rejects an optional field that is set but empty', () => {
    expect(() => parseCaseStudy('bus.mdx', 'bus', { ...valid, subject: '  ' })).toThrow(
      /"subject"/,
    );
  });

  it('rejects a missing required string', () => {
    const { client: _client, ...noClient } = valid;
    expect(() => parseCaseStudy('bus.mdx', 'bus', noClient)).toThrow(/"client"/);
  });
});
