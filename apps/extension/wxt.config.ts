import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifestVersion: 3,
  manifest: {
    name: 'FlowPad',
    description: 'A floating, local-first learning workspace.',
    permissions: ['storage'],
    action: { default_title: 'Toggle FlowPad' },
  },
});
