# Theme Engine & Festival Guide

The theme engine separates visual presentation and seasonal decorations completely from core page components and content.

## 1. Switching the Active Theme

Edit `config/theme.config.json`:

```json
{
  "activeTheme": "diwali",
  "enableAnimations": true,
  "enableDecorations": true,
  "autoScheduleEnabled": false,
  "schedule": [
    {
      "themeId": "onam",
      "name": "Onam Celebration",
      "startMonthDay": "08-25",
      "endMonthDay": "09-15"
    }
  ]
}
```

- **`activeTheme`**: Matches the `"id"` of any JSON file in `themes/`.
- **`enableAnimations`**: Master toggle for Framer Motion & CSS decorative animations. Automatically disabled when the visitor's OS has `prefers-reduced-motion: reduce`.
- **`enableDecorations`**: Master toggle for the `FestivalDecorationLayer` and festive top banner.
- **`autoScheduleEnabled`**: When `true`, the server evaluates `schedule` rules (`MM-DD` ranges, including year-wrapping ranges like `12-27` to `01-05`) and activates the matching festival theme automatically.

## 2. Adding a New Theme (Zero Component Changes)

1. Copy `themes/default.json` to `themes/<your-theme>.json`.
2. Set a unique `"id"`, `"name"`, `"description"`, and customize `colors`, `typography`, `styles`, and `decorations`.
3. The theme loader (`src/lib/theme-engine.ts`) automatically discovers all `themes/*.json` files—it will immediately appear in the live `ThemeSwitcher` and can be activated via `config/theme.config.json`.

## 3. Customizing Festival Effects

Each theme's `decorations.effects` object independently enables or disables effects:

- **Christmas**: `snowflakes`, `stars`, `glowingLights`
- **Diwali**: `diyas`, `sparkles`, `fireworks`
- **Onam**: `floralPetals`, `pookalamPattern`
- **New Year**: `confetti`, `sparkles`, `countdown` (`enabled`, `targetDate`, `label`)

All festival modules live in `src/components/decorations/` and are lazy-loaded via `next/dynamic` so inactive festival code is never downloaded by visitors.
