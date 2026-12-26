import { persisted } from '@reely/dommy-kit';

// Kept in localStorage under
// "cart", and in step across tabs.
export const cart = persisted('cart', [{ item: 'Tea', count: 1 }]);

// Store plain data, and write a new array to change it.
export const addItem = (item: string): void => {
  cart.value = [...cart.value, { item, count: 1 }];
};
