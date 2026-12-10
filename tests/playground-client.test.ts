import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execute, PLAYGROUND_ENDPOINT } from '../src/adapters/playground-client.ts';

function response(status: number, body: Record<string, unknown> = {}) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

test('sends only learner code and stable Rust execution settings', async () => {
  let request: unknown[] = [];
  const fetchImpl = async (...args: unknown[]) => {
    request = args;
    return response(200, { success: true, stdout: 'Hello\n', stderr: '' });
  };

  const result = await execute({ code: 'fn main() {}', tests: false }, { fetchImpl });

  assert.equal(request[0], PLAYGROUND_ENDPOINT);
  const init = request[1] as { method: string; headers: Record<string, string>; body: string; signal: AbortSignal };
  assert.equal(init.method, 'POST');
  assert.equal(init.headers['content-type'], 'application/json');
  assert.deepEqual(JSON.parse(init.body), {
    code: 'fn main() {}', channel: 'stable', mode: 'debug', edition: '2021',
    crateType: 'bin', tests: false,
  });
  assert.ok(init.signal instanceof AbortSignal);
  assert.deepEqual(result, { kind: 'ok', stdout: 'Hello\n', stderr: '' });
});

test('maps compiler failures and hidden test failures', async () => {
  const compileError = await execute({ code: 'broken', tests: false }, {
    fetchImpl: async () => response(200, { success: false, stdout: '', stderr: 'error[E0382]: use of moved value' }),
  });
  assert.deepEqual(compileError, {
    kind: 'compile-error', stdout: '', stderr: 'error[E0382]: use of moved value',
  });

  const testFailure = await execute({ code: 'tested', tests: true }, {
    fetchImpl: async () => response(200, {
      success: false,
      stdout: 'test hidden_tests::greets_rust ... FAILED\ntest hidden_tests::handles_empty ... FAILED\n',
      stderr: 'test result: FAILED',
    }),
  });
  assert.deepEqual(testFailure, {
    kind: 'test-failed',
    stdout: 'test hidden_tests::greets_rust ... FAILED\ntest hidden_tests::handles_empty ... FAILED\n',
    stderr: 'test result: FAILED',
    failingTests: ['greets_rust', 'handles_empty'],
  });
});

test('maps rate limiting, server errors, network errors, and timeouts without leaking exceptions', async () => {
  assert.deepEqual(await execute({ code: '', tests: false }, {
    fetchImpl: async () => response(429),
  }), { kind: 'rate-limited', stdout: '', stderr: '' });

  assert.deepEqual(await execute({ code: '', tests: false }, {
    fetchImpl: async () => response(503),
  }), { kind: 'unavailable', stdout: '', stderr: '' });

  assert.deepEqual(await execute({ code: '', tests: false }, {
    fetchImpl: async () => { throw new TypeError('private network detail'); },
  }), { kind: 'unavailable', stdout: '', stderr: '' });

  let timeoutSignal: AbortSignal | undefined;
  const timedOut = await execute({ code: '', tests: false }, {
    timeoutMs: 1,
    fetchImpl: (_url: string, { signal }: { signal: AbortSignal }) => new Promise<never>((_resolve, reject) => {
      timeoutSignal = signal;
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    }),
  });
  assert.equal(timeoutSignal!.aborted, true);
  assert.deepEqual(timedOut, { kind: 'unavailable', stdout: '', stderr: '' });
});
