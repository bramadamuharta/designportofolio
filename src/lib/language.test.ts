import { describe, expect, it } from 'vitest';
import { languageFor } from './language';

describe('languageFor', () => {
  it('is Indonesian on a device set to Indonesian', () => {
    expect(languageFor(['id-ID', 'id', 'en-US', 'en'])).toBe('id');
    expect(languageFor(['id'])).toBe('id');
  });

  it('knows the old code for Indonesian, still sent by some Android phones', () => {
    expect(languageFor(['in-ID'])).toBe('id');
  });

  it('is English on any other device', () => {
    expect(languageFor(['en-GB', 'id'])).toBe('en');
    expect(languageFor(['fr-FR', 'de'])).toBe('en');
    expect(languageFor([])).toBe('en');
  });

  it('takes the first language it has when the first choice is another one', () => {
    expect(languageFor(['jv', 'id-ID', 'en'])).toBe('id');
  });

  it('does not take a longer code for one of its own', () => {
    expect(languageFor(['inh', 'enm'])).toBe('en');
    expect(languageFor(['inh', 'id'])).toBe('id');
  });
});
