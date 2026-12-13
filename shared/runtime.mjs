// Pure utilities. No DOM, network or implicit storage access.
export function createRng(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw new RangeError('seed must be an unsigned 32-bit integer');
  let state = seed >>> 0;
  return {
    next() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    },
    getState() { return state; }
  };
}

export function createSaveStore({storage, gameId, version, validate = () => true}) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(gameId) || !Number.isInteger(version) || version < 1)
    throw new TypeError('Invalid game ID or save version');
  const key = 'game-forge:save:' + gameId;
  return {
    key,
    load() {
      try {
        const raw = storage.getItem(key);
        if (raw === null) return {ok:true, status:'empty'};
        const value = JSON.parse(raw);
        if (!value || typeof value !== 'object' || !Number.isInteger(value.version))
          return {ok:false, status:'invalid'};
        if (value.version !== version) return {ok:false, status:'version-mismatch'};
        if (!Object.hasOwn(value,'data') || !validate(value.data))
          return {ok:false, status:'invalid'};
        return {ok:true, status:'loaded', data:value.data};
      } catch { return {ok:false, status:'read-error'}; }
    },
    save(data) {
      try {
        const current = this.load();
        if (!current.ok) return current; // Do not overwrite corrupt or unsupported saves.
        if (!validate(data) || data === undefined) return {ok:false, status:'invalid'};
        const raw = JSON.stringify({version,data});
        if (!Object.hasOwn(JSON.parse(raw),'data') || !validate(JSON.parse(raw).data))
          return {ok:false, status:'invalid'};
        storage.setItem(key,raw);
        return {ok:true, status:'saved'};
      } catch { return {ok:false, status:'write-error'}; }
    }
  };
}

export function createDebugLog(limit=100) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new RangeError('Invalid limit');
  const entries = [];
  return {
    add(code) {
      // Only allow short event codes; callers must not supply secrets or player data.
      if (typeof code !== 'string' || !/^[a-z0-9_.-]{1,64}$/i.test(code))
        throw new TypeError('Invalid debug code');
      entries.push({at:new Date().toISOString(), code});
      if (entries.length > limit) entries.shift();
    },
    snapshot() { return entries.map(entry => ({...entry})); },
    clear() { entries.length=0; }
  };
}
