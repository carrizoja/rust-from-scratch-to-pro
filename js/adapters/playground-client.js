export const PLAYGROUND_ENDPOINT = 'https://play.rust-lang.org/execute';

const unavailable = kind => ({ kind, stdout: '', stderr: '' });

export function failingTestNames(stdout) {
  return [...stdout.matchAll(/^test hidden_tests::([^\s]+) \.\.\. FAILED$/gm)].map(match => match[1]);
}

export async function execute({ code, tests }, {
  fetchImpl = globalThis.fetch,
  timeoutMs = 20_000,
} = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), timeoutMs);

  try {
    const response = await fetchImpl(PLAYGROUND_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        code,
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests,
      }),
      signal: controller.signal,
    });
    if (response.status === 429) return unavailable('rate-limited');
    if (!response.ok) return unavailable('unavailable');

    const body = await response.json();
    const stdout = typeof body.stdout === 'string' ? body.stdout : '';
    const stderr = typeof body.stderr === 'string' ? body.stderr : '';
    if (body.success === true) return { kind: 'ok', stdout, stderr };
    const failingTests = tests ? failingTestNames(stdout) : [];
    return failingTests.length
      ? { kind: 'test-failed', stdout, stderr, failingTests }
      : { kind: 'compile-error', stdout, stderr };
  } catch {
    return unavailable('unavailable');
  } finally {
    clearTimeout(timeout);
  }
}
