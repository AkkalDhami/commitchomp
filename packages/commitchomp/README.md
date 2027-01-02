# CommitChomp

Play snake on a GitHub contribution graph. CommitChomp is a React compound
component backed by a framework-free game engine, with keyboard, swipe, and
touch controls.

[Documentation and live demo](https://commitchomp.vercel.app/docs) ·
[npm package](https://www.npmjs.com/package/commitchomp)

## Install

```bash
npm install commitchomp
```

Or use `pnpm add commitchomp`, `yarn add commitchomp`, or `bun add commitchomp`.
Import the stylesheet once from your app's global CSS entry point:

```tsx title="app/layout.tsx"
import "commitchomp/style.css"
```

The React entry is a client component. In Next.js App Router, render it in a
Client Component and import the stylesheet from the root layout.

## Compose the game

`Chomp` owns contribution data and game state. Its parts can be rearranged,
wrapped in your own elements, or omitted:

```tsx title="commit-chomp.tsx"
"use client"

import {
  Chomp,
  ChompBest,
  ChompDpad,
  ChompFooter,
  ChompGraph,
  ChompGrid,
  ChompMonths,
  ChompPlayButton,
  ChompQuitButton,
  ChompStatus,
  ChompTotal,
  ChompTooltip,
  ChompWeekdays,
} from "commitchomp/react"

export function ContributionGame() {
  return (
    <Chomp username="akkaldhami" year="last" theme="ocean">
      <ChompGraph>
        <ChompMonths />
        <ChompWeekdays />
        <ChompGrid />
        <ChompTooltip />
      </ChompGraph>
      <ChompFooter>
        <ChompPlayButton />
        <ChompQuitButton />
        <ChompStatus />
        <ChompBest />
        <ChompTotal />
      </ChompFooter>
      <ChompDpad />
    </Chomp>
  )
}
```

Import `commitchomp/style.css` once to enable the default layout, themes, and
snake styling. Parts accept `className` and the native props for their rendered
element. Native event handlers are composed with the part's internal handlers.

### `Chomp` props

`Chomp` accepts these data, game, and input props, plus native `<div>` props:

| Prop                 | Type                                    | Default       | Description                                                                     |
| -------------------- | --------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| `username`           | `string`                                | —             | GitHub user to load. No username is hardcoded in the package.                   |
| `contributions`      | `Grid`                                  | —             | Custom data as `grid[week][weekday]`; use instead of fetching by username.      |
| `year`               | `number \| "last"`                      | `"last"`      | Calendar year, or the most recent 12 months.                                    |
| `endpoint`           | `string`                                | Community API | Base URL for the contribution data service.                                     |
| `theme`              | `ThemeName \| Theme`                    | `"github"`    | Built-in theme or custom colors (`primary`, optional `snake` and `empty`).      |
| `wrap`               | `boolean`                               | `true`        | Wrap at graph edges instead of ending at a wall.                                |
| `locale`             | `string`                                | `"en-US"`     | Locale for dates and number formatting.                                         |
| `keyboard`           | `boolean`                               | `true`        | Enable arrow/WASD movement and game shortcuts.                                  |
| `swipe`              | `boolean`                               | `true`        | Enable swipe steering over the component.                                       |
| `playKey`            | `string \| false`                       | `"p"`         | Start, pause, or resume key; `false` disables this shortcut.                    |
| `quitKey`            | `string \| false`                       | `"q"`         | Additional quit key; Escape always quits during a game.                         |
| `onGameOver`         | `(result) => void`                      | —             | Called on a win or loss, not when the player quits. Result is `{ score, won }`. |
| `className`          | `string`                                | —             | Class on the outer `<div>`.                                                     |
| `style`              | `React.CSSProperties`                   | —             | Inline root styles, including `--chomp-*` variables.                            |
| Native `<div>` props | `React.ComponentPropsWithoutRef<"div">` | —             | Attributes and handlers for the root element.                                   |

`username` is optional so you can render custom data or a loading/error state.
The package does not choose a default account.

### Parts and their props

Parts are named exports from `commitchomp/react`. Every part must be rendered
inside `<Chomp>` so it can read the shared context. Each accepts `className`
and the native props for its element; internal event handlers are merged with
handlers you provide.

| Part              | Element    | Behavior                                                                      |
| ----------------- | ---------- | ----------------------------------------------------------------------------- |
| `ChompGraph`      | `<div>`    | Graph layout wrapper for labels, grid, and tooltip.                           |
| `ChompMonths`     | `<div>`    | Month labels derived from dated contribution cells.                           |
| `ChompWeekdays`   | `<div>`    | Monday, Wednesday, and Friday labels.                                         |
| `ChompGrid`       | `<div>`    | Contribution cells, snake, keyboard/swipe target, and tooltip pointer events. |
| `ChompTooltip`    | `<div>`    | Dated cell tooltip; omit it to disable tooltip rendering.                     |
| `ChompFooter`     | `<div>`    | Layout wrapper for controls and summaries.                                    |
| `ChompPlayButton` | `<button>` | Starts, pauses, and resumes the game.                                         |
| `ChompQuitButton` | `<button>` | Stops a started game; omitted from the DOM while idle.                        |
| `ChompStatus`     | `<span>`   | Live game status and loading/error text.                                      |
| `ChompBest`       | `<span>`   | Best score saved in this browser; omitted until a score exists.               |
| `ChompTotal`      | `<span>`   | Contribution total and selected year.                                         |
| `ChompDpad`       | `<div>`    | Touch-friendly directional controls, shown while playing.                     |

`ChompTooltip`, `ChompStatus`, `ChompBest`, and `ChompTotal` support function
children instead of render props:

```tsx title="custom-summary.tsx"
<ChompTooltip>
  {(day) => `${day.count} contributions on ${day.date}`}
</ChompTooltip>
<ChompStatus>
  {({ status, score }) => `${status}: ${score} eaten`}
</ChompStatus>
<ChompBest>{(score) => `Personal record: ${score}`}</ChompBest>
<ChompTotal>
  {({ total, year, username }) => `${username}: ${total} in ${year}`}
</ChompTotal>
```

The callback argument types are `Cell`, `ChompStatusInfo`, `number`, and
`ChompTotalInfo`, respectively. `useChompContext()` returns the shared grid,
controller, snapshot, status, score, and formatting helpers. It throws
`useChompContext must be used within a <Chomp> component.` when called outside
the provider.

### Ready-to-use preset

Use `CommitChomp` when you want the standard layout. It is composed from the
same public parts:

```tsx title="commit-chomp-preset.tsx"
import { CommitChomp } from "commitchomp/react"

<CommitChomp
  username="akkaldhami"
  year="last"
  theme="ocean"
  showMonths
  showWeekdays
  showTotal
  showBest
/>
```

`CommitChomp` adds `showMonths`, `showWeekdays`, `showTotal`, and `showBest`.
It also retains the convenience `shape` and `speed` props. `shape` may be
`rounded`, `square`, `circle`, `diamond`, `hexagon`, or `triangle`; `speed` is
milliseconds per move (70–1000, default 140). These two props are preset-only;
the compound `<Chomp>` API is limited to its documented data, game, and input
props.

### Keyboard and game controls

Arrow keys or WASD steer while playing. **P** starts, pauses, or resumes;
**Q** or **Escape** quits. Disable keyboard or swipe input with `keyboard={false}`
or `swipe={false}`, or set `playKey={false}` to turn off P. The D-pad is
available as an independent part.

For custom controls, compose the button parts or use `useChompContext()` from
inside a child component:

```tsx title="custom-controls.tsx"
"use client"

import {
  Chomp,
  ChompFooter,
  ChompPlayButton,
  ChompStatus,
} from "commitchomp/react"

export function CustomControls() {
  return (
    <Chomp username="akkaldhami">
      <ChompFooter>
        <ChompPlayButton className="my-play-button">
          Start / pause
        </ChompPlayButton>
        <ChompStatus />
      </ChompFooter>
    </Chomp>
  )
}
```

### Hooks and framework-free API

`useContributions(username, options)` loads a grid and total for custom React
layouts. `useChomp(grid, options)` creates and subscribes to a game controller.
For controller methods, use `useChompContext()` inside a compound part.

The framework-free API remains available from `commitchomp`:

```ts title="vanilla-game.ts"
import {
  attachControls,
  createController,
  fetchContributions,
} from "commitchomp"

const grid = await fetchContributions("akkaldhami", { year: "last" })
const game = createController(grid)
const board = document.querySelector("#board")
if (!board) throw new Error("Missing #board element")

const detachControls = attachControls(game, board)
game.start()
game.turn("up")

// Clean up when the UI is disposed.
detachControls()
game.destroy()
```

### Themes and CSS variables

Built-in themes are `github`, `emerald`, `teal`, `ocean`, `indigo`, `violet`,
`rose`, `orange`, `amber`, `dracula`, `mono`, `nitro`, `sunset`, `arctic`,
`sakura`, and `citrus`. A custom theme has a `primary` color and optional
`snake` and `empty` colors.

Import the stylesheet, then override any variable on the component or an
ancestor. Variables inherit, so one wrapper can theme multiple games:

| Variable             | Default                  | Purpose                                   |
| -------------------- | ------------------------ | ----------------------------------------- |
| `--chomp-primary`    | `#30a14e`                | Contribution levels and primary controls. |
| `--chomp-snake`      | `currentColor`           | Snake body.                               |
| `--chomp-empty`      | Faint current-color tint | Empty cells.                              |
| `--chomp-fg`         | `inherit`                | Text and foreground.                      |
| `--chomp-gap`        | `3px`                    | Space between cells and labels.           |
| `--chomp-radius`     | `3px`                    | Cell corner radius.                       |
| `--chomp-label-size` | `0.75rem`                | Month and weekday text size.              |
| `--chomp-tooltip-bg` | `#18181b`                | Tooltip background.                       |
| `--chomp-tooltip-fg` | `#fafafa`                | Tooltip text.                             |
| `--chomp-eye`        | `Canvas`                 | Snake eye color.                          |
| `--chomp-tongue`     | `#ef4444`                | Snake tongue color.                       |

```css title="globals.css"
.profile-game {
  --chomp-primary: #8b5cf6;
  --chomp-snake: #f97316;
  --chomp-empty: color-mix(in srgb, currentColor 8%, transparent);
  --chomp-fg: #27272a;
  --chomp-gap: 4px;
  --chomp-radius: 2px;
  --chomp-label-size: 0.8rem;
  --chomp-tooltip-bg: #111827;
  --chomp-tooltip-fg: #f9fafb;
  --chomp-eye: white;
  --chomp-tongue: #ef4444;
}
```

### Install from the shadcn registry

Add the registry to `components.json`, then install the editable composition:

```json title="components.json"
{
  "registries": {
    "@commitchomp": "https://commitchomp.vercel.app/r/{name}.json"
  }
}
```

```bash title="terminal"
npx shadcn@latest add @commitchomp/commit-chomp

npx shadcn@latest add @commitchomp/commit-chomp-hooks

npx shadcn@latest add @commitchomp/commit-chomp-example
```

### GitHub README badge

GitHub README files support HTML and hosted images, not custom JavaScript or
CSS. Use the SVG endpoint to show an animated contribution graph that links to
the playable page:

```html title="README.md"
<a href="https://commitchomp.vercel.app/play/akkaldhami?theme=orange&year=last">
  <picture>
    <source
      media="(prefers-color-scheme: dark)"
      srcset="
        https://commitchomp.vercel.app/preview/akkaldhami.svg?theme=orange&year=last&mode=dark
      "
    />
    <img
      alt="Play snake on akkaldhami's GitHub contributions"
      src="https://commitchomp.vercel.app/preview/akkaldhami.svg?theme=orange&year=last&mode=light"
    />
  </picture>
</a>
```

The preview accepts `theme`, `year`, `mode`, `shape`, `speed`, `crawl`, and
`animate`. Its SVG includes the username, contribution total, selected period,
and animated snake.

### Migration from the prop-heavy API

| Old prop/API                                       | Compound API                                                                 |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `showMonths` / `showWeekdays`                      | Add or omit `<ChompMonths />` and `<ChompWeekdays />`.                       |
| `showTotal` / `showBest`                           | Add or omit `<ChompTotal />` and `<ChompBest />`.                            |
| `showButtons`                                      | Add or omit `<ChompPlayButton />` and `<ChompQuitButton />`.                 |
| `tooltip={false}`                                  | Omit `<ChompTooltip />`.                                                     |
| `formatTooltip={fn}`                               | Use `<ChompTooltip>{fn}</ChompTooltip>`.                                     |
| `renderTotal={fn}`                                 | Use `<ChompTotal>{fn}</ChompTotal>`.                                         |
| `labels`                                           | Supply button children or render function children for status/summary parts. |
| `classNames`                                       | Put `className` on the individual part.                                      |
| `controls={{ keyboard, swipe, playKey, quitKey }}` | Pass these props directly to `<Chomp>`.                                      |
| `onControllerChange`                               | Use `useChompContext()` in a child component.                                |
| Single `<CommitChomp />`                           | Compose `<Chomp>` with the parts you need.                                   |

The game engine, controller, and framework-free exports are unchanged.

## Development

From the monorepo root:

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm build
```

## License

MIT
