import { useSyncExternalStore } from 'react'

/** Devices that may show the tandem check-in, each paired with one day. Prototype state only. */
export interface Kiosk { id: string; dayId: string; name: string; at: string }
let list: Kiosk[] = []
/** The device in front of us, when it is paired. */
let here: string | undefined
const listeners = new Set<() => void>()
const set = (next: Kiosk[]) => { list = next; listeners.forEach((l) => l()) }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

/** The code the manifest shows for a day. */
export const kioskCode = (dayId: string) => String((Number(dayId.replace(/\D/g, '')) * 7919) % 900000 + 100000)

export function useKiosks(dayId: string) {
  const all = useSyncExternalStore(subscribe, () => list)
  return {
    devices: all.filter((k) => k.dayId === dayId),
    here: all.find((k) => k.id === here && k.dayId === dayId),
    pair: (name: string) => { here = `kd-${Date.now()}`; set([...list, { id: here, dayId, name, at: new Date().toTimeString().slice(0, 5) }]) },
    remove: (id: string) => set(list.filter((k) => k.id !== id)),
  }
}
