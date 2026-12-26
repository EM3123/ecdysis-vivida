# The opening screen

- `Home.jsx`: the words, the name field and the signup. The band speaks in the first person.
- `scene.js`: the 3D band and phone (three.js). Units are CSS pixels, so `layoutFor()` and `home.css` have to agree.
- `skin.js`: the grid of characters on the scales. Tested in `tests/skin.test.mjs`.
- `phoneScreen.js`: what the phone shows, drawn on a canvas.

`public/models/phone.glb` is from github.com/heygen-com/hyperframes (Apache 2.0). The maker's logo is hidden in `scene.js`.
In dev, `window.vividaScene.step(1 / 60)` moves the scene by hand for screenshots.

Used on every page:

- `designs.js`: the five bands, with their colours, page colours and what each one says.
- `BandStage.jsx`: one band on its own, without the phone. It loads when it comes near the screen.
- `BandStage.jsx` with `shed`: the band half out of an old, papery skin. Used on `/store` (`src/pages/Store.jsx`, opened in `src/data/store.js`).
- `SignUp.jsx`: the email signup. What you type is written into the scales. It posts to `/api/waitlist`.
- `SnakePit.jsx`: the strip in the footer where the text snakes crawl. They need empty space, and on a phone the sections above have none.
