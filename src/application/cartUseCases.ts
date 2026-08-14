import { Cart } from '../domain/cart';
import { Product } from '../domain/product';

export type CartRepository = {
  getById?: (cartId: string) => Cart | null | Promise<Cart | null>;
  findById?: (cartId: string) => Cart | null | Promise<Cart | null>;
  save: (cartIdOrCart: string | Cart, cart?: Cart) => Cart | Promise<Cart>;
  delete?: (cartId: string) => void | Promise<void>;
};

export const seedProducts: Product[] = [
  new Product({ id: 'p-1', name: 'Wireless Mouse', price: 29.99, stock: 10 }),
  new Product({ id: 'p-2', name: 'Mechanical Keyboard', price: 89.5, stock: 7 }),
  new Product({ id: 'p-3', name: '4K Monitor', price: 299.99, stock: 5 }),
  new Product({ id: 'p-4', name: 'USB-C Hub', price: 49.0, stock: 12 }),
];

export function getProducts(): Product[] {
  return seedProducts.map((product) => new Product({ ...product }));
}

export function findProductById(productId: string): Product | undefined {
  return seedProducts.find((product) => product.id === productId);
}

export function createCartSummary(cart: Cart) {
  const items = cart.items ?? [];

  const getFiniteNumber = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

  const getLineTotal = (item: any): number => {
    const price = getFiniteNumber(item.price ?? item.unitPrice, 0);
    const quantity = getFiniteNumber(item.quantity, 0);
    const lineTotal =
      typeof item.lineTotal === 'number' && Number.isFinite(item.lineTotal)
        ? item.lineTotal
        : typeof item.total === 'number' && Number.isFinite(item.total)
          ? item.total
          : price * quantity;

    return Number(lineTotal.toFixed(2));
  };

  const subtotal = items.reduce((sum, item) => sum + getLineTotal(item), 0);

  return {
    itemCount: cart.itemCount ?? items.reduce((count, item) => count + getFiniteNumber(item.quantity, 0), 0),
    subtotal: Number(subtotal.toFixed(2)),
    currency: 'USD',
    items: items.map((item) => {
      const price = getFiniteNumber(item.price ?? item.unitPrice, 0);
      const quantity = getFiniteNumber(item.quantity, 0);
      const lineTotal = getLineTotal(item);

      return {
        productId: item.productId,
        name: item.name ?? item.productName,
        price: Number(price.toFixed(2)),
        quantity,
        lineTotal: Number(lineTotal.toFixed(2)),
      };
    }),
  };
}

export function addItemToCart({
  repo,
  cartId,
  productId,
  quantity,
}: {
  repo: CartRepository;
  cartId: string;
  productId: string;
  quantity: number;
}): Cart {
  const product = findProductById(productId);

  if (!product) {
    throw new Error('Product not found.');
  }

  const cart = repo.getById ? repo.getById(cartId) : repo.findById ? repo.findById(cartId) : null;
  const existingCart = cart ?? new Cart();
  existingCart.addItem(product, quantity);

  if (repo.save.length >= 2) {
    return repo.save(cartId, existingCart) as Cart;
  }

  return repo.save(existingCart) as Cart;
}

export function updateItemQuantity({
  repo,
  cartId,
  productId,
  quantity,
}: {
  repo: CartRepository;
  cartId: string;
  productId: string;
  quantity: number;
}): Cart {
  const cart = repo.getById ? repo.getById(cartId) : repo.findById ? repo.findById(cartId) : null;

  if (!cart) {
    throw new Error('Cart not found.');
  }

  cart.updateQuantity(productId, quantity);

  if (repo.save.length >= 2) {
    return repo.save(cartId, cart) as Cart;
  }

  return repo.save(cart) as Cart;
}

export function removeItemFromCart({
  repo,
  cartId,
  productId,
}: {
  repo: CartRepository;
  cartId: string;
  productId: string;
}): Cart {
  const cart = repo.getById ? repo.getById(cartId) : repo.findById ? repo.findById(cartId) : null;

  if (!cart) {
    throw new Error('Cart not found.');
  }

  cart.removeItem(productId);

  if (repo.save.length >= 2) {
    return repo.save(cartId, cart) as Cart;
  }

  return repo.save(cart) as Cart;
}

export function clearCart({ repo, cartId }: { repo: CartRepository; cartId: string }): Cart {
  const cart = repo.getById ? repo.getById(cartId) : repo.findById ? repo.findById(cartId) : null;
  const existingCart = cart ?? new Cart();
  existingCart.clear();

  if (repo.save.length >= 2) {
    return repo.save(cartId, existingCart) as Cart;
  }

  return repo.save(existingCart) as Cart;
}

export function getCartSummary({ repo, cartId }: { repo: CartRepository; cartId: string }) {
  const cart = repo.getById ? repo.getById(cartId) : repo.findById ? repo.findById(cartId) : null;
  return createCartSummary(cart ?? new Cart());
}
