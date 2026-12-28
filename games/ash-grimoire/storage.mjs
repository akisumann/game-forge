const key = 'game-forge:ash-grimoire:v1';
export function save(state) {
  try { localStorage.setItem(key, JSON.stringify({version:1,state})); } catch {}
}
export function restore() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data?.version === 1 && Array.isArray(data.state?.D)) return data.state;
  } catch {}
  return null;
}
export function clear() {
  try { localStorage.removeItem(key); } catch {}
}
