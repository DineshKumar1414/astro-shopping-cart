export type ProductInput = {
  id: string;
  name: string;
  price: number;
  stock: number;
};

export class Product {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly stock: number;

  constructor({ id, name, price, stock }: ProductInput) {
    if (!id.trim()) {
      throw new Error('Product id is required.');
    }

    if (!name.trim()) {
      throw new Error('Product name is required.');
    }

    if (price <= 0) {
      throw new Error('Product price must be greater than zero.');
    }

    if (stock < 0) {
      throw new Error('Product stock cannot be negative.');
    }

    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
  }
}
