CREATE TABLE `products` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `price` integer NOT NULL,
  `stock` integer NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `carts` (
  `id` text PRIMARY KEY NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `cart_items` (
  `id` text PRIMARY KEY NOT NULL,
  `cart_id` text NOT NULL,
  `product_id` text NOT NULL,
  `quantity` integer NOT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL,
  UNIQUE(`cart_id`, `product_id`)
);
