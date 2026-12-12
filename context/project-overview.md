# Plantify

## Overview
Plantify is a web app for home gardeners: a plant e-commerce
store combined with leaf disease detection. A user scans a sick
leaf, gets a diagnosis, and adds the remedy to the cart in one click.

## Goals
1. A user can browse, add to cart and place an order.
2. A user can upload a leaf photo and get disease, confidence and treatment.
3. A diagnosis links to matching remedy products.
4. An admin can manage products and orders.

## Core User Flow
1. Visitor lands on the glassmorphic scroll-scrubbed landing page.
2. Browses and filters the 4-column store (with sticky left filter sidebar); adds items to persistent cart.
3. Places a Cash on Delivery order directly at checkout (no customer sign-in required).
4. Scans a leaf in Plant Doctor, reads the AI diagnosis, and adds matching remedies to cart in one click.
5. Store administrator signs in at `/admin/login` (verified `admin: true` custom claim) to manage product CRUD, stock, and customer orders.

## Features
### Store
- Indoor, outdoor, succulents, seeds, tools
- Filters: sunlight, water, price, care level
- Product page with care guide and stock status
### Cart and Checkout
- Persistent cart, quantity controls, cash on delivery checkout, order history
### Plant Doctor
- Leaf upload/camera, diagnosis, confidence, severity,
  treatment, prevention, scan history, remedy products
- Uses the project's own ResNet18 model with 3 classes: Healthy, Powdery (mildew), Rust. It does not identify the plant species, and it is stated clearly in the UI
### Admin
- Dedicated Admin authentication (`/admin/login`, Firebase custom claim `admin: true`)
- Product CRUD, stock adjustments, and customer order status management

## Scope
### In Scope
- Responsive web app, single store managed by admins
### Out of Scope
- Native mobile apps, multi-vendor marketplace

## Success Criteria
1. Browse → cart → COD order works end to end without forcing customer sign-in.
2. A leaf scan returns a real ResNet18 diagnosis and links matching remedies to cart.
3. Only authenticated admins (`admin: true` claim) can access `/admin`, read all orders, or write products.
4. Store pages do not download the landing page motion bundle.
