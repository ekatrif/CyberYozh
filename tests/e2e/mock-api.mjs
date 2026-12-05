import http from 'node:http';

const port = Number(process.env.MOCK_API_PORT ?? 4319);
const initialState = () => ({ posts: 'ok', post: 'ok', comments: 'ok', submit: 'ok', aborted: 0 });
let state = initialState();

function hang(response) {
  response.once('close', () => {
    if (!response.writableEnded) state.aborted += 1;
  });
}

const pause = () => new Promise((resolve) => setTimeout(resolve, 1500));

const posts = Array.from({ length: 100 }, (_, index) => {
  const id = index + 1;
  return {
    userId: Math.ceil(id / 10),
    id,
    title: `Тестовая публикация ${id}`,
    body: `Полный текст публикации ${id}. Это предложение делает проверку текста однозначной.`,
  };
});

function send(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) body += chunk;
  return JSON.parse(body);
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  if (request.method === 'OPTIONS') return send(response, 204, null);
  if (url.pathname === '/__health') return send(response, 200, { ok: true });

  if (url.pathname === '/__control' && request.method === 'POST') {
    try {
      const input = await readJson(request);
      state = input.reset ? initialState() : { ...state, ...input };
      return send(response, 200, state);
    } catch {
      return send(response, 400, { error: 'Invalid control payload' });
    }
  }

  if (url.pathname === '/posts' && request.method === 'GET') {
    if (state.posts === 'slow') await pause();
    if (state.posts === 'slow-layout') await new Promise((resolve) => setTimeout(resolve, 5000));
    if (state.posts === 'hang-once') {
      state.posts = 'ok';
      hang(response);
      return;
    }
    if (state.posts === 'drop-once') {
      state.posts = 'ok';
      request.socket.destroy();
      return;
    }
    if (state.posts === 'error') return send(response, 503, { error: 'Posts unavailable' });
    if (state.posts === 'empty') return send(response, 200, []);
    if (state.posts === 'invalid') return send(response, 200, [{ id: 'invalid' }]);
    const offset = Number(url.searchParams.get('_start') ?? 0);
    const limit = Number(url.searchParams.get('_limit') ?? 100);
    if (state.posts === 'duplicate-initial' && offset === 0) {
      return send(response, 200, [posts[0], posts[0], ...posts.slice(2, 12)]);
    }
    if (state.posts === 'overlap-once' && offset === 12) {
      state.posts = 'ok';
      return send(response, 200, [posts[11], ...posts.slice(12, 23)]);
    }
    return send(response, 200, posts.slice(offset, offset + limit));
  }

  const commentsMatch = /^\/posts\/(\d+)\/comments$/.exec(url.pathname);
  if (commentsMatch) {
    const postId = Number(commentsMatch[1]);
    if (request.method === 'GET') {
      if (state.comments === 'slow') await pause();
      if (state.comments === 'error') return send(response, 503, { error: 'Comments unavailable' });
      if (state.comments === 'empty') return send(response, 200, []);
      return send(response, 200, [1, 2].map((index) => ({
        postId,
        id: postId * 10 + index,
        name: `Автор ${postId}-${index}`,
        email: `author${postId}-${index}@example.com`,
        body: `Комментарий ${postId}-${index}`,
      })));
    }
    if (request.method === 'POST') {
      if (state.submit === 'hang-once') {
        state.submit = 'ok';
        hang(response);
        return;
      }
      if (state.submit === 'error-once') {
        state.submit = 'ok';
        return send(response, 503, { error: 'Submit failed' });
      }
      try {
        const input = await readJson(request);
        return send(response, 201, { ...input, postId: String(postId), id: 501 });
      } catch {
        return send(response, 400, { error: 'Invalid JSON' });
      }
    }
  }

  const postMatch = /^\/posts\/(\d+)$/.exec(url.pathname);
  if (postMatch && request.method === 'GET') {
    if (state.post === 'slow') await pause();
    if (state.post === 'error') return send(response, 503, { error: 'Post unavailable' });
    const post = posts[Number(postMatch[1]) - 1];
    return post ? send(response, 200, post) : send(response, 404, {});
  }

  return send(response, 404, { error: 'Not found' });
});

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`Mock API ready on ${port}\n`);
});
