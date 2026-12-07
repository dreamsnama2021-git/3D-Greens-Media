// Shared state between the homepage scene (always mounted in the root layout) and the open page (a route).
// The scene fills in the functions when it starts; the page reads them when it opens and closes.
let full = false;
export const bus = {
  detailOpen: -1,      // index of the open page, -1 on the homepage
  // the page fully covers the scene: the scene stops drawing, and its layers are hidden (body.scene-off) so the
  // browser stops compositing a dozen full-screen layers nobody can see under the page
  get detailFull() { return full; },
  set detailFull(v) { full = !!v; if (typeof document !== 'undefined') document.body.classList.toggle('scene-off', full); },
  clipFrom: null,
  fromCard: false,     // the open page grew out of its card on the homepage      // card rectangle the page grows out of (set when a card is clicked)
  depth: 0,            // pages opened inside the app since the homepage (for Back)
  navigate: () => {},
  open: () => {},
  cardRect: null,
  snapToCard: null,
  pauseScene: () => {},
  resumeScene: () => {},
  scrollToEnd: () => {},
};
