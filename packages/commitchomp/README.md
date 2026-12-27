# commitchomp

Play snake on your GitHub contribution graph. Steer with the **keyboard**, **swipe**, or **on-screen buttons**.

[View the website](https://commitchomp.vercel.app/)

## Install

```bash
pnpm add commitchomp
```

Other package managers work too:

```bash
npm i commitchomp
yarn add commitchomp
bun add commitchomp
```

## Use in React or Next.js

```tsx
import { CommitChomp } from "commitchomp/react"
import "commitchomp/style.css"

export default function Page() {
  return (
    <CommitChomp
      username="akkaldhami"
      theme="violet"
      year={2026}
      showMonths
      showTotal
      controls={{
        keyboard: true,
        swipe: true,
        buttons: "touch",
      }}
    />
  )
}
```

The React entry has a `"use client"` banner, so it works in the Next.js App Router.
Pass `contributions={grid}` to skip the browser fetch and use your own data.

## Use without React

```ts
import {
  createController,
  attachControls,
  fetchContributions,
} from "commitchomp"

const grid = await fetchContributions("akkaldhami")
const game = createController(grid)

attachControls(game, document.querySelector("#board")) // keyboard and swipe
game.subscribe(() => render(game.getSnapshot())) // draw however you like
game.start()
game.turn("up") // your own buttons call this
```

## Props

| Prop                                                  | Default       |                                                                                                                                          |
| ----------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `username`                                            |               | GitHub username                                                                                                                          |
| `contributions`                                       |               | your own data, `grid[week][weekday] = { count, level, date? }` (months and tooltips need `date`)                                         |
| `year`                                                | `"last"`      | a year, or the last 12 months                                                                                                            |
| `endpoint`                                            | community API | your own data service                                                                                                                    |
| `theme`                                               | `"github"`    | `github`, `emerald`, `teal`, `ocean`, `indigo`, `violet`, `rose`, `orange`, `amber`, `dracula`, `mono`, or `{ primary, snake?, empty? }` |
| `wrap`                                                | `true`        | edges wrap around, or end the game                                                                                                       |
| `controls`                                            | all on        | `{ keyboard, swipe, buttons }`                                                                                                           |
| `showMonths`, `showWeekdays`, `showTotal`, `showBest` | `false`       | optional labels                                                                                                                          |
| `tooltip`, `formatTooltip`                            | `true`        | day details while not playing                                                                                                            |
| `renderTotal`                                         |               | your own total line                                                                                                                      |
| `locale`, `labels`                                    | `"en-US"`     | formats and UI text                                                                                                                      |
| `classNames`, `className`, `style`                    |               | styling hooks                                                                                                                            |
| `onGameOver`                                          |               | called with `{ score, won }`                                                                                                             |

## Hooks

```tsx
const { grid, total, loading, error } = useContributions("akkaldhami", {
  year: 2026,
})
const { controller, snapshot } = useChomp(grid)
```

## Theming

Levels are mixed from one colour with `color-mix`. Empty days, text and snake follow the page's text colour.

```css
.chomp {
  --chomp-primary: hotpink;
  --chomp-gap: 2px;
  --chomp-radius: 2px;
}
```

## Develop

This repo uses [pnpm](https://pnpm.io). The version is pinned in `package.json`, so with Node's Corepack (`corepack enable`) the right one is used automatically.

```bash
pnpm install
pnpm test         # game logic tests
pnpm typecheck
pnpm build        # ESM + CJS + types + style.css in dist/
pnpm dev          # rebuild on change
```

## License

MIT
