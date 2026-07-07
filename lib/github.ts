const BASE = 'https://api.github.com';

function cfg() {
  return {
    token: process.env.GITHUB_TOKEN ?? '',
    owner: process.env.GITHUB_OWNER ?? '',
    repo: process.env.GITHUB_REPO ?? '',
    branch: process.env.GITHUB_BRANCH ?? 'main',
  };
}

export function isGitHubMode() {
  const { token, owner, repo } = cfg();
  return !!(token && owner && repo);
}

function headers(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

async function getFileSha(path: string): Promise<string | null> {
  const { token, owner, repo, branch } = cfg();
  const res = await fetch(
    `${BASE}/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
    { headers: headers(token) },
  );
  if (!res.ok) return null;
  const data = await res.json() as { sha: string };
  return data.sha ?? null;
}

export async function upsertFile(path: string, content: string, message: string) {
  const { token, owner, repo, branch } = cfg();
  const sha = await getFileSha(path);
  const body: Record<string, string> = {
    message,
    content: Buffer.from(content).toString('base64'),
    branch,
  };
  if (sha) body.sha = sha;

  const res = await fetch(`${BASE}/repos/${owner}/${repo}/contents/${path}`, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json() as { message: string };
    throw new Error(err.message ?? 'GitHub API error');
  }
}

export async function deleteFile(path: string, message: string) {
  const { token, owner, repo, branch } = cfg();
  const sha = await getFileSha(path);
  if (!sha) return;

  const res = await fetch(`${BASE}/repos/${owner}/${repo}/contents/${path}`, {
    method: 'DELETE',
    headers: headers(token),
    body: JSON.stringify({ message, sha, branch }),
  });
  if (!res.ok) {
    const err = await res.json() as { message: string };
    throw new Error(err.message ?? 'GitHub API error');
  }
}
