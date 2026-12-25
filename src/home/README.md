# The opening screen

- `Home.jsx`: the words, the name field and the signup. The band speaks in the first person.
- `scene.js`: the 3D band and phone (three.js). Units are CSS pixels, so `layoutFor()` and `home.css` have to agree.
- `skin.js`: the grid of characters on the scales. Tested in `tests/skin.test.mjs`.
- `phoneScreen.js`: what the phone shows, drawn on a canvas.

`public/models/phone.glb` is from github.com/heygen-com/hyperframes (Apache 2.0). The maker's logo is hidden in `scene.js`.
In dev, `window.vividaScene.step(1 / 60)` moves the scene by hand for screenshots.
