export const PLAYGROUND_ENDPOINT = 'https://play.rust-lang.org/execute';

export type ExecuteResult =
  | { kind: 'ok'; stdout: string; stderr: string }
  | { kind: 'compile-error'; stdout: string; stderr: string }
  | { kind: 'test-failed'; stdout: string; stderr: string; failingTests: string[] }
  | { kind: 'rate-limited'; stdout: string; stderr: string }
  | { kind: 'unavailable'; stdout: string; stderr: string };

interface FetchResponse {
  status: number;
  ok: boolean;
  json(): Promise<Record<string, unknown>>;
}

interface ExecuteOptions {
  fetchImpl?: (url: string, init: {
    method: string;
    headers: Record<string, string>;
    body: string;
    signal: AbortSignal;
  }) => Promise<FetchResponse>;
  timeoutMs?: number;
}

const unavailable = (kind: 'rate-limited' | 'unavailable'): ExecuteResult => ({ kind, stdout: '', stderr: '' });

export function failingTestNames(stdout: string): string[] {
  return [...stdout.matchAll(/^test hidden_tests::([^\s]+) \.\.\. FAILED$/gm)].map(match => match[1]);
}

export async function execute(
  request: { code: string; tests: boolean },
  { fetchImpl = globalThis.fetch, timeoutMs = 20_000 }: ExecuteOptions = {},
): Promise<ExecuteResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new DOMException('Timed out', 'TimeoutError')), timeoutMs);

  try {
    const response = await fetchImpl(PLAYGROUND_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        code: request.code,
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: request.tests,
      }),
      signal: controller.signal,
    });
    if (response.status === 429) return unavailable('rate-limited');
    if (!response.ok) return unavailable('unavailable');

    const body = await response.json();
    const stdout = typeof body.stdout === 'string' ? body.stdout : '';
    const stderr = typeof body.stderr === 'string' ? body.stderr : '';
    if (body.success === true) return { kind: 'ok', stdout, stderr };
    const failingTests = request.tests ? failingTestNames(stdout) : [];
    return failingTests.length
      ? { kind: 'test-failed', stdout, stderr, failingTests }
      : { kind: 'compile-error', stdout, stderr };
  } catch {
    return unavailable('unavailable');
  } finally {
    clearTimeout(timeout);
  }
}
