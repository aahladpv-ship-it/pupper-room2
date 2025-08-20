export const loadState = (key='pupper_v1') => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null } catch { return null } }
export const saveState = (state, key='pupper_v1') => { try { localStorage.setItem(key, JSON.stringify(state)) } catch {} }
