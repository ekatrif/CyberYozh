import { POSTS_PAGE_SIZE } from './constants';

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

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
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
    throw new RangeError('ID должен быть положительным целым числом.');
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
  resource: string,
): T[] {
  if (!Array.isArray(value) || !value.every(isItem)) {
    throw new ApiError(`Сервис вернул некорректный список ${resource}.`);
  }
  return value;
}

async function requestJson(path: string, init: RequestInit = {}): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, { cache: 'no-store', ...init });
  } catch (error) {
    if (init.signal?.aborted) {
      throw error;
    }
    throw new ApiError('Не удалось связаться с сервисом данных.');
  }

  if (!response.ok) {
    throw new ApiError(`Сервис вернул ошибку HTTP ${response.status}.`, response.status);
  }

  try {
    return (await response.json()) as unknown;
  } catch {
    throw new ApiError('Сервис вернул некорректный JSON.');
  }
}

export async function getPosts(offset = 0, limit = POSTS_PAGE_SIZE, signal?: AbortSignal): Promise<Post[]> {
  if (!Number.isSafeInteger(offset) || offset < 0 || !isPositiveId(limit)) {
    throw new RangeError('Параметры страницы должны быть целыми положительными числами.');
  }

  const query = new URLSearchParams({ _start: String(offset), _limit: String(limit) });
  const data = await requestJson(`/posts?${query}`, { signal });
  return expectList(data, isPost, 'публикаций');
}

export async function getPost(id: number, signal?: AbortSignal): Promise<Post | null> {
  assertPositiveId(id);

  try {
    const data = await requestJson(`/posts/${id}`, { signal });
    if (!isPost(data) || data.id !== id) {
      throw new ApiError('Сервис вернул некорректную публикацию.');
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getComments(postId: number, signal?: AbortSignal): Promise<Comment[]> {
  assertPositiveId(postId);

  const data = await requestJson(`/posts/${postId}/comments`, { signal });
  const comments = expectList(data, isComment, 'комментариев');
  if (comments.some((comment) => comment.postId !== postId)) {
    throw new ApiError('Сервис вернул комментарии другой публикации.');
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
    throw new RangeError('Заполните имя, электронную почту и текст комментария.');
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
    String(data.postId) !== String(postId) ||
    data.name !== name ||
    data.email !== email ||
    data.body !== body
  ) {
    throw new ApiError('Сервис вернул некорректный комментарий.');
  }

  // JSONPlaceholder returns postId as a string on this nested POST route.
  return { postId, id: data.id, name, email, body };
}
