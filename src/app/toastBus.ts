export type ToastVariant = "default" | "error" | "success";

export interface ToastEvent {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

type Listener = (payload: ToastEvent) => void;

const listeners = new Set<Listener>();

export function publishToast(payload: ToastEvent) {
  listeners.forEach((listener) => listener(payload));
}

export function subscribeToast(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
