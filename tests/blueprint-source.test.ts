import { describe, expect, it, vi } from 'vitest';
import { BlueprintSourceError, fetchBlueprint, rawBlueprintUrl } from '../src/utils/blueprint-source';
import { isReplacementBlueprint, pageMaxWidth, parseBlueprintYaml } from '../src/utils/blueprints';

describe('rawBlueprintUrl', () => {
  it('turns the address of a file on GitHub into the file itself', () => {
    const raw = 'https://raw.githubusercontent.com/a/b/main/cards/light.yaml';
    expect(rawBlueprintUrl('https://github.com/a/b/blob/main/cards/light.yaml')).toBe(raw);
    expect(rawBlueprintUrl(' https://github.com/a/b/raw/main/cards/light.yaml ')).toBe(raw);
    expect(rawBlueprintUrl('https://github.com/a/b/tree/main/cards/light.yaml')).toBe(raw);
    expect(rawBlueprintUrl('https://github.com/a/b/blob/main/cards/light.yaml#L3')).toBe(raw);
    expect(rawBlueprintUrl('https://github.com/a/b/tree/main/pages/Birthdays/')).toBe('https://raw.githubusercontent.com/a/b/main/pages/Birthdays/page.yaml');
  });

  it('knows gists and leaves other links alone', () => {
    expect(rawBlueprintUrl('https://gist.github.com/dwain/123abc')).toBe('https://gist.githubusercontent.com/dwain/123abc/raw');
    expect(rawBlueprintUrl('https://example.com/x.yaml?v=1')).toBe('https://example.com/x.yaml?v=1');
    expect(rawBlueprintUrl('https://notgithub.com/a/b/blob/main/x.yaml')).toBe('https://notgithub.com/a/b/blob/main/x.yaml');
  });

  it('refuses what is not a web address', () => {
    for (const input of ['', 'light.yaml', 'javascript:alert(1)', 'file:///etc/passwd', 'data:text/plain,x']) {
      expect(rawBlueprintUrl(input), input).toBe('');
    }
  });
});

describe('fetchBlueprint', () => {
  const answer = (body: unknown, ok = true, status = 200) => ({ ok, status, text: async () => String(body), json: async () => body }) as unknown as Response;

  it('loads the file', async () => {
    const fetcher = vi.fn(async () => answer('yaml'));
    expect(await fetchBlueprint('https://github.com/a/b/blob/main/x.yaml', fetcher as never)).toEqual({ text: 'yaml', url: 'https://raw.githubusercontent.com/a/b/main/x.yaml' });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('finds the blueprint in a folder, whatever it is called', async () => {
    const files = (...names: string[]) => names.map(name => ({ type: 'file', name, download_url: `https://raw.example/${name}` }));
    const load = async (entries: unknown) => {
      const fetcher = vi.fn(async (url: string) => url.startsWith('https://api.github.com/') ? answer(entries) : answer('yaml'));
      const { url } = await fetchBlueprint('https://github.com/a/b/tree/main/cards/light', fetcher as never);
      expect(fetcher.mock.calls[0]![0]).toBe('https://api.github.com/repos/a/b/contents/cards/light?ref=main');
      return url;
    };
    expect(await load(files('README.md', 'replace_light.yaml'))).toBe('https://raw.example/replace_light.yaml');
    expect(await load(files('a.yaml', 'blueprint.yml', 'page.yaml'))).toBe('https://raw.example/page.yaml');
    expect(await load([])).toBe('https://raw.githubusercontent.com/a/b/main/cards/light/page.yaml');
    expect(await load({ message: 'rate limit' })).toBe('https://raw.githubusercontent.com/a/b/main/cards/light/page.yaml');
  });

  it('says what went wrong', async () => {
    const missing = vi.fn(async () => answer('', false, 404));
    await expect(fetchBlueprint('https://example.com/x.yaml', missing as never)).rejects.toMatchObject({ code: 'http', status: 404 });
    await expect(fetchBlueprint('nonsense', missing as never)).rejects.toBeInstanceOf(BlueprintSourceError);
    expect(missing).toHaveBeenCalledTimes(1);
  });
});

describe('isReplacementBlueprint', () => {
  const parse = (type: string, entity: string) =>
    parseBlueprintYaml(`blueprint:\n  name: X\n${type}card:\n  type: tile\n  entity: ${entity}\n`);

  it('goes by the type, and by the values that are filled in', () => {
    expect(isReplacementBlueprint(parse('  type: replace-card\n', 'light.a'))).toBe(true);
    expect(isReplacementBlueprint(parse('  type: Replace-Card\n', 'light.a'))).toBe(true);
    expect(isReplacementBlueprint(parse('', '$replace_with_input_entity$'))).toBe(true);
    expect(isReplacementBlueprint(parse('  type: page\n', 'light.a'))).toBe(false);
    expect(isReplacementBlueprint(parse('', '$light$'))).toBe(false);
  });
});

describe('pageMaxWidth', () => {
  it('is the whole width unless the blueprint sets one', () => {
    const parse = (line: string) => parseBlueprintYaml(`blueprint:\n  name: X\n${line}card:\n  type: markdown\n`).meta.maxWidth;
    expect(parse('')).toBeUndefined();
    expect(parse('  max_width: 1100\n')).toBe('1100px');
    expect(parse('  max_width: 80rem\n')).toBe('80rem');
    expect(parse('  max_width: none\n')).toBeUndefined();
  });

  it('only takes a length, so nothing else ends up in the style', () => {
    expect(['900', '62.5em', '90%', '70ch', 1400].map(pageMaxWidth)).toEqual(['900px', '62.5em', '90%', '70ch', '1400px']);
    for (const value of [0, -5, NaN, '', '0px', null, true, '100px; background: red', 'calc(100% - 1px)', 'var(--x)', '1e9px']) {
      expect(pageMaxWidth(value), String(value)).toBeUndefined();
    }
  });
});
