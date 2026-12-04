export type PostRoute =
  | { kind: 'post'; id: number }
  | { kind: 'comments'; id: number };

export function postHref(id: number): string {
  return `/post-${id}`;
}

export function commentsHref(id: number): string {
  return `/post-${id}-comments`;
}

export function parsePostSlug(slug: string): PostRoute | null {
  const match = /^post-([1-9]\d*)(-comments)?$/.exec(slug);
  if (!match) {
    return null;
  }

  const id = Number(match[1]);
  if (!Number.isSafeInteger(id)) {
    return null;
  }

  return { kind: match[2] ? 'comments' : 'post', id };
}
