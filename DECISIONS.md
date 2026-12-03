# EcomPulse — Architecture & Engineering Decisions

1. **System Font Stack over `next/font/google`**: Replaced `Geist` Google Font fetch in `src/app/layout.tsx` with system sans/mono stacks so builds succeed offline/sandboxed and render Arabic/French/English cleanly.
2. **Strict Identifier Separation**: `orders` separates `id` (UUID), `youcan_order_id`, `ecotrack_export_ref` (temporary), and `dhd_tracking_id` to prevent data corruption when daily export references rotate.
3. **Vitest v3**: Selected `vitest@^3.0.0` for compatibility with `@types/node@^20` and Next.js 16.
4. **Placeholder-Only UI**: All Phase 1 dashboard metrics are explicitly labeled as placeholders so mock data is never mistaken for live customer data.
