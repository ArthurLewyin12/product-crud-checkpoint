import { describe, expect, it } from 'vitest';
import { ProductVm } from './product.vm';

const date = new Date('2026-12-10T10:00:00Z');
const expected = {
  name: 'Keyboard',
  price: 25.5,
  category: null,
  inStock: true,
  createdAt: date.toISOString(),
  updatedAt: date.toISOString(),
};

describe('ProductVm', () => {
  it('gives the same shape for a MongoDB document', () => {
    const vm = ProductVm.create({
      _id: '6b1ac70c95ffcb281bb1260d',
      name: 'Keyboard',
      price: 25.5,
      category: null,
      inStock: true,
      createdAt: date,
      updatedAt: date,
    });

    expect(vm).toEqual({ id: '6b1ac70c95ffcb281bb1260d', ...expected });
  });

  it('gives the same shape for a MySQL row', () => {
    const vm = ProductVm.create({
      id: 7,
      name: 'Keyboard',
      price: '25.50',
      category: null,
      in_stock: 1,
      created_at: date,
      updated_at: date,
    });

    expect(vm).toEqual({ id: '7', ...expected });
  });
});
