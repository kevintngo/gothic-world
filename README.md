# Gothic World

Nine rooms of a gothic city in ink and watercolor, full of people. Every line, wash, and person is drawn by code written in the [Blood](https://github.com/anomalyco/blood) language, and the film's music is written and played by it too. No picture, photo, or image generator was used.

![The rooms of Gothic World](page/share.jpg)

**To look at it:** open [kevintngo.github.io/gothic-world](https://kevintngo.github.io/gothic-world/), or double-click `index.html`. Drag to move around, scroll or pinch to zoom, or use the arrow keys with `+` and `-`.

| Room | What is in it |
| --- | --- |
| Cathedral | A wedding on the steps, flags on the spires, a rose garden with a fountain |
| Water garden | A great red tree on an island, waterfalls, a rowing boat among swans and lilies, wisteria |
| Library | A golden model of the planets, spiral stairs, flying books |
| Court | The winged guardian holding up a shining star, doves, painters, a harpist |
| Harbor | A ship under striped sails, a lighthouse, dolphins, a tavern by the water |
| Market | A clock tower, a carousel, puppets, stalls in the street |
| Glasshouse | Palms and giant water lilies, a cascade, bougainvillea, walls of iron and glass |
| Opera | Singers and dancers before painted waves, an orchestra, a chandelier, gilded boxes |
| Observatory | A great telescope under painted stars, with its clockwork below |

## What is where

- `src/`: all the drawing. `src/rooms/` holds the nine rooms, `src/folk_*.blood` the people in them, `src/score.blood` the music.
- `page/`: the finished drawings, packed for the browser. The two scripts `city.js` and `moving.js` only load them, place them, and handle the mouse; the inking itself runs as Blood compiled to WebAssembly.
- `pictures/`: the rooms as large pictures, all the same size. `pictures/for-x/` has the same nine as JPEGs under 5 MB, ready to post.
- `film/`: the one-minute film, its music, and the scripts that made them.

The PNG pictures, the film, and its music are too large for the repository, so they are not in it. The commands below make them again.

## Draw it again

You need Blood 0.0.26 in `~/.blood` or on your path.

    ./build.sh                      everything
    ./build.sh page market          only the market, for the page
    ./build.sh pictures             only the large pictures

It takes a few minutes. `.tools/` holds the linker for WebAssembly and the built drawing program.

## Change a room or add one

A room is one file in `src/rooms/`. Its people are in the `folk_` file of the same name. After a change, run `./build.sh page ROOM` and reload the page.

A new room needs a line in `places` and one in `make`, both in `src/sheet.blood`, and one in `src/casts.blood` for its people. One meter is one unit, and adults are about 1.75 m tall, so everybody fits the doors and stairs.

## The film and its music

    ./build.sh film FOLDER

`FOLDER` is where the recorded single notes are. The music was written for this city, and Blood plays it from cello and harp notes of [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios and Ivy Audio, which is in the public domain (CC0). They are not part of this project. Recording also needs Google Chrome, Node, and Apple's Swift compiler.

`film/shots.mjs` lists the shots: which part of the sheet, how long, and when.
