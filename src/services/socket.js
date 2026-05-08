import { io } from 'socket.io-client';
import { SOCKET_URL, SOCKET_PATH } from '../config/backend';

export function createSocket() {
  return io(SOCKET_URL, {
    path: SOCKET_PATH,
    transports: ['websocket', 'polling'],
    autoConnect: true,
  });
}

