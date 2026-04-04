import chatReducer, {
  setMessages,
  addMessage,
  setLoading,
  setError,
  clearChat,
} from '../chatSlice';

const initialState = { messages: [], isLoading: false, error: null };

const msg1 = { id: 'm1', senderId: 'u1', receiverId: 'u2', content: 'Hello', createdAt: '2024-01-01T10:00:00Z' };
const msg2 = { id: 'm2', senderId: 'u2', receiverId: 'u1', content: 'Hi!',   createdAt: '2024-01-01T10:01:00Z' };

describe('chatSlice', () => {
  it('returns the initial state', () => {
    expect(chatReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  describe('setMessages', () => {
    it('replaces messages and clears loading flag', () => {
      const state = chatReducer({ ...initialState, isLoading: true }, setMessages([msg1, msg2]));
      expect(state.messages).toEqual([msg1, msg2]);
      expect(state.isLoading).toBe(false);
    });

    it('replaces previous messages with the new array', () => {
      let state = chatReducer(initialState, setMessages([msg1]));
      state     = chatReducer(state,        setMessages([msg2]));
      expect(state.messages).toEqual([msg2]);
    });
  });

  describe('addMessage', () => {
    it('appends a new message to the list', () => {
      let state = chatReducer(initialState, setMessages([msg1]));
      state     = chatReducer(state,        addMessage(msg2));
      expect(state.messages).toHaveLength(2);
      expect(state.messages[1]).toEqual(msg2);
    });

    it('does not add a duplicate message (same id)', () => {
      let state = chatReducer(initialState, setMessages([msg1]));
      state     = chatReducer(state,        addMessage(msg1));
      expect(state.messages).toHaveLength(1);
    });

    it('adds a message when the list is empty', () => {
      const state = chatReducer(initialState, addMessage(msg1));
      expect(state.messages).toHaveLength(1);
      expect(state.messages[0]).toEqual(msg1);
    });
  });

  describe('setLoading', () => {
    it('sets isLoading to true', () => {
      const state = chatReducer(initialState, setLoading(true));
      expect(state.isLoading).toBe(true);
    });

    it('sets isLoading to false', () => {
      const state = chatReducer({ ...initialState, isLoading: true }, setLoading(false));
      expect(state.isLoading).toBe(false);
    });
  });

  describe('setError', () => {
    it('stores the error message and clears loading', () => {
      const state = chatReducer({ ...initialState, isLoading: true }, setError('Connection failed'));
      expect(state.error).toBe('Connection failed');
      expect(state.isLoading).toBe(false);
    });

    it('accepts null to clear an existing error', () => {
      const state = chatReducer({ ...initialState, error: 'old error' }, setError(null));
      expect(state.error).toBeNull();
    });
  });

  describe('clearChat', () => {
    it('empties the messages array', () => {
      let state = chatReducer(initialState, setMessages([msg1, msg2]));
      state     = chatReducer(state,        clearChat());
      expect(state.messages).toHaveLength(0);
    });
  });
});
