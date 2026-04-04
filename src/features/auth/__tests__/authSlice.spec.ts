import authReducer, {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  setUser,
  finishRestoring,
} from '../authSlice';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isRestoring: true,
  error: null,
};

const user = { id: 'u1', email: 'test@test.com', role: 'CUSTOMER' };

describe('authSlice', () => {
  it('returns the initial state', () => {
    expect(authReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  describe('loginStart', () => {
    it('sets isLoading to true and clears error', () => {
      const state = authReducer({ ...initialState, error: 'previous error' }, loginStart());
      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });
  });

  describe('loginSuccess', () => {
    it('authenticates the user and stores token', () => {
      const state = authReducer(
        { ...initialState, isLoading: true },
        loginSuccess({ user, token: 'jwt-abc' }),
      );
      expect(state.isAuthenticated).toBe(true);
      expect(state.user).toEqual(user);
      expect(state.token).toBe('jwt-abc');
      expect(state.isLoading).toBe(false);
      expect(state.isRestoring).toBe(false);
    });
  });

  describe('loginFailure', () => {
    it('stores the error message and clears loading and restoring flags', () => {
      const state = authReducer(
        { ...initialState, isLoading: true },
        loginFailure('Invalid credentials'),
      );
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Invalid credentials');
      expect(state.isRestoring).toBe(false);
    });
  });

  describe('logout', () => {
    it('clears user, token and resets auth flags', () => {
      const loggedIn = {
        ...initialState,
        user,
        token: 'jwt-abc',
        isAuthenticated: true,
        isRestoring: false,
      };
      const state = authReducer(loggedIn, logout());
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isRestoring).toBe(false);
    });
  });

  describe('setUser', () => {
    it('sets user and marks isAuthenticated true when user is provided', () => {
      const state = authReducer(initialState, setUser(user));
      expect(state.user).toEqual(user);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isRestoring).toBe(false);
    });

    it('sets isAuthenticated false when null is passed', () => {
      const loggedIn = { ...initialState, user, token: 'tok', isAuthenticated: true };
      const state = authReducer(loggedIn, setUser(null));
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });
  });

  describe('finishRestoring', () => {
    it('sets isRestoring to false', () => {
      const state = authReducer(initialState, finishRestoring());
      expect(state.isRestoring).toBe(false);
    });
  });
});
