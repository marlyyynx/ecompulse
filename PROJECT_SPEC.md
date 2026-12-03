# EcomPulse — Project Specification

## Overview
EcomPulse is a multi-tenant SaaS analytics platform built for Algerian e-commerce businesses.

## First Customer Context
- Orders originate in YouCan and are managed in Google Sheets.
- Confirmed orders are exported via Google Apps Script.
- Shipping is handled by DHD EcoTrack (Home and Stopdesk delivery methods).

## Core Analytics Goals (Future Phases)
- Return rates and delivery rates.
- Product performance.
- Confirmation team performance.
- Wilaya performance (58 Algerian wilayas, Arabic/French/English).
- Delivery-method performance (Home vs. Stopdesk).

## Phase 1 Scope (Completed)
- Next.js App Router + TypeScript strict mode + Tailwind CSS.
- Responsive SaaS dashboard layout with 10 navigation sections.
- Supabase Auth & PostgreSQL multi-tenant schema with RLS.
- Server-side tenant resolution and RBAC.
- Zod environment validation and structured redacting logger.
- Automated unit and schema/RLS verification tests.
