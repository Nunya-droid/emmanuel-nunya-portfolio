# Emmanuel Nunya | Personal Portfolio

A personal developer portfolio built with **only HTML5, CSS3 and vanilla JavaScript**. It uses no frameworks, libraries or build tools.

```
personal-portfolio/
├── index.html          Page structure and content
├── css/style.css       All styling (design tokens at the top)
├── js/script.js        All interactivity (configuration at the top)
└── assets/images/      Images (currently the favicon)
```

## Run it

Open `index.html` in a browser. You don't need a server or an install step.
To preview on a phone on the same network, you can use any static server, for example the VS Code "Live Server" extension.

## Contact details

The contact section and footer use:

| What | Value |
| --- | --- |
| Email | othbige@gmail.com |
| Phone | 054 127 0304 (`tel:+233541270304`) |
| GitHub | https://github.com/Nunya-droid |

To change them, edit the contact section and the footer social links in `index.html`. To add LinkedIn later, an `i-linkedin` icon is already in the sprite.

## Make the contact form send messages

The form validates everything right away, but **it doesn't send messages until you connect a service.** Until then it tells visitors that it isn't connected and points them to the email link. It never pretends a message was sent.

To enable sending (example with [Formspree](https://formspree.io), which has a free plan):

1. Create a form on Formspree and copy its endpoint, e.g. `https://formspree.io/f/abcdwxyz`.
2. Open `js/script.js` and paste it into `CONFIG.formEndpoint` at the top:
   ```js
   const CONFIG = {
     formEndpoint: 'https://formspree.io/f/abcdwxyz',
     ...
   };
   ```
3. Save and redeploy. The "not connected" note disappears and messages are sent with `fetch`.

Any endpoint that accepts a `POST` with form data and returns a 2xx status will work (Getform, Basin, or your own PHP script).

## Customising

- **Colours, fonts, spacing:** edit the variables under `01. DESIGN TOKENS` in `css/style.css`.
- **"Currently learning" items in the hero:** edit `CONFIG.learning` in `js/script.js`.
- **Code typed in the hero editor:** edit the `CODE` array in `js/script.js`.
- **Adding a photo:** place it in `assets/images/` and swap the `EN` avatar in the About section's profile card for an `<img>`.

## Features

- Phones and tablets show the same side-by-side layout as a laptop, scaled to fit the screen (the viewport is fixed at 1280px in `index.html`; change it back to `width=device-width, initial-scale=1` to restore the stacked mobile layout)
- Accessible collapsible menu for narrow browser windows (focus trap, Escape to close, ARIA state)
- Smooth scrolling, active nav highlighting and scroll-reveal animations
- Typed code-editor hero
- Project cards with custom CSS/SVG illustrations that animate on hover
- Timeline that fills as you scroll
- Back-to-top button with a scroll progress ring
- Contact form validation with inline, screen-reader-friendly errors
- Respects `prefers-reduced-motion`
