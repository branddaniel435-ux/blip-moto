# BLIP Moto: homepage prototype

Clickable, responsive prototype of the homepage from the BLIP Brand & Website Kit.
Design source: Figma file **"BLIP Moto — Website Prototype"** (same colours, fonts and components).

**Live test site (public):** https://branddaniel435-ux.github.io/blip-moto/
Source repo: https://github.com/branddaniel435-ux/blip-moto. Push changes to `main` and the site updates in about a minute.

## Run it
Open `index.html` in a browser, or serve the folder:

```
python -m http.server 5173 --directory blip-prototype
```

Then visit http://localhost:5173. Drag the window narrow (or use phone view in DevTools) to see the mobile layout.

## What works
- Sticky header; on phones the menu collapses into a full-screen menu
- Colourway tiles (and the colour chips in the phone menu) filter the New Drop products
- Gear tiles and the Gloves/Jerseys links filter by gear type
- Colour dots on each product switch the colourway
- Add to cart bumps the cart count (prototype only, no checkout)
- Waitlist form checks the email and shows a thank-you message (nothing is sent anywhere)

## Motion (js/motion.js)
Built with GSAP + ScrollTrigger + Flip, Lenis (smooth scroll) and canvas-confetti, all loaded from CDNs.
If they fail to load, or the visitor has "reduce motion" turned on, the page still works with no animation.
- Intro screen with the slanted BLIP wordmark (plays once per visit), then the hero headline rises in letter by letter
- Full-screen riding video behind the hero, with scroll parallax and a pause button. It pauses when scrolled off screen to save data
- Colourway takeover: picking a colourway recolours the site's accent and spreads it out in a circle from the tap, then the products shuffle into place
- Speed-strip ticker that speeds up and reverses with your scrolling
- Slanted motion-blur entrances, a throttle-blip line drawn under each section title, scroll progress bar, header that hides on scroll down
- Desktop only: custom cursor with Shop/View labels, 3D tilt on tiles, magnetic buttons, hero follows the mouse, images lean with scroll speed
- Phones: full-screen hero, swipeable colourway and social rows, tap feedback, round + add-to-cart buttons
- Joining the waitlist fires confetti

## Placeholders to replace before launch
| Item | Where |
|---|---|
| **Gear tile + product photos (stock)**. Free-licence photos from Pexels (5803460, 5803532, 5803147, 5803151, 34406855; Pexels License) and Unsplash (grey MX jersey by John Rodriguez, helmet+goggles rider and helmet on table by Jordan Andrews; Unsplash License). Some show other brands' logos (100%, Fasthouse, Alpinestars), so replace them with BLIP's own product shots before launch | `media/gear-photo-*.jpg`, `media/product-*.jpg`, image paths in `PRODUCTS` in `js/blip.js` |
| **Hero riding reel (stock clips)**. The kit says real riding footage only, so swap in BLIP's own. Current clips: Pixabay 213622 (jump), 211534 (roost), 10797 (track), 166865 (sunset), all under the Pixabay Content License; story section: Pexels 857129 (night arena double backflips, Pexels License); Mixkit 43095 (dirt) and 43103 (wheelie) under the Mixkit Free License | Save each as `media/reel-<name>.mp4` plus a `.jpg` still, then list the names in `REELS` in `js/motion.js` (separate desktop and phone playlists; phones suit vertical clips). Keep clips 5–8 s, muted, 720p, about 2 MB or less |
| Free-delivery amount (R1 500) | announcement bar, `index.html` |
| Product names, prices, colourways | `PRODUCTS` in `js/blip.js` |
| Story copy and the @blipmoto handle | Story and Social sections |
| All photos (grey placeholders) | `.photo` blocks. Real riding photos only, no stock |
| Track badge in footer | CSS badge. Swap for `blip-badge-volt.svg` |

## Moving to WordPress (domains.co.za hosting)
| Prototype | WordPress |
|---|---|
| `:root` colour and font tokens in `css/blip.css` | Theme `theme.json` palette and typography, or the Customizer / Elementor global colours |
| Header + nav | Theme header with a WordPress menu (Shop all, Gloves, Jerseys, Colourways, Ride with us) |
| Product cards and `PRODUCTS` | WooCommerce products. Make **Colourway** a global product attribute (Stealth, Volt, Classic, Rosé, Ultraviolet, Neon Split) |
| Colourway and gear filters | WooCommerce product categories (Gloves/Jerseys/Pants/Accessories) and the Colourway attribute filter |
| Waitlist form | Mailchimp / MailPoet / Klaviyo signup form, with a POPIA consent line |
| #SendItWithBlip grid | Instagram/TikTok feed plugin (e.g. Smash Balloon) |
| Footer links | POPIA privacy policy, Terms, Cookie settings pages |

Brand rules kept: dark-first, Volt for buttons and highlights, Anton all-caps headlines, Inter body,
pink and purple shown as colourways in the main menu (not a separate women's section), and a layout that works on phones.
