import { getAuth } from '../server/auth.js';

function normalizeAuthRequest(request: Request): Request {
  const url = new URL(request.url);
  const authPath = url.searchParams.get('__authPath');

  if (authPath !== null) {
    url.searchParams.delete('__authPath');
    if (url.pathname === '/api/auth' || url.pathname === '/api/auth/') {
      const cleanSuffix = authPath.replace(/^\/+/, '');
      url.pathname = cleanSuffix ? `/api/auth/${cleanSuffix}` : '/api/auth';
    }
    const init: RequestInit = {
      method: request.method,
      headers: request.headers,
    };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = request.body;
      // @ts-expect-error Node fetch requires duplex for streamed bodies
      init.duplex = 'half';
    }
    return new Request(url.toString(), init);
  }

  return request;
}

async function handle(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    return await auth.handler(normalizeAuthRequest(request));
  } catch (error) {
    console.error('[api/auth] Auth handler error:', error);
    return Response.json(
      { error: 'Authentication service error' },
      { status: 500 },
    );
  }
}

export async function GET(request: Request): Promise<Response> {
  return handle(request);
}

export async function POST(request: Request): Promise<Response> {
  return handle(request);
}

export async function PUT(request: Request): Promise<Response> {
  return handle(request);
}

export async function DELETE(request: Request): Promise<Response> {
  return handle(request);
}
