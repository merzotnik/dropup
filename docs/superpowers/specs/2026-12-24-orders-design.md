# Orders backend — design (approved 2026-12-24)

## Goal
Checkout works for real: orders, balance and dashboard metrics live in PostgreSQL.

## Approaches
- Client computes, server stores — rejected: prices could be forged.
- **Server computes from its own catalog, client only displays — chosen.**

## Rules
- The server takes drop prices and stock from `products`; money is computed in kopecks.
- Cash on delivery: every sale price >= drop price. Balance payment: balance >= cost.
- Repeating a request with the same `requestKey` returns the same order.
- Dropshipper sees own orders and transactions; manager and admin see all orders and change
  status; admin sees all transactions, manager none.
- Cancelling refunds a balance payment once; `cancelled` is final. Only new, accepted and
  sent orders can be cancelled.
- Profit is counted from `done` orders but not credited to the balance. Returns are not
  refunded automatically.
- Roles and top-ups are set by server commands until there is an admin screen.
- Metrics are computed on the client from the orders the server returns.
- Out of scope: Nova Poshta (city and branch are plain text), stock decrement, products,
  users and banners in the cabinet (still demo).
