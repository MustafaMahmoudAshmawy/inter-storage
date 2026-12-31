export const sendP2P = async (targetPeerId: string, payload: unknown): Promise<void> => {
  try {
    const module = await import('peerjs');
    const Peer = module.Peer || (module as any).default;
    if (!Peer) return;

    const peer = new Peer();
    const timeout = setTimeout(() => {
      try {
        peer.destroy();
      } catch {}
    }, 8000);

    peer.on('open', () => {
      try {
        const conn = peer.connect(targetPeerId, { reliable: true });
        conn.on('open', () => {
          conn.send(payload);
          setTimeout(() => {
            clearTimeout(timeout);
            try {
              conn.close();
              peer.destroy();
            } catch {}
          }, 500);
        });
        conn.on('error', () => {
          clearTimeout(timeout);
          try {
            peer.destroy();
          } catch {}
        });
      } catch {
        clearTimeout(timeout);
        try {
          peer.destroy();
        } catch {}
      }
    });

    peer.on('error', () => {
      clearTimeout(timeout);
      try {
        peer.destroy();
      } catch {}
    });
  } catch (e) {
    console.warn('P2P send skipped:', e);
  }
};
