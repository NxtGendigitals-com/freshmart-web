'use client';

import { io } from 'socket.io-client';
import { SOCKET_URL, getToken } from './api';

// Single shared connection. The backend rejects unauthenticated sockets
// (JWT middleware), so we only ever connect once a token exists and we
// re-send the freshest token on every (re)connect.
let socket = null;

function createSocket() {
  const s = io(SOCKET_URL, {
    auth: { token: getToken() },
    transports: ['websocket'],
    autoConnect: false,        // connect explicitly once we have a token
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });
  // Always present the current token — survives access-token refresh.
  s.io.on('reconnect_attempt', () => { s.auth = { token: getToken() }; });
  return s;
}

// Singleton accessor — never creates a duplicate connection. Opportunistically
// connects when a token is available so callers that attach listeners on mount
// start receiving events as soon as the user is authenticated.
export function getSocket() {
  if (!socket) socket = createSocket();
  if (getToken() && !socket.connected && !socket.active) {
    socket.auth = { token: getToken() };
    socket.connect();
  }
  return socket;
}

// Reconcile the socket with the current auth state. Call on login, logout and
// token refresh:
//  - token now present  → (re)connect with it
//  - token now absent    → drop the connection
export function syncSocketAuth() {
  const token = getToken();
  if (!token) { if (socket) socket.disconnect(); return; }
  if (!socket) socket = createSocket();
  socket.auth = { token };
  if (socket.connected) { socket.disconnect(); socket.connect(); }
  else socket.connect();
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
