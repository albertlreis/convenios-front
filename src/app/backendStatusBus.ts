export type BackendSignalStatus = "up" | "down";

type Listener = (status: BackendSignalStatus) => void;

const listeners = new Set<Listener>();

let lastSignal: BackendSignalStatus | null = null;

export function emitBackendSignal(status: BackendSignalStatus) {
  lastSignal = status;
  listeners.forEach((listener) => listener(status));
}

export function subscribeBackendSignal(listener: Listener, emitCurrent = false) {
  listeners.add(listener);

  if (emitCurrent && lastSignal) {
    listener(lastSignal);
  }

  return () => {
    listeners.delete(listener);
  };
}
