# Cabinets for admin, manager and dropshipper — design (approved 2026-12-22)

## Intent
One shared cabinet, modelled on the dropshipper reference screenshots, where the menu and
actions depend on the role. Saves design work. Frontend only for now.

## Sections by role
| Section | dropshipper | manager | admin |
|---|---|---|---|
| Головна | own | own | store |
| Замовлення | own | all, can change status | all |
| Каталог (drop price, cart) | yes | - | yes |
| Товари (add, edit) | - | yes | yes |
| Категорії, Банери | - | yes | yes |
| Статистика, Фінанси | own | - (admin may grant) | store |
| Користувачі (create manager, set rights) | - | - | yes |
| Партнери (empty for now; the owner will advertise services there) | yes | - | yes |

## Constraints
- DropUp blue/cyan palette, light and dark themes, 360 / 768 / 1280px. On phones the menu
  is a drawer and tables become cards.
- BEM, Ukrainian UI, English code, no inline styles, no `!important`, no new libraries.
- Server is not changed. Role checks are interface-only until the backend stage.
- Orders, finance, statistics and users are demo data. Edits last until reload and do not
  reach the public site.
- A role switcher exists only in development builds.

## Non-goals
Fulfillment, landing pages, CRM integrations, partner logos, seasonal decorations,
Excel export, language and currency switchers.

## Approaches
- **One cabinet filtered by permissions (chosen).** One set of components.
- Three separate cabinets. Triples the same code; rejected.
