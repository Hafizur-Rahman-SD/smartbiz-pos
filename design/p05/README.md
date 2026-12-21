# SmartBiz POS UI review

Open [the prototype](index.html) in a browser. The POS opens with a sample cart. Try a barcode such as `100003`, take a sample cash payment and open the receipt. The Owner/Cashier switch, Bangla/English switch and themes are available in the header. The sidebar profile opens the identity screens. All preview changes live in memory and reset on reload.

## Visual direction

The proposed visual system uses a dark evergreen navigation rail, quiet light surfaces, a green primary action and product photos for quick recognition. Dark mode uses the same layout and semantic controls. The preview uses neutral sample prices and an example shop VAT setting to illustrate the separate VAT line and the cash change calculation. [Design tokens](styles.css)

| Token | Light | Dark |
|---|---|---|
| Canvas / panel | `#f5f7f4` / `#ffffff` | `#131c18` / `#1a2721` |
| Text / secondary text | `#17271f` / `#526258` | `#eef6f1` / `#b1c4b8` |
| Primary action / label | `#17684e` / `#ffffff` | `#9de0be` / `#153a2b` |
| Border / selection | `#dae3dc` / `#e3f1e9` | `#374b40` / `#2a473a` |
| Keyboard focus | `#a44d0c` | `#f8bb84` |

Desktop checkout keeps products and the cash order side by side. Narrow screens move the order below the catalog and provide a jump link. Use 14px panel corners, 9px form control corners, a 24px desktop column gap, and a Segoe UI/Nirmala UI system stack to support Latin and Bangla. Product images are original generated packshots for the prototype.

## MVP route map

| Proposed application route | Preview | Access |
|---|---|---|
| `/sign-in`, `/register`, `/reset-password`, `/verify-email` | `#sign-in`, `#register`, `#reset`, `#verify` | Public identity entry |
| `/dashboard` | `#dashboard` | Owner. Show committed sales, invoices and current low stock. |
| `/pos` | `#pos` | Owner and Cashier. Find or scan, change quantities, confirm cash and open the receipt. |
| `/products` | `#products` | Owner. Add, edit and archive products; show unit cost. Cashier looks up sellable items in POS. |
| `/inventory` | `#inventory` | Owner. View balances, record a signed adjustment and see movement history. |
| `/receipts` and `/receipts/{saleId}` | `#receipts` and receipt dialog | Owner can see the organization's receipts. Cashier can see their own receipts in the assigned location. |
| `/settings` | `#settings` | Owner. Location VAT and cashier invitations. |

For live routes, show a loading state while retrieving server data, a meaningful empty state for no results, and a retry action when a request can be repeated safely. Route unauthorized users to sign-in and show an accessible permission message on forbidden actions. For checkout, keep the cart on validation errors, obtain a new quote on price change, and replay a pending submission with its original idempotency key. Show new invoice data only after the server commits the sale. [P03 interfaces](../../docs/p03-system-design.md#api--mvp-interfaces)

## Reference review, 2026-12-21

- Make name, SKU and barcode entry available from the same search field. [Shopify POS product search](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/inventory-management/searching-for-products)
- Keep cashier product tiles and order controls within reach during a sale. [Lightspeed Retail Sell screen](https://x-series-support.lightspeedhq.com/hc/en-us/articles/25534062778651-Using-the-Retail-POS-Sell-screen)
- Keep cash entry separate from final receipt actions. [Square cash checkout](https://squareup.com/help/us/en/article/5177-accept-cash-checks-and-other-tender)
- Use visible keyboard focus and keep narrow layouts free from controls that obscure focused elements. [W3C WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
