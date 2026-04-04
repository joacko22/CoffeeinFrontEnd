import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} from '../cartSlice';

const initialState = { items: [], total: 0 };

const espresso = { id: 'p1', name: 'Espresso', price: 3.5 };
const latte    = { id: 'p2', name: 'Latte',    price: 4.0 };

describe('cartSlice', () => {
  it('returns the initial state', () => {
    expect(cartReducer(undefined, { type: '@@INIT' })).toEqual(initialState);
  });

  describe('addToCart', () => {
    it('adds a new item with quantity 1', () => {
      const state = cartReducer(initialState, addToCart(espresso));
      expect(state.items).toHaveLength(1);
      expect(state.items[0]).toEqual({ ...espresso, quantity: 1 });
    });

    it('increments quantity when the same item is added again', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        addToCart(espresso));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].quantity).toBe(2);
    });

    it('adds different items as separate entries', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        addToCart(latte));
      expect(state.items).toHaveLength(2);
    });

    it('recalculates total on add', () => {
      let state = cartReducer(initialState, addToCart(espresso)); // 3.50
      state     = cartReducer(state,        addToCart(espresso)); // 7.00
      state     = cartReducer(state,        addToCart(latte));    // 11.00
      expect(state.total).toBeCloseTo(11.0);
    });
  });

  describe('removeFromCart', () => {
    it('removes the item with the given id', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        addToCart(latte));
      state     = cartReducer(state,        removeFromCart('p1'));
      expect(state.items).toHaveLength(1);
      expect(state.items[0].id).toBe('p2');
    });

    it('does nothing when the id does not exist', () => {
      const state = cartReducer(initialState, removeFromCart('nonexistent'));
      expect(state.items).toHaveLength(0);
    });

    it('recalculates total after removal', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        addToCart(latte));
      state     = cartReducer(state,        removeFromCart('p1'));
      expect(state.total).toBeCloseTo(4.0);
    });

    it('sets total to 0 when all items are removed', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        removeFromCart('p1'));
      expect(state.total).toBe(0);
    });
  });

  describe('updateQuantity', () => {
    it('updates the quantity of an existing item', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        updateQuantity({ id: 'p1', quantity: 5 }));
      expect(state.items[0].quantity).toBe(5);
    });

    it('recalculates total after quantity update', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        updateQuantity({ id: 'p1', quantity: 4 }));
      expect(state.total).toBeCloseTo(14.0);
    });

    it('does nothing when the id does not exist', () => {
      const state = cartReducer(initialState, updateQuantity({ id: 'ghost', quantity: 3 }));
      expect(state.items).toHaveLength(0);
    });
  });

  describe('clearCart', () => {
    it('empties the items array and resets total to 0', () => {
      let state = cartReducer(initialState, addToCart(espresso));
      state     = cartReducer(state,        addToCart(latte));
      state     = cartReducer(state,        clearCart());
      expect(state.items).toHaveLength(0);
      expect(state.total).toBe(0);
    });
  });
});
