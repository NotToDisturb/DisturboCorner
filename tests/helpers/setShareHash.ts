/** Mimic the index.html script that stashes a share link hash in history.state. */
export function setShareHash(shareHash: string | undefined) {
  window.history.replaceState({ shareHash }, '');
}
