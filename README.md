# Code Reader

A game for getting faster at reading code. You see a short function and pick
what it does. There are 60 questions, each in Python, JavaScript, Go, Rust, Java
and C++.

**Play it: https://checktosee.github.io/code-reader/**

## Modes

- **Speed:** read as much as you can in 60 seconds. A right answer scores its
  lines of code, and a wrong one costs 3 seconds.
- **Practice:** 10 questions with no clock. You see the right answer after each.
- **Streak:** 20 seconds per question. One miss ends the run.

Best scores are saved in your browser, separately for each language.

## Run it

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

| Command | What it does |
|---|---|
| `bun run dev` | Starts the game for development |
| `bun run build` | Builds the site into `dist/` |
| `bun test` | Tests the rules and scoring |
| `bun run lint` | Checks the code style |
| `bun run check:questions` | Runs every function and checks its saved answer |
| `bun run deploy` | Builds the site and publishes it to GitHub Pages |

## Questions

They all live in `src/questions.json`. Each one has a right description, 3 wrong
ones, and a version in every language with its code, a sample call and the
answer.

After changing them, run the checker. Name a topic to check only that one, which
is much quicker:

```sh
bun run check:questions loops
```

It really runs the code, so it needs `python3`, `go`, `rustc`, `java` (21 or
newer) and `clang++`. It can't tell whether a description is true, so read those
yourself. Keep functions to 16 lines so they fit on one screen.

## Where things are

- `src/App.tsx` is the menu. Each mode has its own `*Game.tsx` and `*Results.tsx`.
- `src/round.ts`, `src/practice.ts` and `src/streak.ts` hold each mode's rules.
- `src/index.css` has the colors for the light and dark themes.
- `scripts/` has the question checker.
