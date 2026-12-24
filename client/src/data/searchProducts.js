// Every word of the query must appear in the name, category or article; hits come first
export function searchProducts(products, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return products
    .filter((product) => {
      const text = `${product.name} ${product.category} ${product.sku ?? ''}`.toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => Number(!!b.hit) - Number(!!a.hit));
}
