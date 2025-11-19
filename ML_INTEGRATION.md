# Machine Learning Integration with TensorFlow.js

This document describes the ML integration in PixelPerfect using TensorFlow.js.

## Overview

The application uses TensorFlow.js to provide:
1. **Adaptive Difficulty System** - Automatically adjusts game difficulty based on user performance
2. **Personalized Recommendations** - Suggests games, content, and learning paths based on user behavior

## Architecture

### ML Models

#### 1. Adaptive Difficulty Model (`src/lib/ml/adaptiveDifficulty.ts`)

A neural network that predicts optimal difficulty levels for users based on:
- Average score
- Games played
- Current level
- Recent performance
- Time spent per level
- Attempts per level

**Model Architecture:**
- Input: 6 normalized features
- Hidden Layer 1: 16 units (ReLU) + Dropout (0.2)
- Hidden Layer 2: 8 units (ReLU)
- Output: 4 units (Softmax) - one for each difficulty level

**Usage:**
```typescript
import { adaptiveDifficultyModel } from '@/lib/ml';

const prediction = await adaptiveDifficultyModel.predictDifficulty({
  averageScore: 75,
  gamesPlayed: 10,
  level: 5,
  recentScores: [80, 75, 70],
  timeSpent: 120,
  attemptsPerLevel: 2
});

// Returns: { recommendedDifficulty: 'medium', confidence: 0.85, suggestedLevel: 6 }
```

#### 2. Recommendation Model (`src/lib/ml/recommendations.ts`)

A collaborative filtering model that recommends:
- Games to play
- Educational content to view
- Learning categories to explore

**Features:**
- Analyzes user's game history
- Tracks content viewing patterns
- Identifies preferred categories
- Suggests personalized learning paths

**Usage:**
```typescript
import { recommendationModel } from '@/lib/ml';

const recommendations = await recommendationModel.getRecommendations(
  userBehaviorData,
  availableGames,
  availableContent
);
```

## Integration Points

### 1. React Hook (`src/hooks/useML.ts`)

A custom React hook that:
- Initializes ML models on app load
- Provides easy access to ML predictions
- Handles loading and error states

**Usage:**
```typescript
import { useML } from '@/hooks/useML';

const { isInitialized, getDifficultyPrediction, getRecommendations } = useML();
```

### 2. Dashboard Integration

ML recommendations are displayed in the main dashboard (`src/pages/Index.tsx`):
- Shows personalized game suggestions
- Recommends educational content
- Suggests learning categories

### 3. Game Integration Utilities (`src/lib/ml/gameIntegration.ts`)

Helper functions for games to use ML:
- `getGameDifficulty()` - Get difficulty recommendation
- `adjustLevelDifficulty()` - Adjust level based on ML prediction
- `calculateXPReward()` - Calculate XP based on difficulty

## Model Training

### Initial Training

Models are trained with synthetic data on initialization to bootstrap the system.

### Online Learning

The adaptive difficulty model can be updated with real user data:

```typescript
await adaptiveDifficultyModel.updateModel(newData, labels);
```

## Performance Considerations

1. **Lazy Loading**: Models are initialized only when needed
2. **Fallback System**: Rule-based predictions if ML fails
3. **Caching**: Predictions can be cached to reduce computation
4. **Web Workers**: Can be moved to Web Workers for better performance

## Future Enhancements

1. **Phishing Detection**: Train a model to detect phishing emails in real-time
2. **Performance Prediction**: Predict user success rates before starting a level
3. **Anomaly Detection**: Detect unusual patterns in user behavior
4. **A/B Testing**: Compare ML recommendations vs. rule-based
5. **Model Persistence**: Save trained models to IndexedDB for faster loading

## Dependencies

- `@tensorflow/tfjs` - Core TensorFlow.js library
- `@tensorflow/tfjs-vis` - Visualization tools (optional)

## Browser Compatibility

TensorFlow.js works in all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Mobile browsers

## Performance Metrics

- Model initialization: ~1-2 seconds
- Prediction time: <50ms
- Memory usage: ~10-20MB per model

## Troubleshooting

### Models not initializing
- Check browser console for errors
- Ensure TensorFlow.js is properly installed
- Verify WebGL support (required for GPU acceleration)

### Predictions seem inaccurate
- Models start with synthetic data
- Accuracy improves with real user data
- Consider retraining with more data

### Performance issues
- Use Web Workers for heavy computations
- Cache predictions when possible
- Consider reducing model complexity

## References

- [TensorFlow.js Documentation](https://www.tensorflow.org/js)
- [TensorFlow.js Tutorials](https://www.tensorflow.org/js/tutorials)
- [ML in the Browser](https://www.tensorflow.org/js/guide)

