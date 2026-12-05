import { API_REQUEST_TIMEOUT_MS, POSTS_PAGE_SIZE } from './constants';

const API_BASE = process.env.NEXT_PUBLIC_JSONPLACEHOLDER_URL ?? 'https://jsonplaceholder.typicode.com';

export type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

export type Comment = {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
};

export type NewComment = Pick<Comment, 'name' | 'email' | 'body'>;

export type ApiErrorCode = 'network' | 'http' | 'invalid-response' | 'timeout';

export class ApiError extends Error {
  constructor(public readonly code: ApiErrorCode, public readonly status?: number) {
    super(code);
    this.name = 'ApiError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function assertPositiveId(value: number): void {
  if (!isPositiveId(value)) {
    throw new RangeError('ID must be a positive safe integer.');
  }
}

function isPost(value: unknown): value is Post {
  return (
    isRecord(value) &&
    isPositiveId(value.userId) &&
    isPositiveId(value.id) &&
    typeof value.title === 'string' &&
    typeof value.body === 'string'
  );
}

function isComment(value: unknown): value is Comment {
  return (
    isRecord(value) &&
    isPositiveId(value.postId) &&
    isPositiveId(value.id) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.body === 'string'
  );
}

function expectList<T>(
  value: unknown,
  isItem: (item: unknown) => item is T,
): T[] {
  if (!Array.isArray(value) || !value.every(isItem)) {
    throw new ApiError('invalid-response');
  }
  return value;
}

async function requestJson(path: string, init: RequestInit = {}): Promise<unknown> {
  const controller = new AbortController();
  let abortReason: 'caller' | 'timeout' | null = null;
  const abortFromCaller = () => {
    if (!controller.signal.aborted) {
      abortReason = 'caller';
      controller.abort(init.signal?.reason);
    }
  };
  const timeout = setTimeout(() => {
    if (!controller.signal.aborted) {
      abortReason = 'timeout';
      controller.abort();
    }
  }, API_REQUEST_TIMEOUT_MS);

  if (init.signal?.aborted) {
    abortFromCaller();
  } else {
    init.signal?.addEventListener('abort', abortFromCaller, { once: true });
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      cache: 'no-store',
      ...init,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new ApiError('http', response.status);
    }

    try {
      const data: unknown = await response.json();
      return data;
    } catch (error) {
      if (controller.signal.aborted) {
        throw error;
      }
      throw new ApiError('invalid-response');
    }
  } catch (error) {
    if (abortReason === 'timeout') {
      throw new ApiError('timeout');
    }
    if (abortReason === 'caller') {
      throw error;
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('network');
  } finally {
    clearTimeout(timeout);
    init.signal?.removeEventListener('abort', abortFromCaller);
  }
}

export async function getPosts(offset = 0, limit = POSTS_PAGE_SIZE, signal?: AbortSignal): Promise<Post[]> {
  if (!Number.isSafeInteger(offset) || offset < 0 || !isPositiveId(limit)) {
    throw new RangeError('Offset must be a non-negative safe integer and limit a positive safe integer.');
  }

  const query = new URLSearchParams({ _start: String(offset), _limit: String(limit) });
  const data = await requestJson(`/posts?${query}`, { signal });
  const posts = expectList(data, isPost);
  if (posts.length > limit || new Set(posts.map((post) => post.id)).size !== posts.length) {
    throw new ApiError('invalid-response');
  }
  return posts;
}

export async function getPost(id: number, signal?: AbortSignal): Promise<Post | null> {
  assertPositiveId(id);

  try {
    const data = await requestJson(`/posts/${id}`, { signal });
    if (!isPost(data) || data.id !== id) {
      throw new ApiError('invalid-response');
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.code === 'http' && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getComments(postId: number, signal?: AbortSignal): Promise<Comment[]> {
  assertPositiveId(postId);

  const data = await requestJson(`/posts/${postId}/comments`, { signal });
  const comments = expectList(data, isComment);
  if (comments.some((comment) => comment.postId !== postId)) {
    throw new ApiError('invalid-response');
  }
  return comments;
}

export async function submitComment(
  postId: number,
  input: NewComment,
  signal?: AbortSignal,
): Promise<Comment> {
  assertPositiveId(postId);

  const name = input.name.trim();
  const email = input.email.trim();
  const body = input.body.trim();
  if (!name || !email || !body) {
    throw new RangeError('Name, email, and comment are required.');
  }

  const data = await requestJson(`/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ postId, name, email, body }),
    signal,
  });

  if (
    !isRecord(data) ||
    !isPositiveId(data.id) ||
    (data.postId !== postId && data.postId !== String(postId)) ||
    data.name !== name ||
    data.email !== email ||
    data.body !== body
  ) {
    throw new ApiError('invalid-response');
  }

  // JSONPlaceholder returns postId as a string on this nested POST route.
  return { postId, id: data.id, name, email, body };
}
