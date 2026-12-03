// Shared state between the homepage scene (always mounted in the root layout) and the open page (a route).
// The scene fills in the functions when it starts; the page reads them when it opens and closes.
export const bus = {
  detailOpen: -1,      // index of the open page, -1 on the homepage
  detailFull: false,   // the page fully covers the scene (the scene stops drawing)
  clipFrom: null,      // card rectangle the page grows out of (set when a card is clicked)
  depth: 0,            // pages opened inside the app since the homepage (for Back)
  navigate: () => {},
  open: () => {},
  cardRect: null,
  snapToCard: null,
  pauseScene: () => {},
  resumeScene: () => {},
  scrollToEnd: () => {},
};
