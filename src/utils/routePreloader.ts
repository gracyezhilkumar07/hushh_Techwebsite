/**
 * Utility for preloading React.lazy components on demand.
 * Priming the browser cache before the actual navigation event.
 */

type LazyComponent = {
  _payload?: {
    _status: number;
    _result: any;
  };
};

/**
 * Preloads a lazy component by calling its internal load function if it hasn't been loaded yet.
 */
export function preloadRoute(component: any) {
  // If the component is a React.lazy component, it will have a _payload
  // We can trigger the load by accessing the thenable
  try {
    if (component && typeof component === 'object' && 'type' in component) {
      const lazyComp = component.type as LazyComponent;
      if (lazyComp && lazyComp._payload && lazyComp._payload._status === -1) {
        // Status -1 means Uninitialized.
        // Accessing the result/loader will trigger the fetch.
        const loader = lazyComp._payload._result;


        if (typeof loader === 'function') {
          loader();
        }
      }
    } else if (typeof component === 'function' && component.preload) {
      // Custom preload pattern
      component.preload();
    }
  } catch (error) {
    console.warn('[Preloader] Failed to preload route:', error);
  }
}

/**
 * Creates a hover handler for Navbar links to trigger preloading.
 */
export const createPreloadHandler = (component: any) => () => {
  preloadRoute(component);
};
