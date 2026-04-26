// @vitest-environment jsdom

import React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import RouteSuspense from '../src/components/RouteSuspense';

describe('RouteSuspense', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('renders a fallback first, then lazy route content', async () => {
    let resolveLazy: (() => void) | null = null;
    const lazyReady = new Promise<void>((resolve) => {
      resolveLazy = resolve;
    });

    const LazyRoute = React.lazy(async () => {
      await lazyReady;
      return { default: () => React.createElement('div', null, 'Lazy route ready') };
    });

    await act(async () => {
      root.render(
        React.createElement(
          RouteSuspense,
          null,
          React.createElement(LazyRoute)
        )
      );
    });

    expect(container.querySelector('[data-testid="route-loading-fallback"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Lazy route ready');

    resolveLazy?.();

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(container.querySelector('[data-testid="route-loading-fallback"]')).toBeNull();
    expect(container.textContent).toContain('Lazy route ready');
  });
});
