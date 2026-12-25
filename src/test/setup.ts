import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement scrolling APIs used by YARL — stub them
Object.defineProperty(window, "scrollTo", { writable: true, value: () => {} });
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

// jsdom lacks ResizeObserver — cmdk requires it
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.defineProperty(window, "ResizeObserver", {
  writable: true,
  value: MockResizeObserver,
});
Object.defineProperty(global, "ResizeObserver", {
  writable: true,
  value: MockResizeObserver,
});

// jsdom lacks the Web Animations API
Element.prototype.animate = () => ({}) as Animation;

// Mock matchMedia for prefers-reduced-motion
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
