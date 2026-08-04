// Grounding fact sheet: Machine learning fundamentals and vocabulary (AI-901 Domain 1).
// This is the tutor's source of truth for this topic — exam-accurate,
// 2026 naming only (Microsoft Foundry, Content Understanding).

export default `
# Machine learning fundamentals and vocabulary (Domain 1, heavily tested)

The exam gives short business scenarios and asks (a) which ML task type fits —
classification, regression, or clustering; (b) whether the learning is
supervised or unsupervised; and (c) core vocabulary: features, labels,
training vs validation data, overfitting, and the train/evaluate/deploy cycle.

## Supervised vs unsupervised learning
- Supervised learning trains on LABELED data — every training example includes
  the known correct answer (the label). The model learns to predict that label
  for new, unseen examples. Classification and regression are supervised.
- Unsupervised learning trains on UNLABELED data — no answers provided. The
  model finds structure on its own. Clustering is unsupervised.
- Exam shortcut: "historical data with known outcomes" → supervised.
  "No labels / no predefined categories" → unsupervised.

## Features and labels
- Features: the INPUT columns — the attributes fed to the model (house size,
  location, age; petal length and width; sensor temperature and vibration).
- Label: the OUTPUT column — the value the model is trained to predict (the
  selling price; the flower species; failed yes/no).
- Only supervised learning uses labels. In clustering there is no label at all.
- The label is not "the most important feature" — it is a different role
  entirely: features go in, the label comes out.

## The three task types
### Classification — predict a CATEGORY (supervised)
- The output is a class chosen from a fixed, predefined list.
- Binary classification: exactly two classes. "Spam or not spam", "will this
  machine fail within 30 days — yes/no", "fraudulent or legitimate".
- Multiclass classification: three or more classes. "Which of three flower
  species, based on petal measurements", "which product category".
- The word "predict" does NOT imply regression — if the answer is a category,
  it is classification, even when phrased as predicting a future event.

### Regression — predict a NUMBER (supervised)
- The output is a numeric value on a continuous scale.
- "Predict the selling price of a house", "predict tomorrow's temperature",
  "predict the number of daily visitors", "forecast next month's demand".

### Clustering — GROUP similar unlabeled items (unsupervised)
- The ONLY unsupervised task of the three. No labels, no predefined groups —
  the algorithm discovers segments of similar items by itself.
- "Segment customers into groups with no predefined categories", "group
  similar news articles when no topics are defined in advance".
- vs multiclass classification: classification assigns items to groups YOU
  defined in advance using labeled examples; clustering DISCOVERS the groups
  from unlabeled data.

## Training data vs validation data (and overfitting)
- Split the labeled data before training: a training set (the model learns
  from this) and a held-out validation set (used only to evaluate).
- Never evaluate on the training data: a model can memorize its training
  examples and score near-perfectly on them while failing on new data. That
  failure mode is OVERFITTING. Very high training accuracy plus much lower
  accuracy on fresh data = overfitting.
- The validation set estimates performance on data the model has never seen —
  the only performance that matters once the model is in production.

## The train / evaluate / deploy cycle
1. Train: fit the model on the training data.
2. Evaluate: measure performance on the held-out validation data; iterate on
   features and model choice until the metrics are acceptable.
3. Deploy: publish the trained model as an endpoint (for example in Azure
   Machine Learning or Microsoft Foundry) that applications call to get
   predictions. After deployment, monitor and retrain as data drifts.

## Classic exam scenario mappings (memorize)
- "Predict the price a house will sell for" → regression.
- "Decide whether an email is spam or not" → binary classification.
- "Segment customers with no labels / no predefined groups" → clustering.
- "Predict flower species from petal measurements (three species)" →
  multiclass classification.
- "Forecast how many units will sell next month" → regression.
- "Predict whether a customer will churn (yes/no)" → binary classification.

## Disambiguation traps the exam loves
- "Predict" plus a yes/no or category answer → classification, NOT regression.
  Regression requires a numeric answer on a continuous scale.
- "Predict a number of X" (visitors, dollars, degrees, days) → regression,
  even when the number concerns a future event.
- "Segment/group customers" WITH labeled examples of each segment →
  multiclass classification. WITHOUT labels → clustering.
- Clustering is the only unsupervised one of the three; classification and
  regression both require labeled data.
- Features are inputs; the label is the output being predicted. The column
  the model predicts is never called a feature.
- High accuracy measured on the training data proves nothing — evaluating on
  training data hides overfitting; always evaluate on held-out validation
  data before deploying.
`
