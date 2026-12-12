# UI Context

## Theme
Friendly, fresh botanical store. Light theme, lots of white space,
large plant photos, soft rounded shapes, plain warm wording
("Your cart is empty. Let's find you a plant."). Refined frosted glassmorphism
on the sticky navbar, landing hero overlays, and landing feature cards.

## Colors (use tokens, no hardcoded hex in components)
| Role | Variable | Value |
| --- | --- | --- |
| Page background | `--bg-base` | `#F2F8EC` |
| Surface | `--bg-surface` | `#FFFFFF` |
| Primary text | `--text-primary` | `#0E1A12` |
| Muted text | `--text-muted` | `#4B5F51` |
| Primary button | `--accent-primary` | `#1F3A28` |
| Hover / links | `--accent-hover` | `#3A6A48` |
| Decoration only | `--accent-leaf` | `#6FA06E` |
| Border | `--border-default` | `#B7D6A5` |
| Success text / tint | `--state-success` / `-bg` | `#166534` / `#DCFCE7` |
| Warning text / tint | `--state-warning` / `-bg` | `#9A3412` / `#FFEDD5` |
| Error text / tint | `--state-error` / `-bg` | `#991B1B` / `#FEE2E2` |

Status always has color + icon + text label.

## Typography
| Role | Font | Variable |
| --- | --- | --- |
| Headings | Fraunces | `--font-display` |
| UI and body | Plus Jakarta Sans | `--font-sans` |

Body 16px minimum. Hero heading uses `clamp(2.5rem, 7vw, 5rem)`.

## Border Radius
| Context | Class |
| --- | --- |
| Buttons, chips | `rounded-full` |
| Inputs | `rounded-xl` |
| Cards, panels | `rounded-2xl` |
| Modals, drawers | `rounded-3xl` |

## Components
Custom Tailwind components in `src/components/ui/`: Button, Input,
Card, Badge, Toast, Modal, Drawer, Skeleton, EmptyState.
Tap targets at least 44px. Visible focus ring on all controls.

## Layout Patterns
- Landing: Botanical preloader → pinned 100vh scroll-scrubbed hero video (`/videos/hero-plant.mp4`) with climax sanctuary CTAs → categories → featured → Plant Doctor demo → footer
- Navbar: glassmorphic top bar with logo, Home, Shop, Plant Doctor, Privacy, Contact Us, Cart count, and top CTA button ("Shop Collection")
- Store: sticky left filter sidebar on desktop (`lg:sticky`) + 4-column larger proper product cards (`4 × 2` = 8 cards visible per screen) that scroll smoothly alongside the consistent sidebar (filter sheet on mobile)
- Cart: right-side drawer
- Plant Doctor: upload card → progress → result card → remedy products
- Admin: sidebar + tables, no decorative motion

## Motion
- Lenis + GSAP ScrollTrigger share one animation loop, landing only
- Botanical preloader buffers `/videos/hero-plant.mp4` (`Lenis.stop()` while buffering, 4.5s max safety timeout) before sliding away
- Pinned `100vh`/`100dvh` hero scrubs `video.currentTime` with `scrub: 1.2` + `gsap.quickTo` across `+=220%` desktop (`>= 768px`) and `+=180%` mobile (`< 768px`), synced with Lenis (`lerp: 0.08`, `smoothWheel: true`, `syncTouch: false`), fading out the opening cue (`0%–25%`) and revealing the glassmorphism sanctuary CTA overlay (`78%–100%`)
- UI transitions 150–250ms; reveals 600ms, once
- `prefers-reduced-motion`: skip preloader delay, disable Lenis, pinning and reveals, and show final greenhouse hero frame with CTAs immediately
- Kill ScrollTriggers, revoke video blob URLs, and destroy Lenis on unmount

## Icons
Lucide React.
