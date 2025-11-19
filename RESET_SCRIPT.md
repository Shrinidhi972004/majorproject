# Reset Script

## 🗑️ Reset All Game Data

This script will reset all game data and user stats to zero while keeping user accounts intact.

### What Gets Reset:

- ✅ All game progress (XP, levels, scores)
- ✅ All game sessions
- ✅ All completed levels
- ✅ All user badges
- ✅ All user stats (total_xp, level, games_played, average_score, badges_earned)

### What Stays:

- ✅ User accounts (email, username, password)
- ✅ Badge definitions (available badges remain)
- ✅ Database structure

## 🚀 How to Run

### Option 1: Using npm script (Recommended)
```bash
cd server
npm run db:reset
```

### Option 2: Direct execution
```bash
cd server
npx tsx db/reset.ts
```

## ⚠️ Warning

**This action is irreversible!** All game progress, scores, XP, and badges will be permanently deleted. User accounts will remain, but all their stats will be reset to zero.

## 📝 Example Output

```
🔄 Starting data reset...
✅ Deleted all game sessions (45 rows)
✅ Deleted all completed levels (23 rows)
✅ Deleted all game progress (3 rows)
✅ Deleted all user badges (5 rows)
✅ Reset all user stats (3 users)

✨ Data reset completed successfully!
📊 All game progress, sessions, levels, badges, and user stats have been reset to zero.
👤 User accounts remain intact.
```

## 🔄 After Reset

After running the reset script:
1. All users will have:
   - `total_xp = 0`
   - `level = 1`
   - `games_played = 0`
   - `average_score = 0`
   - `badges_earned = 0`

2. Users can start fresh and play games again
3. Badges will be re-awarded as they meet criteria again

