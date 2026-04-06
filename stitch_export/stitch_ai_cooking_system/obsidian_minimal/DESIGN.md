# Design System Specification: A Study in Restraint

## 1. Overview & Creative North Star: "The Digital Sanctuary"
The philosophy of this design system is built upon the concept of **The Digital Sanctuary**. In an era of cognitive overload, this system acts as a high-end editorial space that prioritizes focus, intelligence, and calm. We move beyond "standard" UI by treating the screen not as a grid of boxes, but as a curated environment of layered light and depth.

### The Creative North Star
*   **Intentional Asymmetry:** Break the monotony of centered layouts. Use generous, purposeful white space (and "dark space") to guide the eye.
*   **Tonal Depth over Lines:** We define space through light and shadow, never through harsh outlines.
*   **Editorial Authority:** Typography is treated with the reverence of a premium print journal—large, breathable, and impeccably tracked.

---

## 2. Color & Surface Philosophy
The palette is rooted in `surface` (#0b1326), a deep, obsidian-like blue-black that provides a stable foundation for the mind. The accent, `primary_container` (#F59E0B), is used sparingly as a "beacon" of intelligence and focus.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning or containment. Boundaries must be defined solely through background color shifts or tonal transitions.
*   *Correct:* Placing a `surface_container_high` card on a `surface_container_low` background.
*   *Incorrect:* Using an `outline` stroke to separate two sections.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. We use the surface-container tiers to create "nested" depth:
1.  **Base:** `surface` (#0b1326) - The foundation.
2.  **Sections:** `surface_container_low` (#131b2e) - For large layout blocks.
3.  **Cards/Floating Elements:** `surface_container_highest` (#2d3449) - For primary interaction points.

### The "Glass & Gradient" Rule
To elevate the experience from "flat" to "premium," floating navigation and modal overlays should utilize **Glassmorphism**:
*   **Fill:** `surface_container_highest` at 60% opacity.
*   **Effect:** Backdrop blur (8px to 12px).
*   **Signature Texture:** Use a subtle linear gradient on main CTAs (transitioning from `primary` #ffc174 to `primary_container` #f59e0b) to provide a soft, tactile glow that feels organic rather than digital.

---

## 3. Typography: The Editorial Voice
We use **Plus Jakarta Sans** exclusively. Its modern, geometric curves offer a sophisticated clarity that aligns with an "intelligent" brand personality.

*   **Display (lg/md/sm):** Used for high-impact editorial moments. Increase tracking by -0.02em for a tighter, more "logo-like" feel in headers.
*   **Headline & Title:** These are your navigational anchors. Ensure generous vertical rhythm (leading) to allow the text to breathe.
*   **Body (lg/md):** The workhorse. For deep-focus reading, use `body-lg` (1rem) with a slightly increased tracking (+0.01em) to reduce eye strain against the dark background.
*   **Labels:** Use `label-md` in all-caps with +0.05em tracking for metadata or small UI hints, reinforcing the premium, "architectural" look.

---

## 4. Elevation & Depth
Depth is a functional tool, not a decoration. We achieve hierarchy through **Tonal Layering**.

### The Layering Principle
Depth is achieved by "stacking" surface tiers. To make a card appear "lifted," do not reach for a shadow first; instead, move it one tier higher in the surface scale (e.g., a `surface_container_high` element sitting on a `surface_container` background).

### Ambient Shadows
When a floating effect is required (e.g., a dropdown or modal):
*   **Blur:** 24px - 40px.
*   **Opacity:** 4% - 6%.
*   **Color:** Use a tinted shadow based on `on_surface` rather than pure black to maintain a soft, natural aesthetic.

### The "Ghost Border" Fallback
If accessibility requirements demand a border, use a **Ghost Border**:
*   **Token:** `outline_variant` (#534434).
*   **Opacity:** 15% maximum. This creates a suggestion of a boundary without cluttering the visual field.

---

## 5. Components

### Buttons
*   **Primary:** Subtle gradient fill (`primary` to `primary_container`). `on_primary` text. No border. Roundedness: `md` (0.375rem).
*   **Secondary:** `surface_container_highest` background with `primary` text.
*   **Tertiary:** Transparent background, `primary` text, increased letter spacing on the label.

### Input Fields
*   **Style:** Minimalist. No bottom line or full box. Use a `surface_container_low` fill with a `sm` (0.125rem) corner radius. 
*   **Focus State:** Transition the background to `surface_container_high` and add a 1px "Ghost Border" using `primary`.

### Cards & Lists
*   **Forbidden:** Divider lines.
*   **Alternative:** Use `1.5rem` to `2rem` of vertical whitespace or a subtle background shift (`surface_container_lowest` vs `surface_container_low`) to distinguish items.

### Contextual Components
*   **The Focus Shroud:** A full-screen overlay using `surface_dim` at 80% opacity to dim everything except a single active modal or editor, reinforcing the "Focused" brand pillar.
*   **The Intelligence Chip:** Small, high-contrast chips using `secondary_container` with `on_secondary_container` text for tagging and categorization.

---

## 6. Do’s and Don’ts

### Do
*   **Do** use asymmetrical margins (e.g., a wider left margin than right) to create an editorial, non-templated look.
*   **Do** rely on font weight and color (e.g., `on_surface_variant` for secondary text) to create hierarchy.
*   **Do** use backdrop blurs on any element that scrolls over content.

### Don’t
*   **Don’t** use pure white (#FFFFFF) for text. Always use `on_surface` (#dae2fd) to reduce "halation" (the glowing effect of light text on dark backgrounds).
*   **Don’t** use standard 1px dividers. If you feel the need for a line, try adding more whitespace instead.
*   **Don’t** use harsh "glow" effects. Our amber accent should feel like a soft ember, not a neon light.