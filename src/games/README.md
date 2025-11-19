# Games Folder Structure

This directory contains all game implementations, each in its own self-contained folder.

## Folder Structure

Each game follows the same organizational structure:

```
game-name/
├── components/          # Game-specific React components
├── constants/           # Game constants, questions, sample data
│   └── index.ts
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Game-specific utility functions
├── GameName.tsx        # Main game component
└── index.ts            # Public exports
```

## Games

### 1. Phishing Detective
**Path:** `src/games/phishing-detective/`

- **Purpose:** Learn to identify and avoid phishing attacks
- **Main Component:** `PhishingDetective.tsx`
- **Types:** `GameStage`, `PhishingEmail`, `AssessmentQuestion`, `GameProgress`
- **Constants:** Pre/post assessment questions, sample phishing emails

### 2. Cyber Judge
**Path:** `src/games/cyber-judge/`

- **Purpose:** Navigate cyber law cases and make judicial decisions
- **Main Component:** `CyberJudge.tsx`
- **Types:** `GameStage`, `LegalCase`, `AssessmentQuestion`, `GameProgress`
- **Constants:** Pre/post assessment questions, sample legal cases

### 3. Legislation Architect
**Path:** `src/games/legislation-architect/`

- **Purpose:** Build legal frameworks and understand compliance
- **Main Component:** `LegislationArchitect.tsx`
- **Types:** `GameStage`, `LawImpact`, `AssessmentQuestion`, `GameProgress`
- **Constants:** Pre/post assessment questions

## Adding a New Game

1. Create a new folder in `src/games/` with the game name (kebab-case)
2. Create the folder structure:
   - `components/` - for game-specific components
   - `constants/` - for game data and constants
   - `types/` - for TypeScript definitions
   - `utils/` - for utility functions
3. Create the main game component file
4. Create an `index.ts` file that exports the main component and re-exports types/constants
5. Update `src/App.tsx` to import and route to the new game

## Importing Games

Games are imported from their index files:

```typescript
import PhishingDetective from "@/games/phishing-detective";
import CyberJudge from "@/games/cyber-judge";
import LegislationArchitect from "@/games/legislation-architect";
```

## Benefits of This Structure

- **Modularity:** Each game is self-contained
- **Scalability:** Easy to add new games without affecting others
- **Maintainability:** Clear separation of concerns
- **Reusability:** Types and utilities can be shared within a game
- **Organization:** Easy to find game-specific code

