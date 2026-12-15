# todo.

A fast, keyboard-friendly to-do list built with React, TypeScript, Tailwind CSS v4 and Vite.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check and build to dist/
pnpm preview    # serve the production build
```

## Features

- Add tasks with an optional due date; overdue tasks are flagged
- Mark done, star, edit (double-click, Enter or the pencil) and delete
- Filter by Everything / To do / Done (kept in the URL, e.g. `#/active`)
- Search, mark all done, clear done
- Undo after deleting or clearing
- Reorder by dragging the number, or with Alt + ↑/↓
- Light, dark or system theme
- Saved in the browser (`localStorage`); no account or server needed

### Keyboard

| Key | Action |
| --- | --- |
| `N` | Focus the new-task field |
| `/` | Focus search |
| `Space` | Toggle the focused task |
| `Enter` / `F2` | Edit the focused task |
| `Delete` | Delete the focused task |
| `Alt` + `↑` / `↓` | Move the focused task |
| `Esc` | Cancel an edit or clear search |

## Project structure

```
src/
  App.tsx                 page layout, filtering, shortcuts, undo
  components/             Header, AddTodo, FilterCards, TodoItem, UndoToast, icons
  hooks/useTodos.ts       reducer + localStorage persistence
  hooks/useTheme.ts       light/dark/system theme
  hooks/useHashFilter.ts  filter state from the URL hash
  dates.ts                due-date helpers
  index.css               Tailwind setup and colour tokens
```
