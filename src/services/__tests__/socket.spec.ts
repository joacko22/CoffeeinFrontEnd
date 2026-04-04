import { io } from 'socket.io-client';
import socketService from '../socket';

// Mock socket.io-client
const mockSocket = {
  connected: false,
  on: jest.fn(),
  off: jest.fn(),
  emit: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn().mockReturnThis(),
  auth: {} as Record<string, any>,
};

jest.mock('socket.io-client', () => ({
  io: jest.fn(() => mockSocket),
}));

jest.mock('../storage', () => ({
  __esModule: true,
  default: { getToken: jest.fn().mockResolvedValue('test-token') },
}));

describe('SocketService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset internal socket state between tests
    (socketService as any).socket = null;
    mockSocket.connected = false;
  });

  describe('connect', () => {
    it('creates a socket.io connection', () => {
      socketService.connect();
      expect(io).toHaveBeenCalled();
    });

    it('registers connect and disconnect lifecycle listeners', () => {
      socketService.connect();
      expect(mockSocket.on).toHaveBeenCalledWith('connect', expect.any(Function));
      expect(mockSocket.on).toHaveBeenCalledWith('disconnect', expect.any(Function));
    });

    it('does not create a second socket when already connected', () => {
      mockSocket.connected = true;
      (socketService as any).socket = mockSocket;
      socketService.connect();
      expect(io).not.toHaveBeenCalled();
    });
  });

  describe('authenticate', () => {
    it('attaches token to socket.auth and reconnects', async () => {
      (socketService as any).socket = mockSocket;
      await socketService.authenticate();
      expect(mockSocket.auth).toMatchObject({ token: 'test-token' });
      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect(mockSocket.connect).toHaveBeenCalled();
    });
  });

  describe('disconnect', () => {
    it('calls socket.disconnect and nullifies the internal socket', () => {
      (socketService as any).socket = mockSocket;
      socketService.disconnect();
      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect((socketService as any).socket).toBeNull();
    });
  });

  describe('emit', () => {
    it('forwards event and data to the socket', () => {
      (socketService as any).socket = mockSocket;
      socketService.emit('sendMessage', { content: 'Hi' });
      expect(mockSocket.emit).toHaveBeenCalledWith('sendMessage', { content: 'Hi' });
    });
  });

  describe('on / off', () => {
    it('registers an event listener via socket.on', () => {
      (socketService as any).socket = mockSocket;
      const cb = jest.fn();
      socketService.on('messageReceived', cb);
      expect(mockSocket.on).toHaveBeenCalledWith('messageReceived', cb);
    });

    it('removes a specific callback with socket.off', () => {
      (socketService as any).socket = mockSocket;
      const cb = jest.fn();
      socketService.off('messageReceived', cb);
      expect(mockSocket.off).toHaveBeenCalledWith('messageReceived', cb);
    });

    it('removes all listeners for an event when no callback is provided', () => {
      (socketService as any).socket = mockSocket;
      socketService.off('messageReceived');
      expect(mockSocket.off).toHaveBeenCalledWith('messageReceived');
    });
  });

  describe('getSocket', () => {
    it('returns the current socket instance', () => {
      (socketService as any).socket = mockSocket;
      expect(socketService.getSocket()).toBe(mockSocket);
    });

    it('returns null when not connected', () => {
      expect(socketService.getSocket()).toBeNull();
    });
  });
});
