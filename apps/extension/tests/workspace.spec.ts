import { chromium, expect, test } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import { createServer } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { DRAFT_KEY, ENABLED_KEY } from '../features/workspace/model';

// CDP pierces the closed Shadow DOM only in the test environment.
async function inspectNote(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send('DOM.getDocument', { depth: -1, pierce: true });
    type Node = typeof root;
    function find(node: Node): Node | undefined {
      if (node.nodeName === 'TEXTAREA') return node;
      for (const child of [...(node.children ?? []), ...(node.shadowRoots ?? [])]) {
        const match = find(child);
        if (match) return match;
      }
    }
    const textarea = find(root);
    if (!textarea) return;
    const { object } = await cdp.send('DOM.resolveNode', { nodeId: textarea.nodeId });
    const { result } = await cdp.send('Runtime.callFunctionOn', {
      objectId: object.objectId, functionDeclaration: 'function() { const r = this.getBoundingClientRect(); return { text: this.value, x: r.left + r.width / 2, y: r.top + r.height / 2, disabled: this.disabled }; }',
      returnByValue: true,
    });
    return result.value as { text: string; x: number; y: number; disabled: boolean };
  } finally {
    await cdp.detach();
  }
}

async function readNote(page: Page) {
  const note = await inspectNote(page);
  return note && !note.disabled ? note.text : undefined;
}

async function clickNote(page: Page) {
  const note = await inspectNote(page);
  if (!note || note.disabled) throw new Error('Note editor is not ready');
  await page.mouse.click(note.x, note.y);
}

test('draft follows tabs, survives reload/restart and stays in fullscreen container', async () => {
  const server = createServer((_req, res) => {
    res.setHeader('Content-Type', 'text/html');
    res.end('<!doctype html><html><body><main id="player" style="background:#222;color:white;min-height:300px"><button id="full" onclick="document.getElementById(\'player\').requestFullscreen()">Fullscreen</button></main></body></html>');
  });
  await new Promise<void>(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Server failed to start');
  const url = 'http://127.0.0.1:' + address.port;
  const profile = await mkdtemp(resolve(tmpdir(), 'flowpad-'));
  const extension = resolve('.output/chrome-mv3');
  let context: BrowserContext | undefined;

  async function launch() {
    return chromium.launchPersistentContext(profile, {
      channel: 'chromium',
      executablePath: process.env.CHROMIUM_PATH || undefined,
      headless: true,
      viewport: { width: 900, height: 700 },
      args: ['--disable-extensions-except=' + extension, '--load-extension=' + extension],
    });
  }

  try {
    context = await launch();
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker');
    const a = context.pages()[0] ?? await context.newPage();
    await a.goto(url + '/a');
    await worker.evaluate(key => chrome.storage.local.set({ [key]: true }), ENABLED_KEY);
    await expect(a.locator('flowpad-workspace')).toBeAttached();
    await expect.poll(() => readNote(a)).toBe('');
    await clickNote(a);
    await a.keyboard.type('FlowPad test draft');
    await expect.poll(() => worker.evaluate(async key => ((await chrome.storage.local.get(key))[key] as { text?: string } | undefined)?.text, DRAFT_KEY)).toBe('FlowPad test draft');

    const b = await context.newPage();
    await b.goto(url + '/b');
    await expect.poll(() => readNote(b)).toBe('FlowPad test draft');
    await clickNote(b);
    await b.keyboard.press('End');
    await b.keyboard.type(' from tab B');
    await expect.poll(() => readNote(a)).toBe('FlowPad test draft from tab B');
    await b.reload();
    await expect.poll(() => readNote(b)).toBe('FlowPad test draft from tab B');

    await b.locator('#full').click();
    await expect.poll(() => b.evaluate(() => document.fullscreenElement?.id)).toBe('player');
    await expect(b.locator('#player > flowpad-workspace')).toBeAttached();
    await expect.poll(() => readNote(b)).toBe('FlowPad test draft from tab B');
    await clickNote(b);
    await b.keyboard.press('End');
    await b.keyboard.type(' fullscreen');
    await expect.poll(() => readNote(a)).toBe('FlowPad test draft from tab B fullscreen');
    await b.evaluate(() => document.exitFullscreen());
    await expect(b.locator('body > flowpad-workspace')).toBeAttached();

    await worker.evaluate(key => chrome.storage.local.set({ [key]: false }), ENABLED_KEY);
    await expect(a.locator('flowpad-workspace')).not.toBeAttached();
    await expect(b.locator('flowpad-workspace')).not.toBeAttached();
    await worker.evaluate(key => chrome.storage.local.set({ [key]: true }), ENABLED_KEY);
    await expect.poll(() => readNote(b)).toBe('FlowPad test draft from tab B fullscreen');
    await context.close();
    context = await launch();
    const reopened = await context.newPage();
    await reopened.goto(url + '/reopened');
    await expect.poll(() => readNote(reopened)).toBe('FlowPad test draft from tab B fullscreen');
  } finally {
    await context?.close();
    await rm(profile, { recursive: true, force: true });
    server.close();
  }
});
