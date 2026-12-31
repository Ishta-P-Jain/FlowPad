import { browser } from 'wxt/browser';
import { ENABLED_KEY } from '../features/workspace/model';

export default defineBackground(() => {
  browser.action.onClicked.addListener(async () => {
    const { [ENABLED_KEY]: enabled } = await browser.storage.local.get(ENABLED_KEY);
    await browser.storage.local.set({ [ENABLED_KEY]: !enabled });
  });
});
