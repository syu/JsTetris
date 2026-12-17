# Simplop

## Check every change on the main site too

https://syu.github.io/ (it redirects to simpleyetuseful.com) shows this game in an iframe, with that
page's background showing through. The game's own `index.html` uses the same light and dark background
colors, so if one page changes them, change the other too. After every change to the game, check that
it works and looks right there as well as on the game's own page.

- **Before pushing:** the live site still has the old version. Start the `site` preview from
  `.claude/launch.json`, which serves the local `../syu.github.io` page with this working copy of the
  game, and open http://localhost:8124/.
- **After pushing:** once GitHub Pages has updated, open https://syu.github.io/ and check it again.

Look at:

- desktop (the game sits beside the text) and phone size (the game is below the text)
- light and dark mode
- the board during play and the end-of-round screen
- keyboard right after the page loads on desktop; taps and swipes on a phone, and that the page still
  scrolls when swiping beside the board
