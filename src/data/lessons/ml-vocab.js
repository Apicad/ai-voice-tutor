// Scripted fallback lesson: Machine learning fundamentals and vocabulary.
// `script` fields are written for the EAR: plain spoken prose, no markdown,
// no URLs, 60–120 words (~30–60 seconds at normal speech rate).

export default {
  topicId: 'ml-vocab',
  chunks: [
    {
      id: 'mlv-1',
      title: 'Supervised vs unsupervised',
      script: `Machine learning is how most AI systems get their smarts: instead of a programmer writing every rule, the model learns patterns from data. The exam's favorite first split is supervised versus unsupervised learning. Supervised learning uses labeled data, meaning every training example comes with the right answer already attached, and the model learns to predict that answer. Unsupervised learning uses unlabeled data, no answers at all, so the model has to find structure on its own. Here's a memory hook from your internship: supervised is like few-shot examples with expected outputs, while unsupervised is handing the model raw logs and saying, find me the patterns.`,
      check: {
        type: 'mcq',
        stem: 'What kind of data does supervised learning require?',
        options: [
          'Unlabeled data with no known answers',
          'Labeled data where each example includes the correct answer',
          'Only numeric data',
        ],
        correctIndex: 1,
        explanation: 'Supervised means the training examples carry known answers, called labels.',
      },
    },
    {
      id: 'mlv-2',
      title: 'Features and labels',
      script: `Two words you need cold: features and labels. Features are the input columns, the facts you feed the model. The label is the answer column, the thing you want it to predict. Take a house price dataset. Size, location, number of bedrooms, and age are features. The selling price is the label. In supervised learning you train on rows where the label is known, so the model can predict the label for new rows where it is not. This should feel familiar from your schema validation work: features are like the input fields of a schema, and the label is the output field you expect back.`,
      check: {
        type: 'mcq',
        stem: 'In a house price dataset, the price column the model predicts is called what?',
        options: ['A feature', 'A cluster', 'The label'],
        correctIndex: 2,
        explanation: 'The value being predicted is the label; the inputs are the features.',
      },
    },
    {
      id: 'mlv-3',
      title: 'Classification',
      script: `Now the three model types the exam loves. First up is classification, which predicts a category. If there are exactly two possible categories, like spam or not spam, that is binary classification. If there are three or more, like predicting whether a flower belongs to one of three species based on its petal measurements, that is multiclass classification. The output is always a class, never a quantity. Here is a good gut check: could you answer the question with a name from a fixed list? Then it is classification. Whether it is binary or multiclass just depends on how long that list is, two options or more than two.`,
      check: {
        type: 'tf',
        stem: 'True or false: predicting one of three flower species from petal measurements is multiclass classification.',
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: 'Three or more possible categories makes it multiclass classification.',
      },
    },
    {
      id: 'mlv-4',
      title: 'Regression',
      script: `Second type: regression, which predicts a number on a continuous scale rather than a category. Predicting the selling price of a house, tomorrow's temperature, or how many visitors a website will get, those are all regression, because the answer is a quantity. Now here is the trap the exam sets constantly. The word predict appears in both classification and regression questions, so ignore it. Ask instead: what shape is the answer? A category from a fixed list means classification. A number that could land anywhere on a scale means regression. Predict the price is regression. Predict whether the price will rise, yes or no, is binary classification.`,
      check: {
        type: 'mcq',
        stem: 'A company wants to predict the selling price of a home. Which task type is this?',
        options: ['Regression', 'Binary classification', 'Clustering'],
        correctIndex: 0,
        explanation: 'A price is a numeric value on a continuous scale, so this is regression.',
      },
    },
    {
      id: 'mlv-5',
      title: 'Clustering',
      script: `Third type: clustering, and it is the odd one out, because it is the only unsupervised one of the three. Clustering takes unlabeled data and groups similar items together, discovering the segments on its own. The classic exam story is a retailer that wants to segment its customers but has no predefined groups and no labeled examples. That is clustering. The signal words are group, segment, and similar, combined with no labels. Compare that with multiclass classification, which also puts things into groups, but only groups you defined in advance with labeled training data. No labels and discovering the groups means clustering. Known labels and learning to assign them means classification.`,
      check: {
        type: 'mcq',
        stem: 'A retailer wants to segment customers into groups but has no labeled examples. Which task type fits?',
        options: ['Multiclass classification', 'Clustering', 'Regression'],
        correctIndex: 1,
        explanation: 'Grouping similar items with no labels is clustering, the unsupervised task.',
      },
    },
    {
      id: 'mlv-6',
      title: 'Train, evaluate, deploy',
      script: `Last piece: how models get built and trusted. You split your labeled data into a training set and a validation set. The model learns from the training data, then you evaluate it on the validation data it has never seen. Why not evaluate on the training data? Because a model can memorize its training examples and score almost perfectly on them while failing on anything new. That is overfitting, and held-out validation data is how you catch it. The full cycle the exam wants is train, evaluate, deploy: once the validation metrics look good, you deploy the model as an endpoint applications can call. You checked agent outputs before shipping them in your internship, and this is the same discipline.`,
      check: {
        type: 'tf',
        stem: 'True or false: it is fine to measure a model final accuracy on the same data it was trained on.',
        options: ['True', 'False'],
        correctIndex: 1,
        explanation: 'Evaluating on training data hides overfitting; you must use held-out validation data.',
      },
    },
  ],
}
