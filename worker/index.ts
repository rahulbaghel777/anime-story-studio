export interface Env { DB: D1Database }

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' } });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' } });
    const url = new URL(request.url);
    if (url.pathname === '/api/health') return json({ ok: true, app: 'Anime Story Studio', version: '0.1.0' });
    if (url.pathname === '/api/series' && request.method === 'GET') {
      const { results } = await env.DB.prepare('SELECT * FROM series ORDER BY updated_at DESC').all();
      return json(results);
    }
    if (url.pathname === '/api/series' && request.method === 'POST') {
      const body = await request.json() as Record<string, unknown>;
      const id = crypto.randomUUID();
      const title = String(body.title ?? '').trim();
      const type = String(body.project_type ?? 'anime_continuation');
      const rights = String(body.source_status ?? 'permission_pending');
      if (!title) return json({ error: 'title is required' }, 400);
      if (!['anime_continuation','manga_manwha'].includes(type)) return json({ error: 'invalid project_type' }, 400);
      if (!['licensed','permission_pending','original','commentary_only'].includes(rights)) return json({ error: 'invalid source_status' }, 400);
      await env.DB.prepare('INSERT INTO series (id,title,project_type,description,source_status) VALUES (?,?,?,?,?)').bind(id,title,type,String(body.description ?? ''),rights).run();
      return json({ id, title, project_type: type, source_status: rights }, 201);
    }
    if (url.pathname === '/api/episodes' && request.method === 'GET') {
      const seriesId = url.searchParams.get('series_id');
      const query = seriesId ? env.DB.prepare('SELECT * FROM episodes WHERE series_id = ? ORDER BY updated_at DESC').bind(seriesId) : env.DB.prepare('SELECT * FROM episodes ORDER BY updated_at DESC');
      const { results } = await query.all();
      return json(results);
    }
    return json({ error: 'Not found' }, 404);
  },
};
