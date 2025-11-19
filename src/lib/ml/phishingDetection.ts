import * as tf from '@tensorflow/tfjs';

/**
 * Phishing Detection ML Model
 * Detects phishing emails using NLP and pattern recognition
 */

interface EmailFeatures {
  subject: string;
  body: string;
  sender: string;
  hasUrgency: boolean;
  hasLinks: boolean;
  hasAttachments: boolean;
  suspiciousWords: number;
  domainMismatch: boolean;
}

interface PhishingPrediction {
  isPhishing: boolean;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  indicators: string[];
}

class PhishingDetectionModel {
  private model: tf.LayersModel | null = null;
  private isModelLoaded = false;

  /**
   * Initialize and train the model
   */
  async initialize(): Promise<void> {
    if (this.isModelLoaded) return;

    try {
      // Create a neural network for phishing detection
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [7], // 7 features
            units: 32,
            activation: 'relu',
            name: 'hidden1'
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.dense({
            units: 16,
            activation: 'relu',
            name: 'hidden2'
          }),
          tf.layers.dense({
            units: 1,
            activation: 'sigmoid',
            name: 'output'
          })
        ]
      });

      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'binaryCrossentropy',
        metrics: ['accuracy']
      });

      // Train with synthetic data
      await this.trainWithSyntheticData();

      this.isModelLoaded = true;
      console.log('✅ Phishing Detection ML Model initialized');
    } catch (error) {
      console.error('Error initializing phishing detection model:', error);
      this.isModelLoaded = false;
    }
  }

  /**
   * Train model with synthetic data
   */
  private async trainWithSyntheticData(): Promise<void> {
    if (!this.model) return;

    const trainingData: number[][] = [];
    const labels: number[] = [];

    // Phishing examples
    for (let i = 0; i < 100; i++) {
      trainingData.push([
        1, // hasUrgency
        1, // hasLinks
        Math.random() > 0.5 ? 1 : 0, // hasAttachments
        Math.random() * 0.5 + 0.5, // suspiciousWords (normalized)
        1, // domainMismatch
        Math.random() * 0.3 + 0.7, // subject suspiciousness
        Math.random() * 0.3 + 0.7, // body suspiciousness
      ]);
      labels.push(1); // Phishing
    }

    // Legitimate examples
    for (let i = 0; i < 100; i++) {
      trainingData.push([
        Math.random() > 0.7 ? 1 : 0, // hasUrgency
        Math.random() > 0.5 ? 1 : 0, // hasLinks
        Math.random() > 0.8 ? 1 : 0, // hasAttachments
        Math.random() * 0.3, // suspiciousWords (normalized)
        0, // domainMismatch
        Math.random() * 0.3, // subject suspiciousness
        Math.random() * 0.3, // body suspiciousness
      ]);
      labels.push(0); // Legitimate
    }

    const xs = tf.tensor2d(trainingData);
    const ys = tf.tensor1d(labels);

    await this.model.fit(xs, ys, {
      epochs: 50,
      batchSize: 32,
      shuffle: true,
      verbose: 0
    });

    xs.dispose();
    ys.dispose();
  }

  /**
   * Extract features from email
   */
  private extractFeatures(email: EmailFeatures): number[] {
    const suspiciousWords = [
      'urgent', 'verify', 'suspended', 'limited time', 'click here',
      'act now', 'winner', 'prize', 'free', 'congratulations',
      'account', 'security', 'update', 'confirm', 'immediately'
    ];

    const subjectLower = email.subject.toLowerCase();
    const bodyLower = email.body.toLowerCase();
    
    const suspiciousWordCount = suspiciousWords.reduce((count, word) => {
      return count + (subjectLower.includes(word) ? 1 : 0) +
             (bodyLower.includes(word) ? 1 : 0);
    }, 0);

    const normalizedSuspiciousWords = Math.min(suspiciousWordCount / 10, 1);

    // Check for domain mismatch (simplified)
    const domainMismatch = email.sender.includes('@') && 
      !email.sender.match(/@(gmail|yahoo|outlook|hotmail|company)\./i);

    return [
      email.hasUrgency ? 1 : 0,
      email.hasLinks ? 1 : 0,
      email.hasAttachments ? 1 : 0,
      normalizedSuspiciousWords,
      domainMismatch ? 1 : 0,
      subjectLower.includes('urgent') || subjectLower.includes('verify') ? 0.8 : 0.2,
      bodyLower.includes('click') || bodyLower.includes('verify') ? 0.8 : 0.2,
    ];
  }

  /**
   * Detect phishing in email
   */
  async detectPhishing(email: EmailFeatures): Promise<PhishingPrediction> {
    if (!this.model || !this.isModelLoaded) {
      return this.ruleBasedDetection(email);
    }

    try {
      const features = this.extractFeatures(email);
      const input = tf.tensor2d([features]);

      const prediction = this.model.predict(input) as tf.Tensor;
      const predictionValue = await prediction.data();
      const confidence = predictionValue[0];

      input.dispose();
      prediction.dispose();

      const isPhishing = confidence > 0.5;
      const riskLevel = confidence > 0.8 ? 'high' : confidence > 0.6 ? 'medium' : 'low';

      const indicators: string[] = [];
      if (email.hasUrgency) indicators.push('Urgent language detected');
      if (email.hasLinks) indicators.push('Contains links');
      if (email.hasAttachments) indicators.push('Contains attachments');
      if (email.suspiciousWords > 3) indicators.push('Multiple suspicious keywords');
      if (email.domainMismatch) indicators.push('Suspicious sender domain');

      return {
        isPhishing,
        confidence,
        riskLevel,
        indicators
      };
    } catch (error) {
      console.error('Error in phishing detection:', error);
      return this.ruleBasedDetection(email);
    }
  }

  /**
   * Rule-based fallback detection
   */
  private ruleBasedDetection(email: EmailFeatures): PhishingPrediction {
    let score = 0;
    const indicators: string[] = [];

    if (email.hasUrgency) {
      score += 0.2;
      indicators.push('Urgent language');
    }
    if (email.hasLinks) {
      score += 0.15;
      indicators.push('Contains links');
    }
    if (email.hasAttachments) {
      score += 0.1;
      indicators.push('Contains attachments');
    }
    if (email.suspiciousWords > 3) {
      score += 0.3;
      indicators.push('Multiple suspicious keywords');
    }
    if (email.domainMismatch) {
      score += 0.25;
      indicators.push('Suspicious sender domain');
    }

    const isPhishing = score > 0.5;
    const confidence = Math.min(score, 1);
    const riskLevel = score > 0.7 ? 'high' : score > 0.5 ? 'medium' : 'low';

    return {
      isPhishing,
      confidence,
      riskLevel,
      indicators
    };
  }

  /**
   * Get model info
   */
  getModelInfo(): { isLoaded: boolean } {
    return {
      isLoaded: this.isModelLoaded
    };
  }
}

// Singleton instance
export const phishingDetectionModel = new PhishingDetectionModel();

// Export types
export type { EmailFeatures, PhishingPrediction };

