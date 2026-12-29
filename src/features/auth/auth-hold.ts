let held = false;
const listeners = new Set<() => void>();

export function isAuthHeld() {
  return held;
}

export function setAuthHold(value: boolean) {
  if (held === value) return;
  held = value;
  listeners.forEach((listener) => listener());
}

export function subscribeAuthHold(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
