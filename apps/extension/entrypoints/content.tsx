import { createRoot } from 'react-dom/client';
import { browser } from 'wxt/browser';
import { FloatingPad } from '../features/workspace/FloatingPad';
import { ENABLED_KEY, fullscreenAnchor } from '../features/workspace/model';
import css from '../features/workspace/workspace.css?inline';

export default defineContentScript({
  matches: ['http://*/*', 'https://*/*'],
  runAt: 'document_idle',
  async main(ctx) {
    const host = document.createElement('flowpad-workspace');
    host.style.setProperty('all', 'initial', 'important');
    host.style.setProperty('position', 'fixed', 'important');
    host.style.setProperty('inset', '0', 'important');
    host.style.setProperty('z-index', '2147483647', 'important');
    host.style.setProperty('pointer-events', 'none', 'important');
    const shadow = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = css;
    const container = document.createElement('div');
    shadow.append(style, container);
    const root = createRoot(container);
    let enabled = false;
    let observed = false;
    let mounted = false;

    function render() {
      const anchor = fullscreenAnchor(document);
      if (!enabled || !anchor) {
        host.remove();
        return;
      }
      if (host.parentElement !== anchor) anchor.append(host);
      if (!mounted) {
        root.render(<FloatingPad />);
        mounted = true;
      }
    }

    const onStorageChanged: Parameters<typeof browser.storage.onChanged.addListener>[0] =
      (changes, area) => {
        if (area !== 'local' || !(ENABLED_KEY in changes)) return;
        observed = true;
        enabled = changes[ENABLED_KEY].newValue === true;
        render();
      };

    browser.storage.onChanged.addListener(onStorageChanged);
    document.addEventListener('fullscreenchange', render);
    ctx.onInvalidated(() => {
      browser.storage.onChanged.removeListener(onStorageChanged);
      document.removeEventListener('fullscreenchange', render);
      root.unmount();
      host.remove();
    });

    const initial = await browser.storage.local.get(ENABLED_KEY);
    if (!observed) enabled = initial[ENABLED_KEY] === true;
    render();
  },
});
