Merry Christmas, Wifey 💗 — website
====================================

A snowy little Christmas world for Yana, from Koni.
Look: warm white and red, with gold details like the coupon card.

HOW TO OPEN
-----------
Double-click "index.html" — that's it!
Keep the whole folder together (index.html, css, js, assets).

WHAT'S INSIDE
-------------
- Opening scene: "Merry Christmas, Wifey" with a snow globe holding
  your video-call photo. Tap the globe (or "Shake the snow globe")
  to make it snow. A soft snowfall also falls over the whole page.
- A gift box: tap "Open your gift" or the present itself. The lid
  lifts and a short message appears. When the gift is open, two little
  gifts also appear below it: a lily bouquet and a Hello Kitty teddy.
- Four little coupons: tap one to "claim" it. Tap again to unclaim.
- Eight photos: tap any photo to open it larger. Use the arrows or
  the left/right keys to move, Escape to close.
- A Christmas letter on paper with a wax seal.
- A closing "Send hugs & hearts" button with a heart burst.
- Music button at the top right: plays our Christmas song
  (assets/music.mp3).
- Short sound effects (SFX): magic chimes for the snow globe, wrapping
  paper and sleigh bells for the gift, a happy bell for coupons, a
  camera shutter and page turn for photos, and a chime + kiss for hugs.

THE PHOTO IN THE SNOW GLOBE
---------------------------
The globe uses "assets/photos/us.jpg" (cropped from third19.png so
there are no black bars). To use a different photo, replace that file.
A wide (landscape) photo works best.

PHOTOS
------
The two gift pictures are "assets/photos/lily-bouquet.jpg" and
"assets/photos/hello-kitty-teddy.jpg". Replace them to use other pictures.

The gallery photos are in "assets/photos":
  framed.jpg      moon-sakura.jpg   scooter.jpg    peace.jpg
  gazebo.jpg      beach.jpg         favorite.jpg   screen.jpg

To change a caption or a photo, edit its <button class="snap"> block
in index.html. Set data-caption="..." and the .snap__cap text to the
same words. The img src points to the photo file. Keep aspect ratio
in mind: wide tiles crop to 16:9, square tiles crop to 1:1 (4:3 on
smaller screens), so faces in the middle look best.

MUSIC
-----
The site plays "We Wish You a Merry Christmas" by Audionautix
(Jason Shaw), an instrumental Christmas carol.
The music file is "assets/music.mp3".

Music credit (also shown in the page footer):
  "We Wish You a Merry Christmas" by Audionautix (audionautix.com)
  Licensed under Creative Commons Attribution 3.0 (CC BY 3.0)
  https://creativecommons.org/licenses/by/3.0/
  Source: https://commons.wikimedia.org/wiki/File:Audionautix-com-ccby-wewishyouamerryxmas.mp3

To use another song, replace "assets/music.mp3" with another MP3 and
update the title and artist in CONFIG.music at the top of js/script.js:

    music: {
      src: "assets/music.mp3",
      title: "We Wish You a Merry Christmas",
      artist: "Audionautix",
    },

If you change the music, update or remove the credit line in the
footer of index.html unless the new song also needs it.

The song starts the first time you open the gift, shake the globe,
claim a coupon, or tap the music button. Browsers block autoplay
until you tap something, so that is normal.

SOUND EFFECTS (SFX)
-------------------
Short sound effects play when you interact with the page. All of them
are saved in "assets/sfx" so the site still works offline.

  magic-chime.mp3    shake the snow globe
  gift-unwrap.mp3    opening the gift (wrapping paper)
  jingle-bells.mp3   opening the gift (sleigh bells, after the paper)
  bell-ding.mp3      claiming a coupon
  camera-shutter.mp3 opening a photo
  page-turn.mp3      next / previous photo
  soft-click.mp3     closing the gift or photo, unclaiming a coupon,
                     and the music button
  hug-chime.mp3      "Send hugs & hearts" button
  kiss.mp3           "Send hugs & hearts" button (soft kiss pop)

The sounds come from Mixkit (https://mixkit.co/free-sound-effects/)
under the Mixkit Free License (https://mixkit.co/license/#sfxFree):
free to use, no attribution needed. Do not share or sell the sound
files by themselves. Mixkit sound names and IDs:
  Magic wand sparkle (3062), Paper crinkle (2385), Sleigh Bells (584),
  Happy bells notification (937), Camera shutter click (1133),
  Select click (1109), Page turn single (1104),
  Fairy magic sparkle (871), Little cute kiss (2192).

To change a sound, replace the matching MP3 in "assets/sfx" and keep
the same file name. To change the volume, edit the SFX list near the
top of js/script.js.

Sound effects need a click or tap first. Browsers block sound before
the first tap or click, so that is normal.

HOW TO EDIT THE WORDS
---------------------
All text is plain text in index.html. Search for what you want:

- Names: search for "Yana" and "Koni".
- Coupons: search for "One unlimited hug" (four coupons total).
- Gift message: search for "My Christmas wish is".
- Letter: search for "My dearest wifey".
- Closing: search for "Maligayang Pasko, mahal ko".
- Days-together line: it counts from the date in CONFIG.togetherSince
  in js/script.js (5 September 2026, 11:34 PM, +08:00). Change that
  one line if the date ever changes.

FILES
-----
    index.html          all the page text and structure
    css/style.css       design, animations, responsive layout
    css/fonts.css       local font faces (works offline)
    js/script.js        snow, globe, gift, coupons, lightbox, music
    assets/photos/      your photos
    assets/fonts/       local font files
    assets/sfx/         short sound effects (Mixkit, free license)
    assets/music.mp3    Christmas instrumental

TIP
---
To open the page with all animations off (for a quick, still view),
add ?still at the end of the address, for example:
    index.html?still

The words inside the red title blocks are hidden on purpose. Select or
highlight them with your mouse to make the words show in cream.
