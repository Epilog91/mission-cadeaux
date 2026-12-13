// Réseau : PeerJS (WebRTC) en vrai, BroadcastChannel en mode test (?local=1)
const PREFIX = 'mission-cadeaux-noel26-';
const LOCAL = new URLSearchParams(location.search).has('local');

export function makeCode() {
  const L = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  return Array.from({ length: 4 }, () => L[Math.floor(Math.random() * L.length)]).join('');
}

// ---------- Hôte ----------
export function createHost(code, { onMessage, onLeave, onReady, onError }) {
  const conns = new Map();
  if (LOCAL) {
    const bc = new BroadcastChannel(PREFIX + code);
    bc.onmessage = (e) => {
      const { from, to, msg, kind } = e.data;
      if (to !== 'host') return;
      if (kind === 'open') { conns.set(from, true); return; }
      if (kind === 'close') { conns.delete(from); onLeave(from); return; }
      onMessage(from, msg);
    };
    setTimeout(onReady, 50);
    return {
      send: (id, msg) => bc.postMessage({ to: id, msg }),
      broadcast: (msg) => { for (const id of conns.keys()) bc.postMessage({ to: id, msg }); },
      close: () => bc.close(),
    };
  }
  const peer = new Peer(PREFIX + code, { debug: 0 });
  peer.on('open', () => onReady());
  peer.on('error', (e) => onError && onError(e));
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (e) {} });
  peer.on('connection', (conn) => {
    conn.on('open', () => conns.set(conn.peer, conn));
    conn.on('data', (msg) => onMessage(conn.peer, msg));
    const gone = () => { if (conns.get(conn.peer) === conn) { conns.delete(conn.peer); onLeave(conn.peer); } };
    conn.on('close', gone);
    conn.on('error', gone);
  });
  return {
    send: (id, msg) => { const c = conns.get(id); if (c && c.open) c.send(msg); },
    broadcast: (msg) => { for (const c of conns.values()) if (c.open) c.send(msg); },
    close: () => peer.destroy(),
  };
}

// ---------- Invité ----------
export function joinHost(code, { onMessage, onOpen, onClose, onError }) {
  if (LOCAL) {
    const me = 'c' + Math.random().toString(36).slice(2, 8);
    const bc = new BroadcastChannel(PREFIX + code);
    bc.onmessage = (e) => { if (e.data.to === me) onMessage(e.data.msg); };
    bc.postMessage({ from: me, to: 'host', kind: 'open' });
    setTimeout(onOpen, 50);
    addEventListener('beforeunload', () => bc.postMessage({ from: me, to: 'host', kind: 'close' }));
    return { send: (msg) => bc.postMessage({ from: me, to: 'host', msg }), close: () => bc.close() };
  }
  const peer = new Peer({ debug: 0 });
  let conn = null, opened = false;
  peer.on('error', (e) => { if (!opened) onError && onError(e); });
  peer.on('open', () => {
    conn = peer.connect(PREFIX + code, { reliable: true });
    conn.on('open', () => { opened = true; onOpen(); });
    conn.on('data', onMessage);
    conn.on('close', () => onClose && onClose());
    conn.on('error', () => onClose && onClose());
    setTimeout(() => { if (!opened) onError && onError({ type: 'timeout' }); }, 12000);
  });
  return { send: (msg) => { if (conn && conn.open) conn.send(msg); }, close: () => peer.destroy() };
}
