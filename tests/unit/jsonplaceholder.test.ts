import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getComments,
  getPost,
  getPosts,
  submitComment,
  type Comment,
  type Post,
} from '../../lib/jsonplaceholder';

const post: Post = { userId: 1, id: 1, title: 'Title', body: 'Full body' };
const comment: Comment = { postId: 1, id: 2, name: 'Name', email: 'name@example.com', body: 'Text' };
const api = 'https://jsonplaceholder.typicode.com';

function mockFetch(response: Response | Promise<never>) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('getPosts', () => {
  it('requests the exact page and validates posts', async () => {
    const fetchMock = mockFetch(Response.json([post]));
    expect(await getPosts(12, 12)).toEqual([post]);
    expect(fetchMock).toHaveBeenCalledWith(`${api}/posts?_start=12&_limit=12`, {
      cache: 'no-store',
      signal: expect.any(AbortSignal),
    });
  });

  it.each([[-1, 12], [0, 0], [0.5, 12], [0, Number.MAX_SAFE_INTEGER + 1]])(
    'rejects invalid pagination (%s, %s)',
    async (offset, limit) => {
      await expect(getPosts(offset, limit)).rejects.toBeInstanceOf(RangeError);
    },
  );

  it('rejects malformed lists and invalid JSON', async () => {
    mockFetch(Response.json([{ ...post, id: '1' }]));
    await expect(getPosts()).rejects.toMatchObject({ code: 'invalid-response' });
    mockFetch(new Response('broken', { status: 200 }));
    await expect(getPosts()).rejects.toMatchObject({ code: 'invalid-response' });
  });

  it('rejects repeated IDs and a page longer than requested', async () => {
    mockFetch(Response.json([post, { ...post }]));
    await expect(getPosts(0, 2)).rejects.toMatchObject({ code: 'invalid-response' });

    mockFetch(Response.json([post, { ...post, id: 2 }]));
    await expect(getPosts(0, 1)).rejects.toMatchObject({ code: 'invalid-response' });
  });

  it('normalizes network and HTTP errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(getPosts()).rejects.toMatchObject({ code: 'network' });
    mockFetch(new Response('unavailable', { status: 503 }));
    await expect(getPosts()).rejects.toMatchObject({ code: 'http', status: 503 });
  });

  it('times out a request that never receives a response', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    })));

    const result = expect(getPosts()).rejects.toMatchObject({
      name: 'ApiError',
      code: 'timeout',
    });
    await vi.advanceTimersByTimeAsync(10_000);
    await result;
    expect(vi.getTimerCount()).toBe(0);
  });

  it('also times out while waiting for an incomplete response body', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => Promise.resolve({
      ok: true,
      json: () => new Promise((_resolve, reject) => {
        init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      }),
    })));

    const result = expect(getPosts()).rejects.toMatchObject({ code: 'timeout' });
    await vi.advanceTimersByTimeAsync(10_000);
    await result;
  });

  it('preserves caller cancellation without turning it into an API error', async () => {
    const caller = new AbortController();
    vi.stubGlobal('fetch', vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    })));

    const result = expect(getPosts(0, 12, caller.signal)).rejects.toMatchObject({ name: 'AbortError' });
    caller.abort();
    await result;
  });
});

describe('getPost and getComments', () => {
  it('returns null only for a missing post', async () => {
    mockFetch(new Response('', { status: 404 }));
    expect(await getPost(1)).toBeNull();
    mockFetch(new Response('', { status: 503 }));
    await expect(getPost(1)).rejects.toMatchObject({ code: 'http', status: 503 });
  });

  it('rejects the wrong post and comments from another post', async () => {
    mockFetch(Response.json({ ...post, id: 2 }));
    await expect(getPost(1)).rejects.toMatchObject({ code: 'invalid-response' });
    mockFetch(Response.json([{ ...comment, postId: 2 }]));
    await expect(getComments(1)).rejects.toMatchObject({ code: 'invalid-response' });
  });

  it('rejects invalid IDs before the request', async () => {
    const fetchMock = mockFetch(Response.json(post));
    await expect(getPost(0)).rejects.toBeInstanceOf(RangeError);
    await expect(getComments(Number.MAX_SAFE_INTEGER + 1)).rejects.toBeInstanceOf(RangeError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('submitComment', () => {
  it('trims fields, accepts JSONPlaceholder string postId, and returns the new comment', async () => {
    const fetchMock = mockFetch(Response.json({ ...comment, postId: '1', id: 501 }));
    await expect(submitComment(1, {
      name: ' Name ',
      email: ' name@example.com ',
      body: ' Text ',
    })).resolves.toEqual({ ...comment, id: 501 });
    expect(fetchMock).toHaveBeenCalledWith(`${api}/posts/1/comments`, expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ postId: 1, name: 'Name', email: 'name@example.com', body: 'Text' }),
    }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects blank input and a mismatched simulated POST response', async () => {
    const fetchMock = mockFetch(Response.json({ ...comment, id: 501 }));
    await expect(submitComment(1, { name: ' ', email: 'name@example.com', body: 'Text' }))
      .rejects.toBeInstanceOf(RangeError);
    expect(fetchMock).not.toHaveBeenCalled();
    mockFetch(Response.json({ ...comment, postId: '2', id: 501 }));
    await expect(submitComment(1, { name: 'Name', email: 'name@example.com', body: 'Text' }))
      .rejects.toMatchObject({ code: 'invalid-response' });
  });

  it('accepts a numeric postId in the POST response', async () => {
    mockFetch(Response.json({ ...comment, id: 501 }));
    await expect(submitComment(1, { name: 'Name', email: 'name@example.com', body: 'Text' }))
      .resolves.toEqual({ ...comment, id: 501 });
  });

  it.each([{ returnedId: [1] }, { returnedId: ['1'] }, { returnedId: '01' }])(
    'rejects a noncanonical POST postId: $returnedId', async ({ returnedId }) => {
      mockFetch(Response.json({ ...comment, postId: returnedId, id: 501 }));
      await expect(submitComment(1, { name: 'Name', email: 'name@example.com', body: 'Text' }))
        .rejects.toMatchObject({ code: 'invalid-response' });
    },
  );
});
