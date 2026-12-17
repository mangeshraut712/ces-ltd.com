import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const client = {
  get: vi.fn(),
  set: vi.fn(),
  del: vi.fn(),
};
const Redis = vi.fn(function Redis() {
  return client;
});

vi.mock('@upstash/redis', () => ({ Redis }));

async function load(env: { url?: string; token?: string }) {
  vi.resetModules();
  vi.stubEnv('UPSTASH_REDIS_REST_URL', env.url ?? '');
  vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', env.token ?? '');
  return import('./redisClient');
}

beforeEach(() => {
  Redis.mockClear();
  client.get.mockReset();
  client.set.mockReset();
  client.del.mockReset();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('redisClient without Upstash credentials', () => {
  it('reports no Redis and turns every call into a no-op', async () => {
    const redis = await load({ url: 'https://example.upstash.io' });

    expect(redis.hasRedis()).toBe(false);
    expect(Redis).not.toHaveBeenCalled();
    await expect(redis.redisGet('k')).resolves.toBeNull();
    await redis.redisSet('k', 1);
    await redis.redisDel('k');
    expect(client.set).not.toHaveBeenCalled();
    expect(client.del).not.toHaveBeenCalled();
  });
});

describe('redisClient with Upstash credentials', () => {
  it('creates one client from the REST URL and token', async () => {
    const redis = await load({ url: 'https://example.upstash.io', token: 't0k' });

    expect(redis.hasRedis()).toBe(true);
    expect(Redis).toHaveBeenCalledWith({ url: 'https://example.upstash.io', token: 't0k' });
  });

  it('returns stored values and null for misses', async () => {
    const redis = await load({ url: 'https://example.upstash.io', token: 't0k' });
    client.get.mockResolvedValueOnce({ reply: 'hi' }).mockResolvedValueOnce(undefined);

    await expect(redis.redisGet('a')).resolves.toEqual({ reply: 'hi' });
    await expect(redis.redisGet('b')).resolves.toBeNull();
  });

  it('sets a millisecond TTL only when one is given', async () => {
    const redis = await load({ url: 'https://example.upstash.io', token: 't0k' });

    await redis.redisSet('a', 1, 5000);
    await redis.redisSet('b', 2, 0);
    await redis.redisSet('c', 3);

    expect(client.set.mock.calls).toEqual([
      ['a', 1, { px: 5000 }],
      ['b', 2],
      ['c', 3],
    ]);
  });

  it('logs and swallows Redis errors', async () => {
    const redis = await load({ url: 'https://example.upstash.io', token: 't0k' });
    client.get.mockRejectedValue(new Error('down'));
    client.set.mockRejectedValue(new Error('down'));
    client.del.mockRejectedValue(new Error('down'));

    await expect(redis.redisGet('a')).resolves.toBeNull();
    await expect(redis.redisSet('a', 1)).resolves.toBeUndefined();
    await expect(redis.redisDel('a')).resolves.toBeUndefined();
    expect(console.warn).toHaveBeenCalledTimes(3);
  });
});
