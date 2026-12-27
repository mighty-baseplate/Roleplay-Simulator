import { useSyncExternalStore } from "react"

// A value kept in localStorage and shared by every component that uses it.
export function createStoredValue<T extends object>(key: string, initial: T) {
  let value = initial
  let loaded = false
  const listeners = new Set<() => void>()

  function read() {
    try {
      const saved = localStorage.getItem(key)
      value = saved ? { ...initial, ...JSON.parse(saved) } : initial
    } catch {
      value = initial
    }
  }

  function get(): T {
    if (!loaded && typeof window !== "undefined") {
      read()
      loaded = true
    }
    return value
  }

  function set(changes: Partial<T>) {
    value = { ...get(), ...changes }
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Private windows can refuse storage. The value still holds until the tab closes.
    }
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return
      read()
      listener()
    }
    listeners.add(listener)
    window.addEventListener("storage", onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener("storage", onStorage)
    }
  }

  return { set, use: () => useSyncExternalStore(subscribe, get, () => initial) }
}
