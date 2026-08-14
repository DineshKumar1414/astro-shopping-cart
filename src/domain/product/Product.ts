export class Product {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly stock: number;
  readonly image: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor({
    id,
    name,
    price,
    stock,
    image = null,
    createdAt = new Date(),
    updatedAt = new Date(),
  }: {
    id: string;
    name: string;
    price: number;
    stock: number;
    image?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    if (!name.trim()) throw new Error('Product name cannot be empty.');
    if (price <= 0) throw new Error('Product price must be greater than 0.');
    if (stock < 0) throw new Error('Product stock cannot be negative.');
    if (image !== null && image !== undefined && !image.trim()) {
      throw new Error('Product image cannot be empty.');
    }

    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
    this.image = image ?? null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}
