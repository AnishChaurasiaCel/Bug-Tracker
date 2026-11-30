// jsdom has no `window.matchMedia`, which the theme system relies on to follow
// the OS colour scheme. This installs a minimal, controllable implementation.
import { DARK_MEDIA_QUERY } from '../utils/theme';

type ChangeListener = (event: MediaQueryListEvent) => void;

let systemPrefersDark = false;
const instances = new Set<MediaQueryListMock>();

class MediaQueryListMock extends EventTarget implements MediaQueryList {
  onchange: ((this: MediaQueryList, event: MediaQueryListEvent) => unknown) | null = null;

  constructor(readonly media: string) {
    super();
    instances.add(this);
  }

  get matches() {
    return this.media === DARK_MEDIA_QUERY && systemPrefersDark;
  }

  addListener(listener: ChangeListener | null) {
    if (listener) this.addEventListener('change', listener as EventListener);
  }

  removeListener(listener: ChangeListener | null) {
    if (listener) this.removeEventListener('change', listener as EventListener);
  }
}

export function installMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    value: (query: string) => new MediaQueryListMock(query),
    writable: true,
    configurable: true,
  });
}

/** Flips the simulated OS colour scheme and notifies every live listener. */
export function setSystemPrefersDark(value: boolean) {
  systemPrefersDark = value;
  instances.forEach((instance) => {
    const event = Object.assign(new Event('change'), { matches: instance.matches, media: instance.media });
    instance.dispatchEvent(event);
    instance.onchange?.call(instance, event as MediaQueryListEvent);
  });
}

export function resetMatchMedia() {
  systemPrefersDark = false;
  instances.clear();
}
