const SHORTS_TITLE = "shorts";
const SHORTS_LINK_SELECTORS = [
  "a[href^=\"/shorts/\"]",
  "a[href*='youtube.com/shorts/']"
];
const SHORTS_SHELF_SELECTORS = [
  "ytd-reel-shelf-renderer",
  "ytd-rich-shelf-renderer[is-shorts]",
  "ytd-rich-section-renderer",
  "ytd-item-section-renderer"
];
const SHORTS_TAB_SELECTORS = [
  "ytd-guide-entry-renderer a[title='Shorts']",
  "a#endpoint[title='Shorts']",
  "tp-yt-paper-tab"
];

const processedNodes = new WeakSet();

const isElement = (node) => node instanceof HTMLElement;

const getText = (node) => (node?.textContent || "").trim().toLowerCase();

const hasShortsTitle = (node) => getText(node).includes(SHORTS_TITLE);

const hideNode = (node) => {
  if (!node || processedNodes.has(node)) {
    return;
  }
  processedNodes.add(node);
  node.style.display = "none";
};

const removeShortsShelves = (root) => {
  SHORTS_SHELF_SELECTORS.forEach((selector) => {
    root.querySelectorAll(selector).forEach((shelf) => {
      const header = shelf.querySelector(
        "#title-container, #title, h2, h3, span.ytd-rich-shelf-renderer"
      );
      if (hasShortsTitle(header) || shelf.hasAttribute("is-shorts")) {
        hideNode(shelf);
      }
      if (shelf.querySelector("ytd-reel-shelf-renderer")) {
        hideNode(shelf);
      }
    });
  });
};

const removeShortsLinks = (root) => {
  SHORTS_LINK_SELECTORS.forEach((selector) => {
    root.querySelectorAll(selector).forEach((link) => {
      const card = link.closest(
        "ytd-rich-item-renderer, ytd-video-renderer, ytd-grid-video-renderer, ytd-compact-video-renderer"
      );
      hideNode(card || link);
    });
  });
};

const removeShortsTabs = (root) => {
  SHORTS_TAB_SELECTORS.forEach((selector) => {
    root.querySelectorAll(selector).forEach((tab) => {
      if (hasShortsTitle(tab)) {
        const container = tab.closest("ytd-guide-entry-renderer, tp-yt-paper-tab");
        hideNode(container || tab);
      }
    });
  });
};

const cleanupShorts = (root = document) => {
  removeShortsShelves(root);
  removeShortsLinks(root);
  removeShortsTabs(root);
};

const observer = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    mutation.addedNodes.forEach((node) => {
      if (isElement(node)) {
        cleanupShorts(node);
      }
    });
  }
});

const startObserver = () => {
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
};

const runCleanup = () => {
  cleanupShorts();
  startObserver();
};

window.addEventListener("yt-navigate-finish", runCleanup, { passive: true });

runCleanup();
setInterval(cleanupShorts, 2000);
