/**
 * Words shown in the example explainer visual (CommitMessage.astro).
 * Timings are in astro.config.mjs (PUBLIC_EXAMPLE_VIZ_TIMINGS).
 */
export const commit = {
  change: 'You fixed a bug: the editor lost text on reload.',
  messages: [
    { text: 'stuff', kind: 'Says nothing' },
    { text: 'fixed it', kind: 'Fixed what?' },
    { text: 'update editor', kind: 'No reason' },
    { text: 'Keep unsaved text when the editor reloads', kind: 'Clear' },
  ],
};
