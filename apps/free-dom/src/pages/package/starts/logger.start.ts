import { scopedLogger } from '@reely/logger';

const checkout = scopedLogger('checkout');
checkout.info('not printed: a named scope is silent until enabled');
checkout.setEnabled(true).info('cart restored'); // [[checkout]] cart restored
