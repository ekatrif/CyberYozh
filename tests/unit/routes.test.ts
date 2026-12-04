import { describe, expect, it } from 'vitest';
import { commentsHref, parsePostSlug, postHref } from '../../lib/routes';

describe('post URL builders', () => {
  it('builds the exact task routes and parses them back', () => {
    expect(postHref(1)).toBe('/post-1');
    expect(commentsHref(42)).toBe('/post-42-comments');
    expect(parsePostSlug(postHref(1).slice(1))).toEqual({ kind: 'post', id: 1 });
    expect(parsePostSlug(commentsHref(42).slice(1))).toEqual({ kind: 'comments', id: 42 });
  });
});

describe('parsePostSlug', () => {
  it('recognizes the two exact task routes', () => {
    expect(parsePostSlug('post-1')).toEqual({ kind: 'post', id: 1 });
    expect(parsePostSlug('post-42-comments')).toEqual({ kind: 'comments', id: 42 });
    expect(parsePostSlug(`post-${Number.MAX_SAFE_INTEGER}`)).toEqual({
      kind: 'post',
      id: Number.MAX_SAFE_INTEGER,
    });
  });

  it.each([
    'post-0',
    'post-01',
    'post--1',
    'post-1/',
    'post-1-comment',
    'posts-1',
    'post-1-comments-more',
    `post-${Number.MAX_SAFE_INTEGER + 1}`,
    'post-١',
  ])('rejects a noncanonical or unsafe slug: %s', (slug) => {
    expect(parsePostSlug(slug)).toBeNull();
  });
});
