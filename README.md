# Out the Door

A small browser game about being late in the morning.

**Play it:** https://out-the-door-beta.vercel.app

It's Monday. You went to bed too late, so your hand hits snooze by itself. You can't decide what to wear, the socks are in a giant pile, your keys are gone, someone is in the bathroom, and the pancake is burning. You have to be out the door by 7:40.

Afterwards you get a receipt that shows where every minute went. A second one takes points off for everything you forgot, so rushing out in pajamas doesn't count as a good day. Then you lock in. Every night you choose what to get ready and when your alarm goes off, and both cost energy. The next morning has new weather, new plans and new clothes to pick, and the days keep coming.

**The problem:** being late rarely comes from one big thing. It's a lot of small ones, and most of them were decided the night before.
**How the game deals with it:** it makes you feel that on Monday, shows you the numbers, and lets you fix it the night before.

## Controls

| | Computer | Phone |
| --- | --- | --- |
| Walk, use the stairs | WASD or arrow keys | Joystick |
| Do things | Click when you're close | Tap when you're close |
| Socks, teeth, hair, shower, batter, makeup | Drag | Drag |

**Home** saves your place, and **Continue** picks it up again.

Everything is optional. People at school will notice, though. There are 10 endings. Makeup can be switched off where you make your character.

## Run it

```sh
npm install
npm run dev     # play locally
npm test        # check the game rules
npm run build   # make the version to host, in dist/
```

With `npm run dev` running and Google Chrome installed (set `CHROME` to its path if it isn't at `/usr/bin/google-chrome`), two scripts play the real game:

```sh
mkdir -p shots
node tools/playtest.mjs    # five days, with mouse and keyboard
node tools/phonetest.mjs   # touch only, phone held sideways and upright
```

## How it's made

Plain JavaScript and [Vite](https://vite.dev), with no game engine. All the art is SVG drawn by code and all the sounds and music are made in the browser, so there are no image or audio files. Your character and the endings you've found are saved in your own browser.

- `src/rules.js`: the clock, snoozing, receipt, reactions and endings, with no drawing in it
- `src/world.js`: the house, walking, the camera and the joystick
- `src/morning.js`: what you can do in each room
- `src/tasks/`: alarm, clothes, socks, teeth, hair, shower, breakfast, makeup and phone
- `src/film.js`: the opening film
- `src/screens.js`: home, school scenes, receipt, night and endings
- `src/art/`: people, clothes, socks and rooms

Fonts: Bagel Fat One and Figtree, from Fontsource.
