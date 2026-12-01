// Where a blueprint comes from: a link to its YAML, or to the page or folder
// of it on GitHub, which is what people copy from the address bar.

export class BlueprintSourceError extends Error {
  constructor(public readonly code: 'invalid_url' | 'http', public readonly status = 0) {
    super(code === 'http' ? `HTTP ${status}` : 'Invalid URL');
  }
}

interface GitHubFolder {
  owner: string;
  repo: string;
  ref: string;
  path: string;
}

function parseUrl(input: string): URL | undefined {
  try {
    const url = new URL(input.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : undefined;
  } catch {
    return undefined;
  }
}

function gitHubFolder(input: string): GitHubFolder | undefined {
  const url = parseUrl(input);
  if (url?.hostname !== 'github.com') return undefined;
  const [owner, repo, kind, ref, ...path] = url.pathname.split('/').filter(Boolean);
  if (!owner || !repo || kind !== 'tree' || !ref || /\.ya?ml$/i.test(path.at(-1) || '')) return undefined;
  return { owner, repo, ref, path: path.join('/') };
}

/** The address of the YAML itself for a link to a file on GitHub or a gist. Other links stay as they are. */
export function rawBlueprintUrl(input: string): string {
  const url = parseUrl(input);
  if (!url) return '';
  const parts = url.pathname.split('/').filter(Boolean);
  if (url.hostname === 'github.com') {
    const [owner, repo, kind, ref, ...path] = parts;
    if (owner && repo && ref && path.length && (kind === 'blob' || kind === 'tree' || kind === 'raw')) {
      const file = kind === 'tree' && !/\.ya?ml$/i.test(path.at(-1)!) ? [...path, 'page.yaml'] : path;
      return `https://raw.githubusercontent.com/${owner}/${repo}/${ref}/${file.join('/')}`;
    }
  }
  if (url.hostname === 'gist.github.com' && parts.length === 2) {
    return `https://gist.githubusercontent.com/${parts[0]}/${parts[1]}/raw`;
  }
  return url.href;
}

/** The YAML file in a folder on GitHub: page.yaml, blueprint.yaml or the first one there is. */
async function fileInFolder(folder: GitHubFolder, fetcher: typeof fetch): Promise<string | undefined> {
  try {
    const path = folder.path ? `/${folder.path}` : '';
    const response = await fetcher(`https://api.github.com/repos/${folder.owner}/${folder.repo}/contents${path}?ref=${folder.ref}`);
    if (!response.ok) return undefined;
    const entries = await response.json() as Array<{ type?: string; name?: string; download_url?: string | null }>;
    if (!Array.isArray(entries)) return undefined;
    const files = entries.filter(entry => entry.type === 'file' && entry.download_url && /\.ya?ml$/i.test(entry.name || ''));
    const named = (name: string) => files.find(file => file.name!.toLowerCase().replace(/\.yml$/, '.yaml') === name);
    return (named('page.yaml') || named('blueprint.yaml') || files[0])?.download_url || undefined;
  } catch {
    return undefined;
  }
}

/** The YAML of a blueprint and the address it was loaded from. */
export async function fetchBlueprint(
  input: string,
  fetcher: typeof fetch = (...args) => fetch(...args)
): Promise<{ text: string; url: string }> {
  const folder = gitHubFolder(input);
  const url = (folder && await fileInFolder(folder, fetcher)) || rawBlueprintUrl(input);
  if (!url) throw new BlueprintSourceError('invalid_url');
  const response = await fetcher(url, { redirect: 'follow' });
  if (!response.ok) throw new BlueprintSourceError('http', response.status);
  return { text: await response.text(), url };
}
