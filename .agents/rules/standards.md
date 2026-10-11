# FoodieHub Quality & Engineering Standards

These rules are non-negotiable and apply to all code, copywriting, design, and UI components across FoodieHub.

## 1. Visual & Aesthetic Constraints (Anti-Vibe / Anti-AI Slop)
- **No Purple Gradients**: Absolutely no purple/violet gradients or multi-tone tech-bro gradients (`from-purple`, `to-violet`, `text-purple-400`, etc.). Use authentic, grounded earth & food tones (warm forest green, cream, terracotta, slate).
- **No Pill-Shaped Buttons**: Do not use `rounded-full` buttons. Use clean, architectural borders (`rounded-md`, `rounded-lg`, or standard 6px-8px radius).
- **No Cursor Animations & Over-the-Top Scroll Effects**: No custom trail cursors, canvas particle effects, or dizzying parallax scroll animations. Clean, performant, instant interactions only.
- **No Emoji Icons**: Do not use emoji symbols (e.g. 🍕, 🍔, 🍽️, ⭐, 🚀, 🚫, 💰, 📊, 🛵) in place of UI icons. Always use crisp SVG icons via `react-icons` (e.g. `FaStar`, `FaShoppingBag`, `FaUtensils`).
- **No AI-Slop Photos**: Avoid generic AI-generated stock renders with uncanny gloss or six-fingered hands. Use authentic, high-resolution food photography.

## 2. Copywriting & Content Integrity
- **No Em Dashes (—)**: Do not use em dashes anywhere in UI copy, placeholders, or fallbacks. Use standard hyphens (-) or colons (:), or rephrase cleanly.
- **No Vague Hero Texts**: Avoid empty tech slogans ("Elevate your gastronomic paradigm", "Next-gen dining ecosystem"). Use clear, concrete product facts ("Freshly made local food, delivered to your door").
- **No AI-Slop Copy**: No hollow marketing buzzwords, hyperbolic adjectives, or robotic AI prose. Keep copy natural, grounded, concise, and helpful.
- **Zero Fake Reviews & Zero Fake Metrics**: Do not fabricate testimonials, star ratings, or simulated counters ("10,000+ happy eaters", "4.9/5 from 8,000 foodies"). Only display verified, real database metrics.

## 3. Pre-Launch Gate Checklist
Before any production launch, the following criteria must be satisfied:
1. **Custom Domain**: Properly connected and configured DNS/SSL.
2. **Favicon**: Crisp, authentic favicon linked in `<head>` (verified: `favicon.svg`).
3. **No "Made with AI" Tags**: Zero attribution or badges mentioning AI generation or builders.
4. **Privacy Policy Page**: Fully accessible route (`/privacy`) linked in the footer.
5. **Terms & Conditions Page**: Fully accessible route (`/terms`) linked in the footer.
6. **Zero Mistakes**: Flawless builds, valid routing, type safety, no broken links, zero console errors.
