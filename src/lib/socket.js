'use client';

import { io } from 'socket.io-client';
import { SOCKET_URL, getToken } from './api';

let socket = null;

export function getSocket() {
  if (socket && socket.connected) return socket;
  socket = io(SOCKET_URL, {
    auth: { token: getToken() },
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}
