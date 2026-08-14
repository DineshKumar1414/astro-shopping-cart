# Repository Pattern & Database Design

## Architecture Diagram

```
┌─────────────────────────────────────┐
│         API Routes (Astro)          │
└────────────────┬────────────────────┘
                 │ injects repositories
                 ▼
┌─────────────────────────────────────┐
│    Application Layer (Use Cases)    │
│  ├─ CreateProduct                  │
│  ├─ GetProduct                      │
│  ├─ UpdateProduct                   │
│  ├─ DeleteProduct                   │
│  ├─ AddToCart                       │
│  ├─ UpdateCartItem                  │
│  ├─ RemoveFromCart                  │
│  └─ GetCart                         │
└────────────────┬────────────────────┘
                 │ uses interfaces
                 ▼
┌─────────────────────────────────────┐
│      Domain Layer (Interfaces)      │
│  ├─ ProductRepository (interface)  │
│  └─ CartRepository (interface)      │
└────────────────┬────────────────────┘
                 │ implemented by
    ┌────────────┴────────────┐
    ▼                         ▼
┌──────────────┐     ┌──────────────────┐
│  In-Memory   │     │  Drizzle SQLite  │
│ Repositories │     │  Repositories    │
└──────────────┘     └──────────────────┘
```

## Dependency Inversion

### Domain Layer (no external dependencies)

**ProductRepository Interface**
```typescript
export interface ProductRepository {
  findById(id: string): Promise<Product | null> | Product | null;
  findAll(): Promise<Product[]> | Product[];
  save(product: Product): Promise<Product> | Product;
  delete(id: string): Promise<void> | void;
}
```

**CartRepository Interface**
```typescript
export interface CartRepository {
  findById(id: string): Promise<Cart | null> | Cart | null;
  save(cart: Cart): Promise<Cart> | Cart;
  delete(id: string): Promise<void> | void;
}
```

### Infrastructure Layer (implements interfaces)

**InMemoryProductRepository**
- Implements `ProductRepository`
- Uses static Map for in-memory storage
- Singleton instance: `inMemoryProductRepository`

**DrizzleProductRepository**
- Implements `ProductRepository`
- Uses Drizzle ORM with SQLite
- Singleton instance: `drizzleProductRepository`

**InMemoryCartRepository**
- Implements `CartRepository`
- Uses static Map for in-memory storage
- Supports both sync and async signatures

**DrizzleCartRepository**
- Implements `CartRepository`
- Uses Drizzle ORM with SQLite
- Full async/await support

### Application Layer (uses dependency injection)

Use cases receive repositories via constructor:

```typescript
export class CreateProduct {
  constructor(private readonly productRepository: ProductRepository) {}
  async execute(input: { id: string; name: string; price: number; stock: number }) {
    const product = new Product(input);
    return this.productRepository.save(product);
  }
}
```

### API Routes (dependency injection)

```typescript
// Product routes
const inMemoryProductRepository = new InMemoryProductRepository();
const createProduct = new CreateProduct(inMemoryProductRepository);

// Cart routes
const cartRepository = new DrizzleCartRepository();
const productRepository = new InMemoryProductRepository();
const addToCart = new AddToCart(cartRepository, productRepository);
```

## Database Schema

### products table
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### carts table
```sql
CREATE TABLE carts (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### cart_items table
```sql
CREATE TABLE cart_items (
  id TEXT PRIMARY KEY,
  cart_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(cart_id, product_id)
);
```

### Relationships
```
Product (1) ──── (*) CartItem
Cart (1) ──────── (*) CartItem
```

The `UNIQUE(cart_id, product_id)` constraint ensures a cart cannot contain multiple rows for the same product.

## Implementation Files

### Domain Interfaces
- `src/domain/product/ProductRepository.ts` - Product repository interface
- `src/domain/cart/CartRepository.ts` - Cart repository interface

### Infrastructure Implementations
- `src/infrastructure/repositories/InMemoryProductRepository.ts` - In-memory products
- `src/infrastructure/repositories/InMemoryCartRepository.ts` - In-memory carts
- `src/infrastructure/repositories/DrizzleProductRepository.ts` - Database products
- `src/infrastructure/repositories/DrizzleCartRepository.ts` - Database carts

### Database
- `src/infrastructure/db/schema.ts` - Drizzle schema with all tables
- `src/infrastructure/db/index.ts` - Database initialization

### Application Layer
- `src/application/product/CreateProduct.ts`
- `src/application/product/GetProduct.ts`
- `src/application/product/UpdateProduct.ts`
- `src/application/product/DeleteProduct.ts`
- `src/application/cart/AddToCart.ts`
- `src/application/cart/GetCart.ts`
- `src/application/cart/UpdateCartItem.ts`
- `src/application/cart/RemoveFromCart.ts`

## Benefits

1. **Testability**: Easy to mock repositories in unit tests
2. **Flexibility**: Can swap in-memory and database implementations
3. **Maintainability**: Clear separation of concerns
4. **Scalability**: Easy to add new repository implementations
5. **Type Safety**: Full TypeScript support with interfaces
