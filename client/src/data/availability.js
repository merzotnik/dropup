// The server applies the same rule to orders
export const isInStock = (product) => product.available !== false && product.stock !== 0;
