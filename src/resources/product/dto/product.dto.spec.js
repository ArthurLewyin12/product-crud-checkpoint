import { describe, expect, it } from 'vitest';
import { CreateProductDto } from './create-product.dto';
import { UpdateProductDto } from './update-product.dto';

describe('CreateProductDto', () => {
  it('keeps the valid fields and trims the strings', () => {
    const dto = CreateProductDto.from({ name: '  Keyboard ', price: 25, category: 'Tech' });

    expect(dto).toEqual({ name: 'Keyboard', price: 25, category: 'Tech' });
  });

  it('lists every error at once', () => {
    expect(() => CreateProductDto.from({ price: '25', color: 'red' })).toThrow(
      'color is not allowed, name is required, price must be a number',
    );
  });
});

describe('UpdateProductDto', () => {
  it('accepts a single field', () => {
    expect(UpdateProductDto.from({ inStock: false })).toEqual({ inStock: false });
  });

  it('refuses an empty body', () => {
    expect(() => UpdateProductDto.from({})).toThrow('No field to update');
  });
});
