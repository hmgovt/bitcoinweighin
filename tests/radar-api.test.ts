import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// api() keeps its pacing state at module level, so each test loads a fresh copy.
async function load() {
	vi.resetModules();
	return (await import('../scripts/radar/api')).api;
}

const ok = () => new Response(JSON.stringify({ tweets: [] }), { status: 200 });
const gateway503 = () => new Response('<html>Bad gateway</html>', { status: 503, statusText: 'Service Unavailable' });

describe('radar api() against a flaky upstream', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.stubEnv('TWITTERAPI_IO_KEY', 'test-key');
		vi.stubEnv('BLIPBIRD_API_KEY', '');
		vi.stubEnv('TWITTERAPI_IO_GAP_MS', '0');
		vi.spyOn(console, 'warn').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllEnvs();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('retries a 503 and returns the answer that follows', async () => {
		const fetchMock = vi.fn().mockResolvedValueOnce(gateway503()).mockResolvedValueOnce(ok());
		vi.stubGlobal('fetch', fetchMock);
		const api = await load();
		const out = api('/tweet/advanced_search?q=x');
		await vi.advanceTimersByTimeAsync(20_000);
		expect(await out).toEqual({ tweets: [] });
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it('gives up after two retries and says what came back', async () => {
		const fetchMock = vi.fn().mockImplementation(async () => gateway503());
		vi.stubGlobal('fetch', fetchMock);
		const api = await load();
		const out = api('/tweet/advanced_search?q=x').catch((e: Error) => e);
		await vi.advanceTimersByTimeAsync(20_000);
		const err = await out;
		expect(err).toBeInstanceOf(Error);
		expect((err as Error).message).toBe('/tweet/advanced_search: 503 Service Unavailable <html>Bad gateway</html>');
		expect(fetchMock).toHaveBeenCalledTimes(3);
	});

	it('does not retry a client error, and reports its message', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ status: 'error', msg: 'bad key' }), { status: 401 }));
		vi.stubGlobal('fetch', fetchMock);
		const api = await load();
		await expect(api('/tweets?tweet_ids=1')).rejects.toThrow('/tweets: 401 bad key');
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it('still retries a 429 once', async () => {
		const fetchMock = vi.fn().mockResolvedValueOnce(new Response('', { status: 429 })).mockResolvedValueOnce(ok());
		vi.stubGlobal('fetch', fetchMock);
		const api = await load();
		const out = api('/tweets?tweet_ids=1');
		await vi.advanceTimersByTimeAsync(20_000);
		expect(await out).toEqual({ tweets: [] });
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it('pairs the opt-in key with the search host and charges before filtering, including page two', async () => {
		vi.stubEnv('BLIPBIRD_API_KEY', ' new-key ');
		const upstream = vi.fn()
			.mockResolvedValueOnce(Response.json({ tweets: [{ id: 'a', text: 'first' }], has_next_page: true, next_cursor: 'a+b' }))
			.mockResolvedValueOnce(Response.json({ tweets: [{ id: 'b', isReply: true }] }))
			.mockResolvedValueOnce(ok());
		vi.stubGlobal('fetch', upstream);
		vi.resetModules();
		const { postsSince, postsByIds, usage, costLine } = await import('../scripts/radar/api');
		expect((await postsSince(['alice'], 1, 2)).map(p => p.id)).toEqual(['a']);
		expect(new URL(upstream.mock.calls[1][0]).searchParams.get('cursor')).toBe('a+b');
		await postsByIds(['a']);
		for (const [url, init] of upstream.mock.calls) {
			expect(new URL(url).origin).toBe('https://api.blipbird.com');
			expect(init.headers['x-api-key']).toBe('new-key');
			expect(init.redirect).toBe('error');
		}
		expect(usage).toEqual({ requests: 3, returned: 2, credits: 80 });
		expect(costLine()).toContain('Blipbird');
	});

	it('applies the one-post timeline minimum and charges for the ID lookup', async () => {
		vi.stubEnv('BLIPBIRD_API_KEY', 'new-key');
		vi.stubGlobal('fetch', vi.fn()
			.mockResolvedValueOnce(Response.json({ data: { tweets: [{ id: '1', text: 'one' }] } }))
			.mockResolvedValueOnce(Response.json({ tweets: [{ id: '1', text: 'one' }] })));
		vi.resetModules();
		const { recentPosts, postsByIds, usage } = await import('../scripts/radar/api');
		await recentPosts('alice');
		await postsByIds(['1']);
		expect(usage.credits).toBe(40);
	});

	it('counts successful empty pages and distinct missing IDs per batch', async () => {
		vi.stubEnv('BLIPBIRD_API_KEY', 'new-key');
		vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => ok()));
		vi.resetModules();
		const { postsSince, recentPosts, postsByIds, usage } = await import('../scripts/radar/api');
		await postsSince(['alice'], 1, 2);
		await recentPosts('alice');
		await postsByIds(['1', '1', '2']);
		expect(usage).toEqual({ requests: 3, returned: 0, credits: 90 });
	});

	it('keeps the old key on its own host and never retries a permanent shutdown', async () => {
		const upstream = vi.fn().mockResolvedValue(Response.json({ status: 'error', message: 'service_discontinued' }, { status: 410 }));
		vi.stubGlobal('fetch', upstream);
		const api = await load();
		await expect(api('/tweets?tweet_ids=1')).rejects.toMatchObject({ status: 410 });
		expect(upstream).toHaveBeenCalledTimes(1);
		expect(new URL(upstream.mock.calls[0][0]).origin).toBe('https://api.twitterapi.io');
		expect(upstream.mock.calls[0][1].headers['x-api-key']).toBe('test-key');
	});
});
