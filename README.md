# CommitChomp

Play snake on a GitHub contribution graph. CommitChomp is a React compound
component backed by a framework-free game engine, with keyboard, swipe, and
touch controls.

[Docs and live demo](https://commitchomp.vercel.app/docs) ·
[npm](https://www.npmjs.com/package/commitchomp) ·
[Full API reference](./packages/commitchomp/README.md)

## Install

```bash
npm install commitchomp
# or: pnpm add commitchomp
# or: yarn add commitchomp
# or: bun add commitchomp
```

Import `commitchomp/style.css` once in your app's global CSS entry point:

```tsx title="app/layout.tsx"
import "commitchomp/style.css"
```

For shadcn, add this registry and install the editable composition:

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

## React compound components

`Chomp` owns the data and game state. Compose only the parts your layout needs:

```tsx title="commit-chomp.tsx"
"use client"

import "commitchomp/style.css"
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

### `Chomp` props

| Prop                 | Type                 | Default       | Description                                                             |
| -------------------- | -------------------- | ------------- | ----------------------------------------------------------------------- |
| `username`           | `string`             | —             | GitHub user to load. No account is hardcoded in the package.            |
| `contributions`      | `Grid`               | —             | Custom data as `grid[week][weekday]`; takes precedence over fetching.   |
| `year`               | `number \| "last"`   | `"last"`      | Calendar year or the most recent 12 months.                             |
| `endpoint`           | `string`             | Community API | Contribution-service base URL.                                          |
| `theme`              | `ThemeName \| Theme` | `"github"`    | Named theme or custom colors (`primary`, optional `snake` and `empty`). |
| `wrap`               | `boolean`            | `true`        | Wrap at graph edges instead of ending at a wall.                        |
| `locale`             | `string`             | `"en-US"`     | Date and number formatting locale.                                      |
| `keyboard`           | `boolean`            | `true`        | Arrow/WASD movement and game shortcuts.                                 |
| `swipe`              | `boolean`            | `true`        | Swipe steering.                                                         |
| `playKey`            | `string \| false`    | `"p"`         | Start, pause, or resume key.                                            |
| `quitKey`            | `string \| false`    | `"q"`         | Additional quit key; Escape always quits during play.                   |
| `onGameOver`         | `(result) => void`   | —             | Called on win or loss, not when quitting; result is `{ score, won }`.   |
| `className`, `style` | Native root props    | —             | Root element styling.                                                   |
| Other props          | Native `<div>` props | —             | Native root attributes and event handlers.                              |

`username` is optional for custom data or loading states. `<Chomp>` does not
accept presentation props such as labels or a slot-class map.

### Parts

All parts accept `className` and native props for their rendered element.
Handlers compose with internal handlers. Parts can be reordered, wrapped, or
omitted.

| Part              | Native element | Purpose                                   |
| ----------------- | -------------- | ----------------------------------------- |
| `ChompGraph`      | `div`          | Graph layout wrapper.                     |
| `ChompMonths`     | `div`          | Month labels.                             |
| `ChompWeekdays`   | `div`          | Monday, Wednesday, Friday labels.         |
| `ChompGrid`       | `div`          | Cells, snake, and pointer input.          |
| `ChompTooltip`    | `div`          | Dated cell details; omit to disable.      |
| `ChompFooter`     | `div`          | Controls and summaries layout.            |
| `ChompPlayButton` | `button`       | Start, pause, and resume.                 |
| `ChompQuitButton` | `button`       | Stop a game; not rendered while idle.     |
| `ChompStatus`     | `span`         | Live loading, error, and game status.     |
| `ChompBest`       | `span`         | Best score saved in this browser.         |
| `ChompTotal`      | `span`         | Total contributions and selected period.  |
| `ChompDpad`       | `div`          | Touch directional controls while playing. |

`ChompTooltip`, `ChompStatus`, `ChompBest`, and `ChompTotal` take function
children: `(day: Cell) => ReactNode`, `(info: ChompStatusInfo) => ReactNode`,
`(best: number) => ReactNode`, and `(info: ChompTotalInfo) => ReactNode`.
`useChompContext()` exposes the shared controller and state and throws a clear
error outside `<Chomp>`.

Use `CommitChomp` for the standard composition. It adds `showMonths`,
`showWeekdays`, `showTotal`, and `showBest`; it also retains `shape` and `speed`
as preset-only props. Shapes are `rounded`, `square`, `circle`, `diamond`,
`hexagon`, and `triangle`. Speed is 70–1000 milliseconds per move (default
140).

### Hooks and shortcuts

Use `useContributions(username, options)` to load contribution data and
`useChomp(grid, options)` to manage a controller in custom React layouts.
`useChompContext()` is for descendants of `<Chomp>`.

Arrow keys or WASD steer. **P** starts, pauses, and resumes; **Q** or **Escape**
quits. Set `keyboard={false}`, `swipe={false}`, `playKey={false}`, or a custom
`quitKey` to adjust input.

The framework-free API remains available from `commitchomp`:
`fetchContributions`, `createController`, and `attachControls`.

## Themes and CSS variables

Themes: `github`, `emerald`, `teal`, `ocean`, `indigo`, `violet`, `rose`,
`orange`, `amber`, `dracula`, `mono`, `nitro`, `sunset`, `arctic`, `sakura`, and
`citrus`. Custom themes can set `primary`, `snake`, and `empty`.

Override any variable on the component or an ancestor:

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

Variables are `--chomp-primary`, `--chomp-snake`, `--chomp-empty`,
`--chomp-fg`, `--chomp-gap`, `--chomp-radius`, `--chomp-label-size`,
`--chomp-tooltip-bg`, `--chomp-tooltip-fg`, `--chomp-eye`, and
`--chomp-tongue`.

## GitHub README badge

Use the hosted SVG endpoint; GitHub READMEs support HTML and images but do not
execute custom JavaScript or CSS:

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

The preview supports `theme`, `year`, `mode`, `shape`, `speed`, `crawl`, and
`animate`, and includes a username, contribution total, selected period, and
animated snake.

## Migration

| Previous API                                       | Compound API                                                   |
| -------------------------------------------------- | -------------------------------------------------------------- |
| `showMonths`, `showWeekdays`                       | Add or omit `<ChompMonths />` and `<ChompWeekdays />`.         |
| `showTotal`, `showBest`                            | Add or omit `<ChompTotal />` and `<ChompBest />`.              |
| `showButtons`                                      | Add or omit `<ChompPlayButton />` and `<ChompQuitButton />`.   |
| `tooltip={false}`                                  | Omit `<ChompTooltip />`.                                       |
| `formatTooltip={fn}`                               | `<ChompTooltip>{fn}</ChompTooltip>`.                           |
| `renderTotal={fn}`                                 | `<ChompTotal>{fn}</ChompTotal>`.                               |
| `labels`                                           | Provide button children or function children for status parts. |
| `classNames`                                       | Put `className` on each part.                                  |
| `controls={{ keyboard, swipe, playKey, quitKey }}` | Pass these directly to `<Chomp>`.                              |
| `onControllerChange`                               | Read the controller with `useChompContext()`.                  |

See the [package README](./packages/commitchomp/README.md) for all part details,
function-child types, installation commands, and complete migration guidance.

## Development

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
