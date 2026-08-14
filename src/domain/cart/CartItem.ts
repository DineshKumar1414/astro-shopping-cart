export class CartItem {
  readonly productId: string;
  readonly productName: string;
  readonly unitPrice: number;
  quantity: number;

  constructor({ productId, productName, unitPrice, quantity }: {
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
  }) {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0.');
    this.productId = productId;
    this.productName = productName;
    this.unitPrice = unitPrice;
    this.quantity = quantity;
  }

  get total(): number {
    return Number((this.unitPrice * this.quantity).toFixed(2));
  }
}
