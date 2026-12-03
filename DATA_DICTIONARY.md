# EcomPulse — Data Dictionary

## Order Identifiers
- `orders.id` (UUID): Internal immutable EcomPulse primary key.
- `orders.youcan_order_id` (TEXT): Original order identifier from YouCan. Unique per tenant.
- `orders.ecotrack_export_ref` (TEXT, nullable): Temporary daily export reference generated during Google Apps Script -> Ecotrack export. Must not be treated as a permanent tracking key.
- `orders.dhd_tracking_id` (TEXT, nullable): Permanent carrier tracking identifier assigned by DHD EcoTrack.

## Delivery & Location Fields
- `delivery_method`: `'home'` | `'stopdesk'`
- `wilaya_code`: Algerian wilaya code (e.g., `'16'`, `'25'`).
- `wilaya_name`: Supports Arabic, French, and English names.
- `total_amount_dzd`: `NUMERIC(12, 2)` in Algerian Dinars (DZD).
