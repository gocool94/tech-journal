import type { LessonContentOverride } from '../domainLabTypes';

export const AI_PLATFORM_COURSE_CONTENT: Record<string, Record<number, LessonContentOverride>> = {
  'machine-learning': {
    1: {
      chapterIntro:
        'Before touching XGBoost or neural nets, anchor every ML project to a dummy baseline and a metric aligned with business cost. On a 1% fraud dataset, predicting all zeros hits 99% accuracy while missing 100% of fraud—PR-AUC and cost-weighted F1 tell the real story.',
      practice: {
        title: 'Cost-Weighted Binary Metric & Baseline Evaluator',
        prompt:
          'Given equal-length lists `y_true` and `y_pred` (each 0 or 1), plus `fn_cost` and `fp_cost`, compute: `precision`, `recall`, `f1`, `baseline_acc` (accuracy of always predicting the majority class of `y_true`, choosing 0 on a tie), and `total_cost` (`fn * fn_cost + fp * fp_cost`). Round floats to 4 decimal places (`round(x, 4)` / `Math.round(x * 10000) / 10000`). Use `0.0` when a denominator is zero.',
        example:
          'evaluate_binary_metrics([1, 0, 1, 0, 0], [1, 1, 0, 0, 0], 50, 5) -> {"precision": 0.5, "recall": 0.5, "f1": 0.5, "baseline_acc": 0.6, "total_cost": 55}',
        fn: { py: 'evaluate_binary_metrics', js: 'evaluateBinaryMetrics' },
        starter: {
          py: 'def evaluate_binary_metrics(y_true, y_pred, fn_cost, fp_cost):\n    # return dict with keys: precision, recall, f1, baseline_acc, total_cost\n    pass\n',
          js: 'function evaluateBinaryMetrics(yTrue, yPred, fnCost, fpCost) {\n  // return object with keys: precision, recall, f1, baseline_acc, total_cost\n  \n}\n',
        },
        solution: {
          py: `def evaluate_binary_metrics(y_true, y_pred, fn_cost, fp_cost):
    tp = fp = fn = tn = 0
    for yt, yp in zip(y_true, y_pred):
        if yt == 1 and yp == 1:
            tp += 1
        elif yt == 0 and yp == 1:
            fp += 1
        elif yt == 1 and yp == 0:
            fn += 1
        else:
            tn += 1
    precision = round(tp / (tp + fp), 4) if (tp + fp) > 0 else 0.0
    recall = round(tp / (tp + fn), 4) if (tp + fn) > 0 else 0.0
    f1 = round((2 * precision * recall) / (precision + recall), 4) if (precision + recall) > 0 else 0.0
    n = len(y_true)
    pos = sum(y_true)
    neg = n - pos
    baseline_acc = round(max(pos, neg) / n, 4) if n > 0 else 0.0
    total_cost = round(fn * fn_cost + fp * fp_cost, 4)
    return {
        "precision": precision,
        "recall": recall,
        "f1": f1,
        "baseline_acc": baseline_acc,
        "total_cost": total_cost,
    }
`,
          js: `function evaluateBinaryMetrics(yTrue, yPred, fnCost, fpCost) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (let i = 0; i < yTrue.length; i++) {
    const yt = yTrue[i], yp = yPred[i];
    if (yt === 1 && yp === 1) tp++;
    else if (yt === 0 && yp === 1) fp++;
    else if (yt === 1 && yp === 0) fn++;
    else tn++;
  }
  const precision = tp + fp > 0 ? r4(tp / (tp + fp)) : 0;
  const recall = tp + fn > 0 ? r4(tp / (tp + fn)) : 0;
  const f1 = precision + recall > 0 ? r4((2 * precision * recall) / (precision + recall)) : 0;
  const n = yTrue.length;
  const pos = yTrue.reduce((a, b) => a + b, 0);
  const neg = n - pos;
  const baseline_acc = n > 0 ? r4(Math.max(pos, neg) / n) : 0;
  const total_cost = r4(fn * fnCost + fp * fpCost);
  return { precision, recall, f1, baseline_acc, total_cost };
}
`,
        },
        tests: [
          {
            input: [[1, 0, 1, 0, 0], [1, 1, 0, 0, 0], 50, 5],
            expected: { precision: 0.5, recall: 0.5, f1: 0.5, baseline_acc: 0.6, total_cost: 55 },
          },
          {
            input: [[0, 0, 0, 1, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 100, 2],
            expected: { precision: 0, recall: 0, f1: 0, baseline_acc: 0.9, total_cost: 100 },
          },
          {
            input: [[1, 1, 0, 1], [1, 1, 0, 1], 25, 10],
            expected: { precision: 1, recall: 1, f1: 1, baseline_acc: 0.75, total_cost: 0 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-1-q1',
          question: 'A fraud detector runs on transactions where 0.5% are fraudulent. Which offline metric best measures ranking quality without rewarding "predict all 0s"?',
          options: [
            'Classification accuracy',
            'Precision-Recall AUC (PR-AUC)',
            'Mean Squared Error on class labels',
            'Majority-class R-squared',
          ],
          correctIndex: 1,
          explanation:
            'PR-AUC focuses on the rare positive class (precision vs recall) and is unaffected by huge true-negative counts that inflate accuracy and even ROC-AUC.',
        },
        {
          id: 'ml-1-q2',
          question: 'Why should you ship or benchmark a DummyClassifier or simple rule before training gradient boosted trees?',
          options: [
            'Scikit-Learn requires a DummyClassifier inside every Pipeline',
            'It establishes a zero-skill floor to verify your features and pipeline actually add lift',
            'DummyClassifiers automatically tune hyperparameters for XGBoost',
            'It prevents class imbalance in the test set',
          ],
          correctIndex: 1,
          explanation:
            'If a complex model barely beats a majority-class or simple heuristic baseline, you immediately know the signal is weak or misframed before wasting weeks tuning.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 1,
        chapterIntro:
          'Before touching XGBoost or neural nets, anchor every ML project to a dummy baseline and a metric aligned with business cost.',
        flowTitle: 'KPI-to-Metric Framing Pipeline',
        flowStages: [
          { label: 'Business KPI', detail: 'Translate product goal into asymmetric FP vs FN dollar costs.', example: 'Missed fraud = $120, false alert = $3' },
          { label: 'Dummy Baseline', detail: 'Measure majority-class or simple SQL rule on validation.', example: 'Dummy PR-AUC = 0.012' },
          { label: 'Offline Proxy', detail: 'Pick PR-AUC / F-beta that correlates with online lift.', example: 'PR-AUC + cost curve' },
          { label: 'Ship Gate', detail: 'Require statistically significant lift over baseline before A/B.', example: 'Val PR-AUC >= 0.45' },
        ],
        mistakeHunt: {
          prompt: 'Spot the evaluation mistake in this fraud model sign-off script:',
          badCode: `model.fit(X_train, y_train)
acc = accuracy_score(y_val, model.predict(X_val))
if acc > 0.98:
    promote_to_prod(model)`,
          options: [
            'accuracy_score cannot be used on binary classification',
            'On imbalanced fraud data, 98% accuracy can still miss almost every fraud case',
            'model.predict should be called on X_train instead of X_val',
            'promote_to_prod must be called before model.fit',
          ],
          correctIndex: 1,
          fixCode: `probs = model.predict_proba(X_val)[:, 1]
pr_auc = average_precision_score(y_val, probs)
if pr_auc > baseline_pr_auc + 0.15:
    promote_to_prod(model)`,
          explanation:
            'If fraud is 1% of traffic, predicting 0 everywhere gives 99% accuracy and passes the > 0.98 check while catching zero fraudsters.',
        },
        tradeoff: {
          antiPattern: 'Picking ROC-AUC or accuracy by habit regardless of class skew and error costs.',
          bestPractice: 'Compute PR-AUC plus explicit expected dollar cost (`FN * cost_fn + FP * cost_fp`) against a baseline.',
          interviewAnswer:
            'On rare events like 1% fraud or churn, ROC-AUC stays artificially high because FPR grows slowly when negatives dominate; PR-AUC directly exposes false-positive bloat.',
          productionTip:
            'Write down your offline metric AND your online A/B guardrail metric (e.g., manual review queue capacity) in the design doc before training.',
        },
      },
    },
    2: {
      chapterIntro:
        'Data leakage turns offline 0.99 AUC superstars into production disasters. Whenever rows are time-ordered or multiple rows belong to the same user, random k-fold shuffling leaks future outcomes and user identity straight into validation.',
      practice: {
        title: 'Time-Aware Split & Entity Leakage Auditor',
        prompt:
          'Given `records` (each `{ "id": str, "entity_id": str, "ts": int }`) and integer `cutoff_ts`, partition into `train_ids` (`ts < cutoff_ts`, preserving input order) and `test_ids` (`ts >= cutoff_ts`, preserving input order). Count `shared_entities` (number of unique `entity_id`s appearing in BOTH train and test), and return `{ "train_ids": [...], "test_ids": [...], "shared_entities": int, "leak_free": bool }` where `leak_free` is `True` only when `shared_entities == 0` and both splits are non-empty.',
        example:
          'split_and_audit_time([{"id":"r1","entity_id":"u1","ts":10},{"id":"r2","entity_id":"u2","ts":25}], 20) -> {"train_ids":["r1"],"test_ids":["r2"],"shared_entities":0,"leak_free":true}',
        fn: { py: 'split_and_audit_time', js: 'splitAndAuditTime' },
        starter: {
          py: 'def split_and_audit_time(records, cutoff_ts):\n    # return dict with keys: train_ids, test_ids, shared_entities, leak_free\n    pass\n',
          js: 'function splitAndAuditTime(records, cutoffTs) {\n  // return object with keys: train_ids, test_ids, shared_entities, leak_free\n  \n}\n',
        },
        solution: {
          py: `def split_and_audit_time(records, cutoff_ts):
    train_ids = []
    test_ids = []
    train_entities = set()
    test_entities = set()
    for r in records:
        if r["ts"] < cutoff_ts:
            train_ids.append(r["id"])
            train_entities.add(r["entity_id"])
        else:
            test_ids.append(r["id"])
            test_entities.add(r["entity_id"])
    shared = len(train_entities & test_entities)
    return {
        "train_ids": train_ids,
        "test_ids": test_ids,
        "shared_entities": shared,
        "leak_free": shared == 0 and len(train_ids) > 0 and len(test_ids) > 0,
    }
`,
          js: `function splitAndAuditTime(records, cutoffTs) {
  const train_ids = [];
  const test_ids = [];
  const trainEntities = new Set();
  const testEntities = new Set();
  for (const r of records) {
    if (r.ts < cutoffTs) {
      train_ids.push(r.id);
      trainEntities.add(r.entity_id);
    } else {
      test_ids.push(r.id);
      testEntities.add(r.entity_id);
    }
  }
  let shared_entities = 0;
  for (const e of trainEntities) {
    if (testEntities.has(e)) shared_entities++;
  }
  const leak_free = shared_entities === 0 && train_ids.length > 0 && test_ids.length > 0;
  return { train_ids, test_ids, shared_entities, leak_free };
}
`,
        },
        tests: [
          {
            input: [
              [
                { id: 'r1', entity_id: 'u1', ts: 10 },
                { id: 'r2', entity_id: 'u2', ts: 25 },
              ],
              20,
            ],
            expected: { train_ids: ['r1'], test_ids: ['r2'], shared_entities: 0, leak_free: true },
          },
          {
            input: [
              [
                { id: 'r1', entity_id: 'u1', ts: 5 },
                { id: 'r2', entity_id: 'u2', ts: 15 },
                { id: 'r3', entity_id: 'u1', ts: 30 },
                { id: 'r4', entity_id: 'u3', ts: 40 },
              ],
              20,
            ],
            expected: { train_ids: ['r1', 'r2'], test_ids: ['r3', 'r4'], shared_entities: 1, leak_free: false },
          },
          {
            input: [[{ id: 'r1', entity_id: 'u1', ts: 30 }], 20],
            expected: { train_ids: [], test_ids: ['r1'], shared_entities: 0, leak_free: false },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-2-q1',
          question: 'A dataset has 50,000 support tickets across 4,000 customers. You want to evaluate generalization to unseen customers. Which splitter should you use?',
          options: ['Standard KFold(shuffle=True)', 'GroupKFold grouped by customer_id', 'LeaveOneOut on ticket_id', 'Random 80/20 row split'],
          correctIndex: 1,
          explanation:
            'GroupKFold ensures all tickets from a customer live in either train or validation, preventing the model from memorizing customer-specific quirks.',
        },
        {
          id: 'ml-2-q2',
          question: 'Why does running `StandardScaler().fit_transform(X)` before `train_test_split` cause leakage?',
          options: [
            'It drops categorical columns from X_test',
            'Test-set mean and variance leak into the scaling parameters used during training',
            'StandardScaler changes the row order of y_train',
            'It converts sparse matrices into dense integers',
          ],
          correctIndex: 1,
          explanation:
            'Validation/test statistics influence the centering and scaling of training features, leaking future or holdout distribution info.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 2,
        chapterIntro:
          'Data leakage turns offline 0.99 AUC superstars into production disasters. Split chronologically and group by entity before touching any transform.',
        flowTitle: 'Leak-Free Split & Verification Flow',
        flowStages: [
          { label: 'Sort & Group', detail: 'Order events by timestamp and identify entity keys.', example: 'user_id + event_ts' },
          { label: 'Cutoff Split', detail: 'Partition train < cutoff <= val < test_cutoff <= test.', example: 'Train Q1-Q3, Val Oct, Test Nov' },
          { label: 'Overlap Audit', detail: 'Assert max(train.ts) < min(test.ts) and check entity leakage.', example: 'assert shared_users == 0' },
          { label: 'Fit Inside Fold', detail: 'Fit scalers, imputers, and encoders only on train fold.', example: 'pipe.fit(X_train, y_train)' },
        ],
        mistakeHunt: {
          prompt: 'Find the subtle leakage bug in this preprocessing & CV snippet:',
          badCode: `X_scaled = StandardScaler().fit_transform(df[features])
scores = cross_val_score(LogisticRegression(), X_scaled, df["churn"], cv=5)`,
          options: [
            'LogisticRegression requires MinMaxScaler instead of StandardScaler',
            'StandardScaler was fit on the entire dataset before cross_val_score split the folds',
            'cross_val_score cannot run with cv=5',
            'df["churn"] must also be scaled with StandardScaler',
          ],
          correctIndex: 1,
          fixCode: `pipe = make_pipeline(StandardScaler(), LogisticRegression())
scores = cross_val_score(pipe, df[features], df["churn"], cv=TimeSeriesSplit(5))`,
          explanation:
            'Wrapping the scaler inside a Pipeline forces each CV fold to compute mean/std strictly from its own training indices.',
        },
        tradeoff: {
          antiPattern: 'Randomly shuffling time-series churn or fraud records and scaling the whole DataFrame upfront.',
          bestPractice: 'Use chronological cutoffs + GroupKFold / TimeSeriesSplit, with all preprocessing inside `Pipeline`.',
          interviewAnswer:
            'Random splits let future macro trends and same-user records appear in both train and test, inflating CV scores by 5-20% over live performance.',
          productionTip:
            'Add a CI assertion verifying `train_max_ts < val_min_ts` and zero target-column derivations in feature lists.',
        },
      },
    },
    3: {
      chapterIntro:
        'Train-serve skew happens when notebooks normalize or encode columns ad hoc while production APIs apply slightly different logic. Scikit-Learn `Pipeline` + `ColumnTransformer` locks every imputation, scaling, and encoding step into a single serializable artifact.',
      practice: {
        title: 'Leak-Free Train-Only Standard Scaler',
        prompt:
          'Implement `fit_transform_scaler(values, train_indices, eval_indices)` that computes population `mean` and `std` (`sqrt(mean((x - mean)^2))`) using ONLY `values[i]` for `i` in `train_indices`. Then transform both `train_indices` and `eval_indices` using `(x - mean) / std` (or `0.0` if `std == 0`). Return `{ "mean": ..., "std": ..., "train_scaled": [...], "eval_scaled": [...] }` with all numbers rounded to 4 decimals.',
        example:
          'fit_transform_scaler([10, 20, 30, 100], [0, 1, 2], [3]) -> {"mean": 20, "std": 8.165, "train_scaled": [-1.2247, 0, 1.2247], "eval_scaled": [9.798]}',
        fn: { py: 'fit_transform_scaler', js: 'fitTransformScaler' },
        starter: {
          py: 'def fit_transform_scaler(values, train_indices, eval_indices):\n    # fit mean/std ONLY on train_indices; return mean, std, train_scaled, eval_scaled\n    pass\n',
          js: 'function fitTransformScaler(values, trainIndices, evalIndices) {\n  // fit mean/std ONLY on trainIndices; return mean, std, train_scaled, eval_scaled\n  \n}\n',
        },
        solution: {
          py: `import math

def fit_transform_scaler(values, train_indices, eval_indices):
    train_vals = [values[i] for i in train_indices]
    n = len(train_vals)
    if n == 0:
        return {"mean": 0.0, "std": 0.0, "train_scaled": [], "eval_scaled": [0.0 for _ in eval_indices]}
    mean = sum(train_vals) / n
    var = sum((x - mean) ** 2 for x in train_vals) / n
    std = math.sqrt(var)
    def scale(x):
        if std == 0:
            return 0.0
        v = round((x - mean) / std, 4)
        return 0.0 if v == 0 else v
    m_out = round(mean, 4)
    s_out = round(std, 4)
    return {
        "mean": 0.0 if m_out == 0 else m_out,
        "std": 0.0 if s_out == 0 else s_out,
        "train_scaled": [scale(values[i]) for i in train_indices],
        "eval_scaled": [scale(values[i]) for i in eval_indices],
    }
`,
          js: `function fitTransformScaler(values, trainIndices, evalIndices) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const trainVals = trainIndices.map((i) => values[i]);
  const n = trainVals.length;
  if (n === 0) {
    return { mean: 0, std: 0, train_scaled: [], eval_scaled: evalIndices.map(() => 0) };
  }
  const mean = trainVals.reduce((a, b) => a + b, 0) / n;
  const variance = trainVals.reduce((a, x) => a + (x - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);
  const scale = (x) => (std === 0 ? 0 : r4((x - mean) / std));
  return {
    mean: r4(mean),
    std: r4(std),
    train_scaled: trainIndices.map((i) => scale(values[i])),
    eval_scaled: evalIndices.map((i) => scale(values[i])),
  };
}
`,
        },
        tests: [
          {
            input: [[10, 20, 30, 100], [0, 1, 2], [3]],
            expected: { mean: 20, std: 8.165, train_scaled: [-1.2247, 0, 1.2247], eval_scaled: [9.798] },
          },
          {
            input: [[5, 5, 5, 10], [0, 1, 2], [3]],
            expected: { mean: 5, std: 0, train_scaled: [0, 0, 0], eval_scaled: [0] },
          },
          {
            input: [[2, 4, 6, 8, 10], [0, 2, 4], [1, 3]],
            expected: { mean: 6, std: 3.266, train_scaled: [-1.2247, 0, 1.2247], eval_scaled: [-0.6124, 0.6124] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-3-q1',
          question: 'In production, your API receives a new country code `"JP"` that never appeared in training. What prevents `OneHotEncoder` from crashing?',
          options: [
            'Setting `drop="first"`',
            'Setting `handle_unknown="ignore"`',
            'Using `SimpleImputer(strategy="median")` after encoding',
            'Wrapping the encoder in `StandardScaler`',
          ],
          correctIndex: 1,
          explanation:
            '`handle_unknown="ignore"` encodes unseen categories as an all-zero vector instead of throwing a ValueError during live inference.',
        },
        {
          id: 'ml-3-q2',
          question: 'Why serialize the full `Pipeline([("prep", prep), ("model", clf)])` instead of saving only the fitted `clf`?',
          options: [
            'It makes the model file 10x smaller on disk',
            'It guarantees training and serving apply identical medians, scaling means, and category mappings',
            'FastAPI only loads Scikit-Learn Pipeline objects',
            'It removes the need for input schema validation',
          ],
          correctIndex: 1,
          explanation:
            'Bundling preprocessing with the estimator eliminates train-serve skew caused by mismatched column order or recalculated statistics.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 3,
        chapterIntro:
          'Scikit-Learn `Pipeline` and `ColumnTransformer` bundle preprocessing and modeling into one leak-free, deployable graph.',
        flowTitle: 'ColumnTransformer Execution Graph',
        flowStages: [
          { label: 'Column Routing', detail: 'Split raw DataFrame into numeric and categorical subsets.', example: 'num=["age","spend"], cat=["plan"]' },
          { label: 'Parallel Branches', detail: 'Impute + scale numerics; impute + one-hot encode categoricals.', example: 'SimpleImputer -> StandardScaler' },
          { label: 'Concatenate Matrix', detail: 'Horizontal stack outputs in deterministic column order.', example: 'Shape (N, 14)' },
          { label: 'Estimator Step', detail: 'Feed transformed array straight into fitted classifier.', example: 'pipe.predict_proba(raw_df)' },
        ],
        mistakeHunt: {
          prompt: 'Identify why this preprocessing code breaks in production inference:',
          badCode: `prep = ColumnTransformer([
    ("cat", OneHotEncoder(), ["plan", "country"]),
])
prep.fit(X_train)
# Live traffic arrives with country="BR" (unseen in X_train)`,
          options: [
            'ColumnTransformer cannot accept two categorical columns',
            'OneHotEncoder defaults to handle_unknown="error" and raises ValueError on "BR"',
            'prep.fit must be called on X_test as well',
            'OneHotEncoder requires numeric inputs first',
          ],
          correctIndex: 1,
          fixCode: `prep = ColumnTransformer([
    ("cat", OneHotEncoder(handle_unknown="ignore"), ["plan", "country"]),
])`,
          explanation:
            'By default `OneHotEncoder` raises an exception on unknown categories; `handle_unknown="ignore"` degrades gracefully to an all-zero slice.',
        },
        tradeoff: {
          antiPattern: 'Writing separate pandas `.fillna()` and `.get_dummies()` scripts for training vs FastAPI serving.',
          bestPractice: 'Keep every stateful transform inside a `ColumnTransformer` + `Pipeline` exported as one artifact.',
          interviewAnswer:
            '`pd.get_dummies` produces different column sets on single-row inference payloads, whereas `OneHotEncoder(handle_unknown="ignore")` preserves exact feature alignment.',
          productionTip:
            'Always call `set_output(transform="pandas")` or validate `feature_names_in_` during smoke tests so silent column reordering fails immediately.',
        },
      },
    },
    4: {
      chapterIntro:
        'Before reaching for deep ensembles, test regularized linear models. Ridge (L2) shrinks correlated weights smoothly while Lasso (L1) zeroes out noise—and comparing train vs validation loss immediately exposes high bias vs high variance.',
      practice: {
        title: 'Ridge L2 Objective & Bias-Variance Diagnostics',
        prompt:
          'Given `y_true`, `y_pred_train`, `y_pred_val`, weight list `weights`, and regularization `alpha`, compute `train_mse` (`mean((y_true - y_pred_train)^2)`), `val_mse`, `l2_penalty` (`alpha * sum(w^2)`), and `ridge_objective` (`train_mse + l2_penalty`), all rounded to 4 decimals. Also classify `diagnosis`: `"underfitting"` if `train_mse > 0.25 and val_mse > 0.25`, else `"overfitting"` if `val_mse - train_mse > 0.15`, else `"well_fit"`.',
        example:
          'ridge_loss_and_diagnose([1, 2], [1, 2], [1.5, 2.5], [0.5, -0.5], 0.1) -> {"train_mse": 0, "val_mse": 0.25, "l2_penalty": 0.05, "ridge_objective": 0.05, "diagnosis": "overfitting"}',
        fn: { py: 'ridge_loss_and_diagnose', js: 'ridgeLossAndDiagnose' },
        starter: {
          py: 'def ridge_loss_and_diagnose(y_true, y_pred_train, y_pred_val, weights, alpha):\n    # return dict with keys: train_mse, val_mse, l2_penalty, ridge_objective, diagnosis\n    pass\n',
          js: 'function ridgeLossAndDiagnose(yTrue, yPredTrain, yPredVal, weights, alpha) {\n  // return object with keys: train_mse, val_mse, l2_penalty, ridge_objective, diagnosis\n  \n}\n',
        },
        solution: {
          py: `def ridge_loss_and_diagnose(y_true, y_pred_train, y_pred_val, weights, alpha):
    n = len(y_true)
    train_mse_raw = sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred_train)) / n
    val_mse_raw = sum((yt - yp) ** 2 for yt, yp in zip(y_true, y_pred_val)) / n
    l2_raw = alpha * sum(w ** 2 for w in weights)
    obj_raw = train_mse_raw + l2_raw
    if train_mse_raw > 0.25 and val_mse_raw > 0.25:
        diagnosis = "underfitting"
    elif (val_mse_raw - train_mse_raw) > 0.15:
        diagnosis = "overfitting"
    else:
        diagnosis = "well_fit"
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    return {
        "train_mse": r4(train_mse_raw),
        "val_mse": r4(val_mse_raw),
        "l2_penalty": r4(l2_raw),
        "ridge_objective": r4(obj_raw),
        "diagnosis": diagnosis,
    }
`,
          js: `function ridgeLossAndDiagnose(yTrue, yPredTrain, yPredVal, weights, alpha) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const n = yTrue.length;
  const trainMseRaw = yTrue.reduce((acc, yt, i) => acc + (yt - yPredTrain[i]) ** 2, 0) / n;
  const valMseRaw = yTrue.reduce((acc, yt, i) => acc + (yt - yPredVal[i]) ** 2, 0) / n;
  const l2Raw = alpha * weights.reduce((acc, w) => acc + w ** 2, 0);
  const objRaw = trainMseRaw + l2Raw;
  let diagnosis = 'well_fit';
  if (trainMseRaw > 0.25 && valMseRaw > 0.25) {
    diagnosis = 'underfitting';
  } else if (valMseRaw - trainMseRaw > 0.15) {
    diagnosis = 'overfitting';
  }
  return {
    train_mse: r4(trainMseRaw),
    val_mse: r4(valMseRaw),
    l2_penalty: r4(l2Raw),
    ridge_objective: r4(objRaw),
    diagnosis,
  };
}
`,
        },
        tests: [
          {
            input: [[1, 2], [1, 2], [1.5, 2.5], [0.5, -0.5], 0.1],
            expected: { train_mse: 0, val_mse: 0.25, l2_penalty: 0.05, ridge_objective: 0.05, diagnosis: 'overfitting' },
          },
          {
            input: [[1, 2, 3], [1.1, 1.9, 3.1], [1.2, 2.1, 2.9], [0.4, 0.2], 0.5],
            expected: { train_mse: 0.01, val_mse: 0.02, l2_penalty: 0.1, ridge_objective: 0.11, diagnosis: 'well_fit' },
          },
          {
            input: [[1, 2, 3], [2, 2, 2], [2, 2, 2], [0.1, 0.1], 1.0],
            expected: { train_mse: 0.6667, val_mse: 0.6667, l2_penalty: 0.02, ridge_objective: 0.6867, diagnosis: 'underfitting' },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-4-q1',
          question: 'When should you standardize features before fitting Ridge (L2) or Lasso (L1) regression?',
          options: [
            'Never, because linear models are scale-invariant',
            'Always, so large-scale features (like income in dollars) are not penalized less than small-scale features',
            'Only when using L1, never for L2',
            'Only on the validation split',
          ],
          correctIndex: 1,
          explanation:
            'Regularization penalizes coefficient magnitude `w_j`. If `spend` is in cents vs dollars, its weight shrinks 100x and receives unfairly tiny penalty unless scaled.',
        },
        {
          id: 'ml-4-q2',
          question: 'Your linear regression achieves 0.96 R² on training data but 0.52 R² on validation data across 400 engineered features. What is the best next move?',
          options: [
            'Remove regularization to fit training even closer',
            'Increase L2/L1 penalty (`alpha`) or prune noisy features to reduce variance',
            'Add polynomial degree-4 interaction terms',
            'Switch to a single unpruned DecisionTreeRegressor',
          ],
          correctIndex: 1,
          explanation:
            'A wide gap between train and validation scores signals high variance (overfitting); stronger regularization or feature selection directly shrinks variance.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 4,
        chapterIntro:
          'Regularized linear models expose feature signal and bias-variance tradeoffs cleanly before moving to non-linear ensembles.',
        flowTitle: 'Regularization & Bias-Variance Diagnostic Loop',
        flowStages: [
          { label: 'Scale Features', detail: 'Standardize numerics inside train fold so penalties apply fairly.', example: 'mean=0, std=1' },
          { label: 'Sweep Alpha', detail: 'Cross-validate L1/L2 strength on log grid.', example: 'alphas=[0.01, 0.1, 1, 10]' },
          { label: 'Compare Gaps', detail: 'Inspect train vs val error for bias vs variance.', example: 'High train err = high bias' },
          { label: 'Audit Weights', detail: 'Flag massive coefficients that hint at target leakage.', example: '|w_refund| = 14.2 -> inspect!' },
        ],
        mistakeHunt: {
          prompt: 'Spot why feature weights from this Ridge model cannot be compared for importance:',
          badCode: `ridge = Ridge(alpha=10.0)
ridge.fit(X_raw[["age_years", "annual_revenue_cents"]], y_train)
print(dict(zip(["age_years", "annual_revenue_cents"], ridge.coef_)))`,
          options: [
            'Ridge cannot fit two columns at once',
            'Features have vastly different scales, distorting both L2 penalty and coefficient magnitude',
            'alpha=10.0 is illegal in Scikit-Learn',
            'ridge.coef_ returns probabilities instead of weights',
          ],
          correctIndex: 1,
          fixCode: `pipe = make_pipeline(StandardScaler(), Ridge(alpha=10.0))
pipe.fit(X_raw[["age_years", "annual_revenue_cents"]], y_train)`,
          explanation:
            'Without `StandardScaler`, `annual_revenue_cents` is orders of magnitude larger than `age_years`, making its raw weight tiny and distorting L2 shrinkage.',
        },
        tradeoff: {
          antiPattern: 'Jumping straight to a 1,000-tree ensemble without checking a regularized linear baseline.',
          bestPractice: 'Benchmark standardized Ridge/LogisticRegression first and inspect top positive/negative weights.',
          interviewAnswer:
            'L1 (Lasso) uses `|w|` whose diamond constraint corners force weak weights to exact zero (sparse selection); L2 (Ridge) uses `w^2` to shrink correlated weights evenly.',
          productionTip:
            'In regulated finance or healthcare scoring, a well-engineered Logistic Regression with monotonic bins often beats black-box models on compliance speed.',
        },
      },
    },
    5: {
      chapterIntro:
        'Single decision trees partition feature space with greedy impurity splits, making them expressive but prone to memorizing noise. Random Forests stabilize variance by bagging bootstrap samples and subsampling features at every split.',
      practice: {
        title: 'Gini Impurity & Split Gain Calculator',
        prompt:
          'Given binary class `labels` (`0` or `1`) and boolean `left_mask` (`True` sends row to left child, `False` to right child), compute `parent_gini`, `weighted_gini` (`(n_left/n)*gini_left + (n_right/n)*gini_right`), and `gini_gain` (`parent_gini - weighted_gini`). Recall `gini(S) = 1 - p0^2 - p1^2` (or `0.0` if `S` is empty). Round all outputs to 4 decimals.',
        example:
          'best_gini_split([1, 1, 0, 0], [True, True, False, False]) -> {"parent_gini": 0.5, "weighted_gini": 0, "gini_gain": 0.5}',
        fn: { py: 'best_gini_split', js: 'bestGiniSplit' },
        starter: {
          py: 'def best_gini_split(labels, left_mask):\n    # return dict with keys: parent_gini, weighted_gini, gini_gain\n    pass\n',
          js: 'function bestGiniSplit(labels, leftMask) {\n  // return object with keys: parent_gini, weighted_gini, gini_gain\n  \n}\n',
        },
        solution: {
          py: `def best_gini_split(labels, left_mask):
    def gini(vals):
        n = len(vals)
        if n == 0:
            return 0.0
        p1 = sum(vals) / n
        p0 = 1.0 - p1
        return 1.0 - (p0 * p0 + p1 * p1)
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    n = len(labels)
    left = [y for y, m in zip(labels, left_mask) if m]
    right = [y for y, m in zip(labels, left_mask) if not m]
    p_gini = gini(labels)
    w_gini = (len(left) / n) * gini(left) + (len(right) / n) * gini(right) if n > 0 else 0.0
    gain = p_gini - w_gini
    return {
        "parent_gini": r4(p_gini),
        "weighted_gini": r4(w_gini),
        "gini_gain": r4(gain),
    }
`,
          js: `function bestGiniSplit(labels, leftMask) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const gini = (vals) => {
    const n = vals.length;
    if (n === 0) return 0;
    const p1 = vals.reduce((a, b) => a + b, 0) / n;
    const p0 = 1 - p1;
    return 1 - (p0 * p0 + p1 * p1);
  };
  const n = labels.length;
  const left = [];
  const right = [];
  for (let i = 0; i < n; i++) {
    if (leftMask[i]) left.push(labels[i]);
    else right.push(labels[i]);
  }
  const pGini = gini(labels);
  const wGini = n > 0 ? (left.length / n) * gini(left) + (right.length / n) * gini(right) : 0;
  return {
    parent_gini: r4(pGini),
    weighted_gini: r4(wGini),
    gini_gain: r4(pGini - wGini),
  };
}
`,
        },
        tests: [
          {
            input: [[1, 1, 0, 0], [true, true, false, false]],
            expected: { parent_gini: 0.5, weighted_gini: 0, gini_gain: 0.5 },
          },
          {
            input: [[1, 1, 0, 0, 0], [true, false, false, false, false]],
            expected: { parent_gini: 0.48, weighted_gini: 0.3, gini_gain: 0.18 },
          },
          {
            input: [[1, 1, 1], [true, true, false]],
            expected: { parent_gini: 0, weighted_gini: 0, gini_gain: 0 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-5-q1',
          question: 'Why does a Random Forest sample a random subset of features (`max_features`) at each split instead of considering all columns?',
          options: [
            'To require StandardScaler on all numeric inputs',
            'To decorrelate trees so one dominant predictor does not make every tree identical',
            'To convert Gini impurity into RMSE',
            'To eliminate the need for out-of-bag rows',
          ],
          correctIndex: 1,
          explanation:
            'If one feature is very strong, bagged trees without feature subsampling look nearly identical and averaging them barely reduces variance.',
        },
        {
          id: 'ml-5-q2',
          question: 'What does `oob_score=True` evaluate in a RandomForestClassifier?',
          options: [
            'Validation score on a separate future test file',
            'Accuracy on each sample using only trees whose bootstrap draw excluded that sample',
            'Training accuracy after pruning leaf nodes',
            'Feature importance via permutation shuffling',
          ],
          correctIndex: 1,
          explanation:
            'Roughly 36.8% of rows are left out of each bootstrap sample, giving an internal out-of-bag validation estimate for free.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 5,
        chapterIntro:
          'Trees handle non-linear thresholds without feature scaling, while Random Forests tame single-tree variance via bootstrap aggregation and feature subsampling.',
        flowTitle: 'Random Forest Bagging & OOB Flow',
        flowStages: [
          { label: 'Bootstrap Draw', detail: 'Sample N rows with replacement per tree (~63.2% unique).', example: 'Tree #1..300' },
          { label: 'Feature Subsample', detail: 'Pick sqrt(D) candidate features at each split node.', example: 'max_features="sqrt"' },
          { label: 'Depth Guardrails', detail: 'Cap depth or leaf size to stop memorizing noise.', example: 'min_samples_leaf=5' },
          { label: 'OOB & Vote', detail: 'Average predicted probabilities across decorrelated trees.', example: 'oob_score=True' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this Random Forest is overfitting severely on noisy tabular data:',
          badCode: `rf = RandomForestClassifier(
    n_estimators=500,
    max_depth=None,
    min_samples_leaf=1,
    max_features=1.0,
)`,
          options: [
            'n_estimators=500 is too small for Random Forest',
            'max_features=1.0 disables feature subsampling while unpruned leaves memorize single noisy rows',
            'RandomForestClassifier requires early_stopping_rounds',
            'max_depth=None prevents trees from splitting numeric features',
          ],
          correctIndex: 1,
          fixCode: `rf = RandomForestClassifier(
    n_estimators=300,
    max_depth=12,
    min_samples_leaf=5,
    max_features="sqrt",
)`,
          explanation:
            'Using `max_features=1.0` reverts to pure bagging with correlated trees, and `min_samples_leaf=1` with `max_depth=None` lets leaves fit single outlier rows.',
        },
        tradeoff: {
          antiPattern: 'Growing unconstrained `max_depth=None, min_samples_leaf=1` forests on noisy tabular datasets.',
          bestPractice: 'Bound `min_samples_leaf` (5-20) and `max_features="sqrt"`, using OOB score for quick sanity checks.',
          interviewAnswer:
            'Random Forest trains independent deep trees in parallel to cut variance; Gradient Boosting trains shallow dependent trees sequentially to cut bias.',
          productionTip:
            'Remember OOB validation still leaks if multiple rows share a `user_id` or time dependency—always keep your proper holdout split.',
        },
      },
    },
    6: {
      chapterIntro:
        'Gradient boosting dominates structured tabular ML by iteratively fitting shallow trees to residual errors. Pairing a small learning rate with early stopping extracts maximum generalization without memorizing validation noise.',
      practice: {
        title: 'Boosting Early-Stopping Patience Monitor',
        prompt:
          'Given `val_losses` (list of floats, one per boosting round `0..n-1`) and integer `patience` (`>= 1`), find the lowest loss. A round strictly improves if `loss < best_loss - 1e-6`. Track `no_improve` count; once `no_improve == patience`, stop immediately at that round (`stopped_round = i`, `stopped_early = True`). If training finishes all rounds without triggering patience, `stopped_round = len(val_losses) - 1`, `stopped_early = False`. Return `{ "best_iteration": int, "best_loss": float, "stopped_round": int, "stopped_early": bool }` with `best_loss` rounded to 4 decimals.',
        example:
          'early_stopping_trace([0.50, 0.42, 0.39, 0.40, 0.41], 2) -> {"best_iteration": 2, "best_loss": 0.39, "stopped_round": 4, "stopped_early": true}',
        fn: { py: 'early_stopping_trace', js: 'earlyStoppingTrace' },
        starter: {
          py: 'def early_stopping_trace(val_losses, patience):\n    # return dict with keys: best_iteration, best_loss, stopped_round, stopped_early\n    pass\n',
          js: 'function earlyStoppingTrace(valLosses, patience) {\n  // return object with keys: best_iteration, best_loss, stopped_round, stopped_early\n  \n}\n',
        },
        solution: {
          py: `def early_stopping_trace(val_losses, patience):
    best_loss = val_losses[0]
    best_iter = 0
    no_improve = 0
    stopped_round = len(val_losses) - 1
    stopped_early = False
    for i in range(1, len(val_losses)):
        loss = val_losses[i]
        if loss < best_loss - 1e-6:
            best_loss = loss
            best_iter = i
            no_improve = 0
        else:
            no_improve += 1
            if no_improve >= patience:
                stopped_round = i
                stopped_early = True
                break
    b_out = round(best_loss, 4)
    return {
        "best_iteration": best_iter,
        "best_loss": 0.0 if b_out == 0 else b_out,
        "stopped_round": stopped_round,
        "stopped_early": stopped_early,
    }
`,
          js: `function earlyStoppingTrace(valLosses, patience) {
  let bestLoss = valLosses[0];
  let bestIter = 0;
  let noImprove = 0;
  let stoppedRound = valLosses.length - 1;
  let stoppedEarly = false;
  for (let i = 1; i < valLosses.length; i++) {
    const loss = valLosses[i];
    if (loss < bestLoss - 1e-6) {
      bestLoss = loss;
      bestIter = i;
      noImprove = 0;
    } else {
      noImprove++;
      if (noImprove >= patience) {
        stoppedRound = i;
        stoppedEarly = true;
        break;
      }
    }
  }
  const bOut = Math.round(bestLoss * 10000) / 10000;
  return {
    best_iteration: bestIter,
    best_loss: bOut === 0 ? 0 : bOut,
    stopped_round: stoppedRound,
    stopped_early: stoppedEarly,
  };
}
`,
        },
        tests: [
          {
            input: [[0.5, 0.42, 0.39, 0.4, 0.41], 2],
            expected: { best_iteration: 2, best_loss: 0.39, stopped_round: 4, stopped_early: true },
          },
          {
            input: [[0.6, 0.55, 0.55, 0.52, 0.53], 2],
            expected: { best_iteration: 3, best_loss: 0.52, stopped_round: 4, stopped_early: false },
          },
          {
            input: [[0.3, 0.31, 0.32, 0.33, 0.25], 3],
            expected: { best_iteration: 0, best_loss: 0.3, stopped_round: 3, stopped_early: true },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-6-q1',
          question: 'Why do XGBoost and LightGBM usually use shallow trees (`max_depth` 3-7) rather than depth-20 trees?',
          options: [
            'Boosting reduces bias sequentially; shallow trees capture bounded interactions without overfitting residuals',
            'LightGBM throws an out-of-memory error above depth 8',
            'Shallow trees do not require an objective function',
            'Deep trees cannot be used with early stopping',
          ],
          correctIndex: 0,
          explanation:
            'Each boosting step corrects remaining errors; shallow trees act as weak learners that generalize far better when summed over hundreds of rounds.',
        },
        {
          id: 'ml-6-q2',
          question: 'What happens if you pass `eval_set=[(X_test, y_test)]` to `early_stopping_rounds=50`?',
          options: [
            'Nothing, test set is untouched',
            'The test set leaks into choosing `best_iteration`, making final test metrics optimistically biased',
            'XGBoost raises a LeakageError automatically',
            'Training speed increases 5x',
          ],
          correctIndex: 1,
          explanation:
            'Early stopping uses `eval_set` to pick the stopping round; always pass a validation split and keep `X_test` completely unseen until final reporting.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 6,
        chapterIntro:
          'Sequential residual boosting with XGBoost/LightGBM wins tabular benchmarks when paired with low learning rates, subsampling, and validation early stopping.',
        flowTitle: 'Gradient Boosting Training Loop',
        flowStages: [
          { label: 'Init Prediction', detail: 'Start with base log-odds prior from training labels.', example: 'base_score=mean(y)' },
          { label: 'Fit Residual Tree', detail: 'Grow shallow tree on negative gradients using subsampled rows/cols.', example: 'subsample=0.8, colsample=0.8' },
          { label: 'Shrink & Update', detail: 'Add `learning_rate * leaf_weights` to ensemble score.', example: 'lr=0.05' },
          { label: 'Early Stop Check', detail: 'Monitor `eval_metric` on `X_val` and snapshot best round.', example: 'early_stopping_rounds=50' },
        ],
        mistakeHunt: {
          prompt: 'Find the mistake in this XGBoost training configuration:',
          badCode: `xgb = XGBClassifier(n_estimators=2000, learning_rate=0.05, early_stopping_rounds=50)
xgb.fit(X_train, y_train, eval_set=[(X_test, y_test)])
print("Final Test PR-AUC:", average_precision_score(y_test, xgb.predict_proba(X_test)[:, 1]))`,
          options: [
            'n_estimators=2000 cannot be paired with learning_rate=0.05',
            'eval_set uses X_test, leaking test performance into early stopping selection',
            'predict_proba[:, 0] should be passed to average_precision_score',
            'XGBClassifier does not accept eval_set',
          ],
          correctIndex: 1,
          fixCode: `xgb.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
print("Final Test PR-AUC:", average_precision_score(y_test, xgb.predict_proba(X_test)[:, 1]))`,
          explanation:
            'Early stopping must watch a dedicated validation set (`X_val, y_val`) so `X_test` remains an honest estimate of unseen generalization.',
        },
        tradeoff: {
          antiPattern: 'Cranking `learning_rate=0.3` with fixed `n_estimators=100` and no validation early stopping.',
          bestPractice: 'Set `n_estimators=3000`, `learning_rate=0.03-0.05`, and let `early_stopping_rounds=50` on `X_val` pick the exact tree count.',
          interviewAnswer:
            'LightGBM uses histogram-based binning and leaf-wise growth for much faster training on wide/large tables, whereas XGBoost defaults to depth-wise trees with strong L1/L2 defaults.',
          productionTip:
            'When retraining on `train + val` after finding `best_iteration`, scale `n_estimators` slightly (~1.1x) to match the extra data instead of turning early stopping off blindly.',
        },
      },
    },
    7: {
      chapterIntro:
        'Default `0.5` classification thresholds assume equal false-positive and false-negative costs and balanced priors—both rarely true in industry. Sweeping thresholds against business cost often delivers bigger ROI than swapping algorithms.',
      practice: {
        title: 'Cost-Optimal Decision Threshold Optimizer',
        prompt:
          'Given `y_true` (`0`/`1`), predicted probabilities `y_prob`, candidate thresholds `candidates`, `fn_cost`, and `fp_cost`, evaluate each threshold `t` (`pred = 1` if `p >= t` else `0`). Pick the threshold minimizing `fn * fn_cost + fp * fp_cost` (break ties by choosing the smaller threshold). Return `{ "best_threshold": t, "min_cost": c, "recall": r, "precision": p }` rounded to 4 decimals.',
        example:
          'optimize_cost_threshold([1, 0, 1, 0], [0.7, 0.6, 0.35, 0.2], [0.3, 0.5, 0.8], 20, 2) -> {"best_threshold": 0.3, "min_cost": 2, "recall": 1, "precision": 0.6667}',
        fn: { py: 'optimize_cost_threshold', js: 'optimizeCostThreshold' },
        starter: {
          py: 'def optimize_cost_threshold(y_true, y_prob, candidates, fn_cost, fp_cost):\n    # return dict with keys: best_threshold, min_cost, recall, precision\n    pass\n',
          js: 'function optimizeCostThreshold(yTrue, yProb, candidates, fnCost, fpCost) {\n  // return object with keys: best_threshold, min_cost, recall, precision\n  \n}\n',
        },
        solution: {
          py: `def optimize_cost_threshold(y_true, y_prob, candidates, fn_cost, fp_cost):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    best_t = None
    best_cost = None
    best_recall = 0.0
    best_prec = 0.0
    for t in sorted(candidates):
        tp = fp = fn = 0
        for yt, yp in zip(y_true, y_prob):
            pred = 1 if yp >= t else 0
            if yt == 1 and pred == 1:
                tp += 1
            elif yt == 0 and pred == 1:
                fp += 1
            elif yt == 1 and pred == 0:
                fn += 1
        cost = fn * fn_cost + fp * fp_cost
        if best_cost is None or cost < best_cost:
            best_cost = cost
            best_t = t
            best_recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            best_prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    return {
        "best_threshold": r4(best_t),
        "min_cost": r4(best_cost),
        "recall": r4(best_recall),
        "precision": r4(best_prec),
    }
`,
          js: `function optimizeCostThreshold(yTrue, yProb, candidates, fnCost, fpCost) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  let bestT = null;
  let bestCost = null;
  let bestRecall = 0;
  let bestPrec = 0;
  const sorted = [...candidates].sort((a, b) => a - b);
  for (const t of sorted) {
    let tp = 0, fp = 0, fn = 0;
    for (let i = 0; i < yTrue.length; i++) {
      const yt = yTrue[i];
      const pred = yProb[i] >= t ? 1 : 0;
      if (yt === 1 && pred === 1) tp++;
      else if (yt === 0 && pred === 1) fp++;
      else if (yt === 1 && pred === 0) fn++;
    }
    const cost = fn * fnCost + fp * fpCost;
    if (bestCost === null || cost < bestCost) {
      bestCost = cost;
      bestT = t;
      bestRecall = tp + fn > 0 ? tp / (tp + fn) : 0;
      bestPrec = tp + fp > 0 ? tp / (tp + fp) : 0;
    }
  }
  return {
    best_threshold: r4(bestT),
    min_cost: r4(bestCost),
    recall: r4(bestRecall),
    precision: r4(bestPrec),
  };
}
`,
        },
        tests: [
          {
            input: [[1, 0, 1, 0], [0.7, 0.6, 0.35, 0.2], [0.3, 0.5, 0.8], 20, 2],
            expected: { best_threshold: 0.3, min_cost: 2, recall: 1, precision: 0.6667 },
          },
          {
            input: [[1, 0, 0, 0], [0.55, 0.6, 0.4, 0.1], [0.2, 0.5, 0.7], 5, 10],
            expected: { best_threshold: 0.7, min_cost: 5, recall: 0, precision: 0 },
          },
          {
            input: [[1, 1, 0, 0], [0.9, 0.45, 0.4, 0.1], [0.42, 0.5, 0.8], 10, 1],
            expected: { best_threshold: 0.42, min_cost: 0, recall: 1, precision: 1 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-7-q1',
          question: 'What is a common side effect of applying SMOTE or aggressive `scale_pos_weight` before threshold tuning?',
          options: [
            'Predicted probabilities shift upward and become miscalibrated relative to true base rates',
            'Tree depth automatically increases to 20',
            'ROC-AUC drops to 0.0',
            'The model stops outputting binary predictions',
          ],
          correctIndex: 0,
          explanation:
            'Oversampling or heavy positive class weighting alters the prior odds seen during training, inflating predicted probabilities unless recalibrated.',
        },
        {
          id: 'ml-7-q2',
          question: 'Which data split should you use to choose your deployment decision threshold?',
          options: [
            'Training set predictions',
            'Out-of-fold validation predictions',
            'The final test set',
            'Synthetic SMOTE samples',
          ],
          correctIndex: 1,
          explanation:
            'Always optimize the decision cutoff on validation or out-of-fold CV predictions so the untouched test set reflects realistic post-threshold performance.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 7,
        chapterIntro:
          'Never leave the classification cutoff at 0.5 by default. Optimize thresholds directly against false-positive and false-negative business costs.',
        flowTitle: 'Cost-Driven Threshold Calibration Flow',
        flowStages: [
          { label: 'OOF Probabilities', detail: 'Collect out-of-fold predicted probabilities from validation.', example: 'y_prob_oof' },
          { label: 'Define Cost Matrix', detail: 'Quantify FN churn loss vs FP retention discount cost.', example: 'fn_cost=50, fp_cost=4' },
          { label: 'Grid Sweep', detail: 'Evaluate thresholds 0.05..0.95 for lowest expected loss.', example: 'best_t = 0.22' },
          { label: 'Lock in Artifact', detail: 'Store `threshold` alongside model weights for serving.', example: 'alert = p >= 0.22' },
        ],
        mistakeHunt: {
          prompt: 'Spot the hidden bug in this imbalanced churn deployment workflow:',
          badCode: `smote = SMOTE()
X_res, y_res = smote.fit_resample(X, y)
X_train, X_val, y_train, y_val = train_test_split(X_res, y_res, test_size=0.2)`,
          options: [
            'SMOTE only works on text data',
            'Resampling before train_test_split puts synthetic clones of training rows into X_val',
            'train_test_split requires test_size=0.5 for SMOTE',
            'SMOTE must be run after model.predict',
          ],
          correctIndex: 1,
          fixCode: `X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, stratify=y)
# Keep X_val untouched; tune decision threshold on real validation distribution`,
          explanation:
            'Running SMOTE before splitting leaks synthetic near-duplicates across train and validation, creating wildly inflated validation precision/recall.',
        },
        tradeoff: {
          antiPattern: 'Using SMOTE by default on tabular GBDTs and keeping `threshold = 0.5`.',
          bestPractice: 'Train on the natural distribution (or light `scale_pos_weight`), calibrate probabilities, and tune the threshold for minimum business cost.',
          interviewAnswer:
            'Threshold optimization separates probability ranking from action policy—when marketing budgets change next quarter, you update the cutoff without retraining.',
          productionTip:
            'Monitor positive prediction rate (`alert_rate`) in production; a sudden jump usually means upstream feature drift shifted probabilities past your threshold.',
        },
      },
    },
    8: {
      chapterIntro:
        'Exhaustive grid search wastes 80% of compute on dead hyperparameter combinations. Optuna Bayesian TPE sampling focuses trials around promising regions while median pruning kills weak CV runs after the first few folds.',
      practice: {
        title: 'Optuna Trial Pruner & Best Config Selector',
        prompt:
          'Simulate median-pruning across hyperparameter trials. Given `trials` (each `{ "id": str, "step_scores": float[] }`), `baseline_median` (float), and `min_steps` (int, 1-indexed), evaluate each trial: if `len(step_scores) >= min_steps` and `step_scores[min_steps - 1] < baseline_median`, prune it (`pruned_ids`). Otherwise it completes with final score `step_scores[-1]`. Return `{ "best_trial_id": str | None, "best_score": float | None, "pruned_ids": [...] }`, maximizing final score (break ties by smaller `id` alphabetically; round `best_score` to 4 decimals).',
        example:
          'prune_and_select_trial([{"id":"t1","step_scores":[0.6,0.65]},{"id":"t2","step_scores":[0.8,0.88]}], 0.7, 1) -> {"best_trial_id":"t2","best_score":0.88,"pruned_ids":["t1"]}',
        fn: { py: 'prune_and_select_trial', js: 'pruneAndSelectTrial' },
        starter: {
          py: 'def prune_and_select_trial(trials, baseline_median, min_steps):\n    # return dict with keys: best_trial_id, best_score, pruned_ids\n    pass\n',
          js: 'function pruneAndSelectTrial(trials, baselineMedian, minSteps) {\n  // return object with keys: best_trial_id, best_score, pruned_ids\n  \n}\n',
        },
        solution: {
          py: `def prune_and_select_trial(trials, baseline_median, min_steps):
    pruned_ids = []
    best_id = None
    best_score = None
    for t in trials:
        scores = t["step_scores"]
        if len(scores) >= min_steps and scores[min_steps - 1] < baseline_median:
            pruned_ids.append(t["id"])
            continue
        if not scores:
            continue
        final_score = scores[-1]
        if best_score is None or final_score > best_score or (final_score == best_score and t["id"] < best_id):
            best_score = final_score
            best_id = t["id"]
    if best_score is not None:
        b = round(best_score, 4)
        best_score = 0.0 if b == 0 else b
    return {
        "best_trial_id": best_id,
        "best_score": best_score,
        "pruned_ids": pruned_ids,
    }
`,
          js: `function pruneAndSelectTrial(trials, baselineMedian, minSteps) {
  const pruned_ids = [];
  let bestId = null;
  let bestScore = null;
  for (const t of trials) {
    const scores = t.step_scores;
    if (scores.length >= minSteps && scores[minSteps - 1] < baselineMedian) {
      pruned_ids.push(t.id);
      continue;
    }
    if (scores.length === 0) continue;
    const finalScore = scores[scores.length - 1];
    if (bestScore === null || finalScore > bestScore || (finalScore === bestScore && t.id < bestId)) {
      bestScore = finalScore;
      bestId = t.id;
    }
  }
  if (bestScore !== null) {
    const b = Math.round(bestScore * 10000) / 10000;
    bestScore = b === 0 ? 0 : b;
  }
  return {
    best_trial_id: bestId,
    best_score: bestScore,
    pruned_ids,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { id: 't1', step_scores: [0.6, 0.65] },
                { id: 't2', step_scores: [0.8, 0.88] },
              ],
              0.7,
              1,
            ],
            expected: { best_trial_id: 't2', best_score: 0.88, pruned_ids: ['t1'] },
          },
          {
            input: [
              [
                { id: 't1', step_scores: [0.75, 0.62, 0.7] },
                { id: 't2', step_scores: [0.74, 0.78, 0.84] },
                { id: 't3', step_scores: [0.8, 0.81, 0.84] },
              ],
              0.7,
              2,
            ],
            expected: { best_trial_id: 't2', best_score: 0.84, pruned_ids: ['t1'] },
          },
          {
            input: [[{ id: 't1', step_scores: [0.4, 0.5] }], 0.6, 1],
            expected: { best_trial_id: null, best_score: null, pruned_ids: ['t1'] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-8-q1',
          question: 'Why should `learning_rate` and regularization penalties be sampled with `log=True` in Optuna?',
          options: [
            'Because Optuna only accepts logarithmic integers',
            'Uniform linear sampling spends 90% of trials in `[0.02, 0.2]` and almost none near `0.001-0.01`',
            'Log sampling eliminates the need for cross-validation',
            'It converts classification loss into log-loss',
          ],
          correctIndex: 1,
          explanation:
            'Scale parameters span orders of magnitude; log-uniform sampling explores `[0.001, 0.01]` and `[0.01, 0.1]` with equal density.',
        },
        {
          id: 'ml-8-q2',
          question: 'What problem does Nested Cross-Validation solve?',
          options: [
            'Speeding up GPU matrix multiplication',
            'Preventing hyperparameter selection from optimistically biasing your estimate of generalization performance',
            'Handling missing categorical values',
            'Calibrating predicted probabilities',
          ],
          correctIndex: 1,
          explanation:
            'Searching 200 hyperparameter trials on a single CV loop can overfit that CV split; an outer loop evaluates the entire tuning procedure on untouched folds.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 8,
        chapterIntro:
          'Bayesian hyperparameter optimization with Optuna and pruning searches wide spaces efficiently without overfitting the final test set.',
        flowTitle: 'Optuna TPE & Pruning Pipeline',
        flowStages: [
          { label: 'Define Search Space', detail: 'Use log-uniform priors for learning rates and penalties.', example: 'suggest_float(..., log=True)' },
          { label: 'Inner CV Loop', detail: 'Evaluate trial across folds and report intermediate scores.', example: 'trial.report(score, step)' },
          { label: 'Prune Weak Trials', detail: 'Abort trials trailing the historical median early.', example: 'MedianPruner(n_warmup=5)' },
          { label: 'Outer Holdout Eval', detail: 'Retrain winning params and verify on untouched test split.', example: 'Test PR-AUC = 0.831' },
        ],
        mistakeHunt: {
          prompt: 'Identify the subtle validation flaw in this hyperparameter tuning loop:',
          badCode: `def objective(trial):
    lr = trial.suggest_float("lr", 0.01, 0.2)
    model = XGBClassifier(learning_rate=lr).fit(X_train, y_train)
    return average_precision_score(y_test, model.predict_proba(X_test)[:, 1])`,
          options: [
            'trial.suggest_float must return a list',
            'The objective optimizes directly on y_test across 100 trials, leaking the test set',
            'XGBClassifier cannot take learning_rate as a float',
            'average_precision_score does not work inside Optuna',
          ],
          correctIndex: 1,
          fixCode: `def objective(trial):
    lr = trial.suggest_float("lr", 0.01, 0.2, log=True)
    model = XGBClassifier(learning_rate=lr)
    return cross_val_score(model, X_train, y_train, cv=5, scoring="average_precision").mean()`,
          explanation:
            'Tuning directly on `X_test, y_test` turns your test set into a training/selection set; always tune on inner CV folds and evaluate `X_test` once at the end.',
        },
        tradeoff: {
          antiPattern: 'Running brute-force `GridSearchCV` over 6 dimensions for hours with zero pruning.',
          bestPractice: 'Use Optuna TPE with log-uniform priors, trial pruning, and a strict time/trial budget.',
          interviewAnswer:
            'Grid search scales exponentially with dimension (`O(k^d)`), while Bayesian TPE models `P(params | good_score)` and prunes underperforming folds mid-flight.',
          productionTip:
            'Persist Optuna studies to SQLite/Postgres (`storage=...`) so long tuning runs survive worker preemption and stay auditable.',
        },
      },
    },
    9: {
      chapterIntro:
        'Default tree split-count importance is biased toward noisy high-cardinality IDs. Permutation importance measures true validation drop, while Shapley (SHAP) values break every single prediction into exact additive feature reason codes.',
      practice: {
        title: 'SHAP Additive Reason Code Ranker',
        prompt:
          'Given `feature_names`, `shap_values` (matching lengths), `base_value` (float), and `top_k` (int), compute `prediction = round(base_value + sum(shap_values), 4)`. Sort features by `abs(shap)` descending (tie-break alphabetically by feature name ascending), take the first `top_k`, and format each as `{ "feature": name, "shap": round(val, 4), "direction": "up" if val >= 0 else "down" }`. Return `{ "prediction": prediction, "top_reasons": [...] }`.',
        example:
          'rank_shap_reasons(["age", "tickets", "plan"], [-0.2, 0.85, 0.1], -1.0, 2) -> {"prediction": -0.25, "top_reasons": [{"feature": "tickets", "shap": 0.85, "direction": "up"}, {"feature": "age", "shap": -0.2, "direction": "down"}]}',
        fn: { py: 'rank_shap_reasons', js: 'rankShapReasons' },
        starter: {
          py: 'def rank_shap_reasons(feature_names, shap_values, base_value, top_k):\n    # return dict with keys: prediction, top_reasons\n    pass\n',
          js: 'function rankShapReasons(featureNames, shapValues, baseValue, topK) {\n  // return object with keys: prediction, top_reasons\n  \n}\n',
        },
        solution: {
          py: `def rank_shap_reasons(feature_names, shap_values, base_value, top_k):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    prediction = r4(base_value + sum(shap_values))
    pairs = list(zip(feature_names, shap_values))
    pairs.sort(key=lambda p: (-abs(p[1]), p[0]))
    top_reasons = [
        {
            "feature": name,
            "shap": r4(val),
            "direction": "up" if val >= 0 else "down",
        }
        for name, val in pairs[:top_k]
    ]
    return {"prediction": prediction, "top_reasons": top_reasons}
`,
          js: `function rankShapReasons(featureNames, shapValues, baseValue, topK) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const total = shapValues.reduce((a, b) => a + b, 0);
  const prediction = r4(baseValue + total);
  const pairs = featureNames.map((name, i) => ({ name, val: shapValues[i] }));
  pairs.sort((a, b) => {
    const diff = Math.abs(b.val) - Math.abs(a.val);
    if (diff !== 0) return diff;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
  const top_reasons = pairs.slice(0, topK).map((p) => ({
    feature: p.name,
    shap: r4(p.val),
    direction: p.val >= 0 ? 'up' : 'down',
  }));
  return { prediction, top_reasons };
}
`,
        },
        tests: [
          {
            input: [['age', 'tickets', 'plan'], [-0.2, 0.85, 0.1], -1.0, 2],
            expected: {
              prediction: -0.25,
              top_reasons: [
                { feature: 'tickets', shap: 0.85, direction: 'up' },
                { feature: 'age', shap: -0.2, direction: 'down' },
              ],
            },
          },
          {
            input: [['spend', 'days_idle'], [0.4, -0.4], 0.0, 2],
            expected: {
              prediction: 0,
              top_reasons: [
                { feature: 'days_idle', shap: -0.4, direction: 'down' },
                { feature: 'spend', shap: 0.4, direction: 'up' },
              ],
            },
          },
          {
            input: [['b', 'a', 'c'], [0.05, 0.3, -0.1], 0.5, 1],
            expected: {
              prediction: 0.75,
              top_reasons: [{ feature: 'a', shap: 0.3, direction: 'up' }],
            },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-9-q1',
          question: 'Why is Scikit-Learn `permutation_importance` safer to run on `X_val` than on `X_train`?',
          options: [
            'Permutation importance crashes on training data',
            'Shuffling on `X_train` can credit features the model merely memorized without helping generalization',
            '`X_val` has fewer rows so SHAP becomes exact',
            'Tree models do not support permutation importance on numeric columns',
          ],
          correctIndex: 1,
          explanation:
            'Running permutation importance on held-out data tells you which features genuinely drive out-of-sample generalization.',
        },
        {
          id: 'ml-9-q2',
          question: 'What guarantees that SHAP values for a single row sum cleanly to `model_output - expected_base_value`?',
          options: [
            'The local accuracy (additivity) axiom of Shapley values',
            'StandardScaler normalization',
            'L1 regularization',
            'Platt probability calibration',
          ],
          correctIndex: 0,
          explanation:
            'Shapley values uniquely satisfy additivity, efficiency, symmetry, and dummy axioms, making per-prediction reason codes auditable.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 9,
        chapterIntro:
          'Replace misleading tree split counts with validation permutation importance and additive SHAP explanations for global and local trust.',
        flowTitle: 'Explainability & Reason-Code Generation Flow',
        flowStages: [
          { label: 'Val Permutation', detail: 'Shuffle each column in `X_val` and measure PR-AUC drop.', example: 'drop(tickets) = -0.14' },
          { label: 'TreeExplainer', detail: 'Compute exact polynomial-time Shapley values per row.', example: 'shap.TreeExplainer(xgb)' },
          { label: 'Verify Additivity', detail: 'Confirm `base_value + sum(shap) == raw_margin`.', example: 'error < 1e-5' },
          { label: 'Emit Top Reasons', detail: 'Return top-K signed contributors alongside API score.', example: '["+tickets", "-tenure"]' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this feature importance report misled the team:',
          badCode: `# Dataset has random_uuid_hash (10,000 unique numbers) and true signal tenure_months
importances = rf_model.feature_importances_
# Reports random_uuid_hash as #1 most important feature!`,
          options: [
            'RandomForest does not compute feature_importances_',
            'Impurity-based feature_importances_ strongly favors high-cardinality numeric columns even if they are pure noise',
            'tenure_months should have been one-hot encoded',
            'feature_importances_ only works for linear regression',
          ],
          correctIndex: 1,
          fixCode: `perm = permutation_importance(rf_model, X_val, y_val, n_repeats=10, scoring="average_precision")
# random_uuid_hash shows ~0.0 importance on held-out X_val`,
          explanation:
            'High-cardinality columns create many split opportunities on training data, inflating impurity reduction; validation permutation importance exposes them as useless.',
        },
        tradeoff: {
          antiPattern: 'Trusting default `.feature_importances_` (split counts/MDI) to decide which features to keep or present to regulators.',
          bestPractice: 'Use validation `permutation_importance` for feature pruning and `TreeExplainer` SHAP for global + per-prediction explanations.',
          interviewAnswer:
            'Correlated features split importance between them in permutation tests; SHAP distributes credit fairly across correlated groups while preserving exact additivity.',
          productionTip:
            'For low-latency APIs, compute SHAP only for flagged high-risk predictions (e.g. `prob >= threshold`) rather than on 100% of traffic.',
        },
      },
    },
    10: {
      chapterIntro:
        'A model with great ranking AUC can still output terrible probabilities—predicting 0.85 when the true event rate is 0.55. Calibration aligns `predict_proba` with real-world odds using Platt scaling or Isotonic regression.',
      practice: {
        title: 'Brier Score & Expected Calibration Error (ECE)',
        prompt:
          'Given `y_true` (`0`/`1`), `y_prob` (`[0.0, 1.0]`), and `num_bins` (e.g. `5`), compute `brier_score = mean((y_prob - y_true)^2)` and Expected Calibration Error `ece = sum((|bin| / n) * |acc(bin) - conf(bin)|)`. Bin index for probability `p` is `min(int(p * num_bins), num_bins - 1)`. Return `{ "brier_score": float, "ece": float, "non_empty_bins": int }` rounded to 4 decimals.',
        example:
          'calibration_metrics([1, 0, 1, 0], [0.9, 0.1, 0.8, 0.2], 2) -> {"brier_score": 0.025, "ece": 0.15, "non_empty_bins": 2}',
        fn: { py: 'calibration_metrics', js: 'calibrationMetrics' },
        starter: {
          py: 'def calibration_metrics(y_true, y_prob, num_bins):\n    # return dict with keys: brier_score, ece, non_empty_bins\n    pass\n',
          js: 'function calibrationMetrics(yTrue, yProb, numBins) {\n  // return object with keys: brier_score, ece, non_empty_bins\n  \n}\n',
        },
        solution: {
          py: `def calibration_metrics(y_true, y_prob, num_bins):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    n = len(y_true)
    if n == 0:
        return {"brier_score": 0.0, "ece": 0.0, "non_empty_bins": 0}
    brier = sum((p - y) ** 2 for y, p in zip(y_true, y_prob)) / n
    bins = [[] for _ in range(num_bins)]
    for y, p in zip(y_true, y_prob):
        idx = min(int(p * num_bins), num_bins - 1)
        bins[idx].append((y, p))
    ece = 0.0
    non_empty = 0
    for b in bins:
        if not b:
            continue
        non_empty += 1
        acc = sum(y for y, _ in b) / len(b)
        conf = sum(p for _, p in b) / len(b)
        ece += (len(b) / n) * abs(acc - conf)
    return {
        "brier_score": r4(brier),
        "ece": r4(ece),
        "non_empty_bins": non_empty,
    }
`,
          js: `function calibrationMetrics(yTrue, yProb, numBins) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const n = yTrue.length;
  if (n === 0) return { brier_score: 0, ece: 0, non_empty_bins: 0 };
  const brier = yTrue.reduce((acc, y, i) => acc + (yProb[i] - y) ** 2, 0) / n;
  const bins = Array.from({ length: numBins }, () => []);
  for (let i = 0; i < n; i++) {
    const idx = Math.min(Math.floor(yProb[i] * numBins), numBins - 1);
    bins[idx].push([yTrue[i], yProb[i]]);
  }
  let ece = 0;
  let nonEmpty = 0;
  for (const b of bins) {
    if (b.length === 0) continue;
    nonEmpty++;
    const acc = b.reduce((s, pair) => s + pair[0], 0) / b.length;
    const conf = b.reduce((s, pair) => s + pair[1], 0) / b.length;
    ece += (b.length / n) * Math.abs(acc - conf);
  }
  return {
    brier_score: r4(brier),
    ece: r4(ece),
    non_empty_bins: nonEmpty,
  };
}
`,
        },
        tests: [
          {
            input: [[1, 0, 1, 0], [0.9, 0.1, 0.8, 0.2], 2],
            expected: { brier_score: 0.025, ece: 0.15, non_empty_bins: 2 },
          },
          {
            input: [[1, 1, 0, 0], [1.0, 1.0, 0.0, 0.0], 5],
            expected: { brier_score: 0, ece: 0, non_empty_bins: 2 },
          },
          {
            input: [[1, 0, 0, 1, 0], [0.7, 0.65, 0.25, 0.85, 0.15], 4],
            expected: { brier_score: 0.124, ece: 0.18, non_empty_bins: 4 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-10-q1',
          question: 'When should you prefer Platt (sigmoid) calibration over Isotonic regression?',
          options: [
            'When your calibration dataset is small (< ~1,000 samples) and isotonic would overfit',
            'When you have 1 million rows and want a non-parametric step curve',
            'When you want to change ROC-AUC ranking order',
            'Only for multi-class clustering models',
          ],
          correctIndex: 0,
          explanation:
            'Isotonic regression is non-parametric and needs ample calibration rows (>1,000) to avoid jagged overfitting; Platt sigmoid fits only 2 parameters.',
        },
        {
          id: 'ml-10-q2',
          question: 'Why does fitting `CalibratedClassifierCV(..., cv="prefit")` on the training set fail to fix overconfidence?',
          options: [
            'Prefit calibrators crash on training data',
            'The base model is already overconfident on its own training rows, so the calibrator sees biased scores',
            'Brier score becomes negative',
            'It turns probabilities into log-odds',
          ],
          correctIndex: 1,
          explanation:
            'Always calibrate on an unseen calibration split (or cross-fitted out-of-fold predictions) so the calibrator learns true held-out score-to-frequency mapping.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 10,
        chapterIntro:
          'When downstream pricing, credit risk, or expected-value math multiplies `p * dollar_value`, raw probabilities must be calibrated.',
        flowTitle: 'Probability Calibration & Reliability Verification',
        flowStages: [
          { label: 'Split Calib Fold', detail: 'Hold out dedicated calibration rows unseen by base trees.', example: 'X_calib, y_calib' },
          { label: 'Inspect Reliability', detail: 'Plot predicted bin confidence vs empirical positive rate.', example: 'Raw Brier = 0.142' },
          { label: 'Fit Calibrator', detail: 'Apply Platt (`sigmoid`) for small sets or `isotonic` for large.', example: 'CalibratedClassifierCV' },
          { label: 'Verify Brier & ECE', detail: 'Confirm Brier and ECE drop on untouched test split.', example: 'Calib Brier = 0.091' },
        ],
        mistakeHunt: {
          prompt: 'Find the mistake in this calibration pipeline:',
          badCode: `xgb.fit(X_train, y_train)
cal = CalibratedClassifierCV(xgb, method="isotonic", cv="prefit")
cal.fit(X_train, y_train)`,
          options: [
            'method="isotonic" does not work with XGBoost',
            'Fitting the prefit calibrator on X_train leaks training overconfidence into calibration',
            'CalibratedClassifierCV must be fit before xgb.fit',
            'cv="prefit" is invalid syntax',
          ],
          correctIndex: 1,
          fixCode: `xgb.fit(X_train, y_train)
cal = CalibratedClassifierCV(xgb, method="isotonic", cv="prefit")
cal.fit(X_calib, y_calib)`,
          explanation:
            'Trees fit `X_train` much more sharply than unseen data; calibrating on `X_train` leaves production probabilities uncalibrated.',
        },
        tradeoff: {
          antiPattern: 'Plugging raw Random Forest or boosted tree `predict_proba` straight into expected-value formulas without checking calibration.',
          bestPractice: 'Check Brier score and ECE; apply out-of-fold or held-out Platt/Isotonic calibration whenever exact odds matter.',
          interviewAnswer:
            'Monotonic calibration preserves ranking (ROC-AUC/PR-AUC stay nearly identical) while aligning predicted scores to empirical frequencies (lowering Brier & log-loss).',
          productionTip:
            'If you only rank top-K leads per day, calibration is optional; if you price insurance, bid ads, or quote risk probabilities, calibration is mandatory.',
        },
      },
    },
    11: {
      chapterIntro:
        'Aggregate AUC hides localized failures—a churn model can score 0.88 overall while failing miserably on mobile signups or a newly launched region. Automated slice gates catch silent disparities before release.',
      practice: {
        title: 'Subgroup Slice Recall & FPR Disparity Auditor',
        prompt:
          'Given `records` (each `{ "slice": str, "y_true": int, "y_pred": int }`), `min_recall` (float), and `max_fpr_gap` (float), group by `slice` (sorted alphabetically). For each slice compute `recall = tp / (tp + fn)` (or `0.0` if no positives) and `fpr = fp / (fp + tn)` (or `0.0` if no negatives). Collect `failing_recall_slices` where `recall < min_recall`, compute `fpr_gap = round(max(fprs) - min(fprs), 4)`, and return `{ "passed": bool, "fpr_gap": fpr_gap, "failing_recall_slices": [...] }` where `passed` is `len(failing_recall_slices) == 0 and fpr_gap <= max_fpr_gap`.',
        example:
          'audit_subgroup_slices([{"slice":"ios","y_true":1,"y_pred":1},{"slice":"ios","y_true":0,"y_pred":0},{"slice":"web","y_true":1,"y_pred":0},{"slice":"web","y_true":0,"y_pred":0}], 0.8, 0.1) -> {"passed": false, "fpr_gap": 0, "failing_recall_slices": ["web"]}',
        fn: { py: 'audit_subgroup_slices', js: 'auditSubgroupSlices' },
        starter: {
          py: 'def audit_subgroup_slices(records, min_recall, max_fpr_gap):\n    # return dict with keys: passed, fpr_gap, failing_recall_slices\n    pass\n',
          js: 'function auditSubgroupSlices(records, minRecall, maxFprGap) {\n  // return object with keys: passed, fpr_gap, failing_recall_slices\n  \n}\n',
        },
        solution: {
          py: `def audit_subgroup_slices(records, min_recall, max_fpr_gap):
    groups = {}
    for r in records:
        s = r["slice"]
        if s not in groups:
            groups[s] = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
        yt, yp = r["y_true"], r["y_pred"]
        if yt == 1 and yp == 1:
            groups[s]["tp"] += 1
        elif yt == 0 and yp == 1:
            groups[s]["fp"] += 1
        elif yt == 1 and yp == 0:
            groups[s]["fn"] += 1
        else:
            groups[s]["tn"] += 1
    failing = []
    fprs = []
    for s in sorted(groups.keys()):
        g = groups[s]
        rec = g["tp"] / (g["tp"] + g["fn"]) if (g["tp"] + g["fn"]) > 0 else 0.0
        fpr = g["fp"] / (g["fp"] + g["tn"]) if (g["fp"] + g["tn"]) > 0 else 0.0
        if rec < min_recall:
            failing.append(s)
        fprs.append(fpr)
    gap = round(max(fprs) - min(fprs), 4) if fprs else 0.0
    if gap == 0:
        gap = 0.0
    return {
        "passed": len(failing) == 0 and gap <= max_fpr_gap,
        "fpr_gap": gap,
        "failing_recall_slices": failing,
    }
`,
          js: `function auditSubgroupSlices(records, minRecall, maxFprGap) {
  const groups = {};
  for (const r of records) {
    const s = r.slice;
    if (!groups[s]) groups[s] = { tp: 0, fp: 0, fn: 0, tn: 0 };
    if (r.y_true === 1 && r.y_pred === 1) groups[s].tp++;
    else if (r.y_true === 0 && r.y_pred === 1) groups[s].fp++;
    else if (r.y_true === 1 && r.y_pred === 0) groups[s].fn++;
    else groups[s].tn++;
  }
  const failing_recall_slices = [];
  const fprs = [];
  for (const s of Object.keys(groups).sort()) {
    const g = groups[s];
    const rec = g.tp + g.fn > 0 ? g.tp / (g.tp + g.fn) : 0;
    const fpr = g.fp + g.tn > 0 ? g.fp / (g.fp + g.tn) : 0;
    if (rec < minRecall) failing_recall_slices.push(s);
    fprs.push(fpr);
  }
  let fpr_gap = fprs.length > 0 ? Math.round((Math.max(...fprs) - Math.min(...fprs)) * 10000) / 10000 : 0;
  if (fpr_gap === 0) fpr_gap = 0;
  return {
    passed: failing_recall_slices.length === 0 && fpr_gap <= maxFprGap,
    fpr_gap,
    failing_recall_slices,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { slice: 'ios', y_true: 1, y_pred: 1 },
                { slice: 'ios', y_true: 0, y_pred: 0 },
                { slice: 'web', y_true: 1, y_pred: 0 },
                { slice: 'web', y_true: 0, y_pred: 0 },
              ],
              0.8,
              0.1,
            ],
            expected: { passed: false, fpr_gap: 0, failing_recall_slices: ['web'] },
          },
          {
            input: [
              [
                { slice: 'eu', y_true: 1, y_pred: 1 },
                { slice: 'eu', y_true: 0, y_pred: 1 },
                { slice: 'us', y_true: 1, y_pred: 1 },
                { slice: 'us', y_true: 0, y_pred: 0 },
              ],
              0.8,
              0.2,
            ],
            expected: { passed: false, fpr_gap: 1, failing_recall_slices: [] },
          },
          {
            input: [
              [
                { slice: 'a', y_true: 1, y_pred: 1 },
                { slice: 'a', y_true: 0, y_pred: 0 },
                { slice: 'b', y_true: 1, y_pred: 1 },
                { slice: 'b', y_true: 0, y_pred: 0 },
              ],
              0.9,
              0.05,
            ],
            expected: { passed: true, fpr_gap: 0, failing_recall_slices: [] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-11-q1',
          question: 'Your model hits 0.91 global AUC, but slice testing shows 0.41 recall on Enterprise accounts (only 3% of rows). Why did global AUC miss this?',
          options: [
            'AUC ignores positive labels below 5%',
            'High-volume consumer segments dominate the global metric and mask errors on smaller high-value slices',
            'Enterprise accounts require unsupervised clustering',
            'AUC cannot be computed on subsets',
          ],
          correctIndex: 1,
          explanation:
            'Global averages weight every row equally; critical minority segments can fail catastrophically without moving aggregate AUC by 0.01.',
        },
        {
          id: 'ml-11-q2',
          question: 'Why does simply dropping a protected attribute column (like `region` or `age`) NOT guarantee a fair model?',
          options: [
            'Tree models invent the dropped column randomly',
            'Correlated proxy features (zip code, device tier, plan) reconstruct the sensitive attribute',
            'Dropping columns breaks StandardScaler',
            'Protected attributes cannot be removed from pandas DataFrames',
          ],
          correctIndex: 1,
          explanation:
            'Removing sensitive columns ("fairness through unawareness") fails when proxy signals correlate strongly; you must audit outcome disparities across slices directly.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 11,
        chapterIntro:
          'Global test metrics hide broken behavior on critical segments. Run automated slice audits and error inspection before every model release.',
        flowTitle: 'Subgroup Slice Audit & Error Analysis Flow',
        flowStages: [
          { label: 'Define Critical Slices', detail: 'List high-stakes regions, platforms, and demographic cohorts.', example: 'tier, platform, geo' },
          { label: 'Compute Slice Metrics', detail: 'Evaluate recall, FPR, and calibration error per cohort.', example: 'recall_by_slice()' },
          { label: 'Inspect Worst Errors', detail: 'Read top confident FPs/FNs to spot missing features.', example: 'Top 20 high-prob FNs' },
          { label: 'Enforce CI Gate', detail: 'Block deployment if any slice breaches floor or gap limits.', example: 'assert fpr_gap <= 0.05' },
        ],
        mistakeHunt: {
          prompt: 'Spot the flaw in this slice-evaluation CI gate:',
          badCode: `global_recall = recall_score(y_test, preds)
assert global_recall >= 0.85, "Global recall too low"
# Model ships with 0.92 recall on Android (90% of users) and 0.22 recall on iOS (10%)`,
          options: [
            'recall_score should use y_train instead of y_test',
            'The gate checks only global recall and ignores worst-slice recall and disparity gaps',
            'global_recall cannot exceed 0.85',
            'Android and iOS cannot be evaluated with the same model',
          ],
          correctIndex: 1,
          fixCode: `for slice_name, idx in df_test.groupby("platform").groups.items():
    assert recall_score(y_test.loc[idx], preds[idx]) >= 0.75, f"Failed on {slice_name}"`,
          explanation:
            'Aggregate metrics allow 90% majority cohorts to hide severe failure on 10% minority cohorts; slice-level CI assertions close that blind spot.',
        },
        tradeoff: {
          antiPattern: 'Shipping models purely on single-number global AUC/F1.',
          bestPractice: 'Gate CI releases on per-slice recall floors, FPR disparity bounds, and calibration checks.',
          interviewAnswer:
            'After inspecting worst false negatives/positives per slice, adding a missing domain feature often lifts both accuracy and fairness without hurting majority slices.',
          productionTip:
            'Check sample size (`n >= 30`) per slice before alerting so tiny cohorts do not trigger noisy false CI failures.',
        },
      },
    },
    12: {
      chapterIntro:
        'A model is only valuable once safely packaged and served. Combine input schema validation, deterministic feature ordering, calibrated probability scoring, threshold decisions, and top reason extraction behind one clean scoring contract.',
      practice: {
        title: 'Capstone: Calibrated Churn Scoring & Driver Wrapper',
        prompt:
          'Implement `score_churn_payload(payload, weights, bias, threshold, feature_order)`: verify every feature in `feature_order` exists in `payload` and is a finite number (int or float, NOT bool/None/string). If invalid, return `{ "ok": false, "error": "missing_or_invalid_feature" }`. Otherwise compute `z = bias + sum(weights[f] * payload[f] for f in feature_order)` and sigmoid `prob = 1 / (1 + exp(-z))`. Let `top_driver` be the feature maximizing `abs(weights[f] * payload[f])` (tie-break alphabetically). Return `{ "ok": true, "probability": round(prob, 4), "alert": prob >= threshold, "top_driver": top_driver }`.',
        example:
          'score_churn_payload({"tickets": 4, "tenure": 2}, {"tickets": 0.6, "tenure": -0.2}, -1.0, 0.6, ["tickets", "tenure"]) -> {"ok": true, "probability": 0.7311, "alert": true, "top_driver": "tickets"}',
        fn: { py: 'score_churn_payload', js: 'scoreChurnPayload' },
        starter: {
          py: 'def score_churn_payload(payload, weights, bias, threshold, feature_order):\n    # validate payload, compute sigmoid probability, alert flag, and top_driver\n    pass\n',
          js: 'function scoreChurnPayload(payload, weights, bias, threshold, featureOrder) {\n  // validate payload, compute sigmoid probability, alert flag, and top_driver\n  \n}\n',
        },
        solution: {
          py: `import math

def score_churn_payload(payload, weights, bias, threshold, feature_order):
    for f in feature_order:
        if f not in payload:
            return {"ok": False, "error": "missing_or_invalid_feature"}
        val = payload[f]
        if isinstance(val, bool) or not isinstance(val, (int, float)) or math.isnan(val) or math.isinf(val):
            return {"ok": False, "error": "missing_or_invalid_feature"}
    z = bias
    top_driver = None
    top_mag = -1.0
    for f in feature_order:
        contrib = weights[f] * payload[f]
        z += contrib
        mag = abs(contrib)
        if mag > top_mag or (mag == top_mag and (top_driver is None or f < top_driver)):
            top_mag = mag
            top_driver = f
    if z >= 0:
        prob = 1.0 / (1.0 + math.exp(-z))
    else:
        ez = math.exp(z)
        prob = ez / (1.0 + ez)
    p_out = round(prob, 4)
    if p_out == 0:
        p_out = 0.0
    return {
        "ok": True,
        "probability": p_out,
        "alert": prob >= threshold,
        "top_driver": top_driver,
    }
`,
          js: `function scoreChurnPayload(payload, weights, bias, threshold, featureOrder) {
  for (const f of featureOrder) {
    if (!Object.prototype.hasOwnProperty.call(payload, f)) {
      return { ok: false, error: 'missing_or_invalid_feature' };
    }
    const val = payload[f];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      return { ok: false, error: 'missing_or_invalid_feature' };
    }
  }
  let z = bias;
  let top_driver = null;
  let topMag = -1;
  for (const f of featureOrder) {
    const contrib = weights[f] * payload[f];
    z += contrib;
    const mag = Math.abs(contrib);
    if (mag > topMag || (mag === topMag && (top_driver === null || f < top_driver))) {
      topMag = mag;
      top_driver = f;
    }
  }
  const prob = z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z));
  let pOut = Math.round(prob * 10000) / 10000;
  if (pOut === 0) pOut = 0;
  return {
    ok: true,
    probability: pOut,
    alert: prob >= threshold,
    top_driver,
  };
}
`,
        },
        tests: [
          {
            input: [{ tickets: 4, tenure: 2 }, { tickets: 0.6, tenure: -0.2 }, -1.0, 0.6, ['tickets', 'tenure']],
            expected: { ok: true, probability: 0.7311, alert: true, top_driver: 'tickets' },
          },
          {
            input: [{ tickets: 1 }, { tickets: 0.6, tenure: -0.2 }, -1.0, 0.6, ['tickets', 'tenure']],
            expected: { ok: false, error: 'missing_or_invalid_feature' },
          },
          {
            input: [{ tickets: 0, tenure: 5 }, { tickets: 0.6, tenure: -0.2 }, 0.0, 0.5, ['tickets', 'tenure']],
            expected: { ok: true, probability: 0.2689, alert: false, top_driver: 'tenure' },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'ml-12-q1',
          question: 'Why must your inference service reorder incoming JSON dictionary keys using `artifact["feature_order"]` before scoring?',
          options: [
            'JSON objects do not guarantee column order matching the matrix layout expected by trained models',
            'FastAPI strips keys alphabetically during parsing',
            'XGBoost converts unordered dicts to zeros',
            'Reordering keys reduces memory by 50%',
          ],
          correctIndex: 0,
          explanation:
            'Positional NumPy arrays or matrices map column index `i` to feature `i`; passing columns in the wrong order silently scrambles predictions.',
        },
        {
          id: 'ml-12-q2',
          question: 'What should a CI smoke test verify before shipping a newly exported churn bundle?',
          options: [
            'Only that the file size is nonzero',
            'Golden input vectors produce exact expected probability, alert decision, and latency within SLA',
            'That `X_train` fits inside the Docker image',
            'That `random_state` equals 0',
          ],
          correctIndex: 1,
          explanation:
            'Golden-vector parity tests catch version drift, broken preprocessing steps, and schema regressions before container release.',
        },
      ],
      lab: {
        slug: 'machine-learning',
        lessonNumber: 12,
        chapterIntro:
          'Wrap your validated `Pipeline`, calibrated probabilities, cost-optimal threshold, and driver explanations into a deterministic production contract.',
        flowTitle: 'End-to-End Churn Scoring Service Contract',
        flowStages: [
          { label: 'Pydantic Validation', detail: 'Verify required keys, finite numbers, and domain bounds.', example: '422 on missing field' },
          { label: 'Canonical Ordering', detail: 'Align dict payload to `artifact.feature_order`.', example: 'df[feature_order]' },
          { label: 'Calibrated Score', detail: 'Run bundled Pipeline + calibrator and apply cutoff.', example: 'p=0.7311 -> alert=True' },
          { label: 'Reason & Telemetry', detail: 'Emit top driver and log model_version + latency.', example: 'version="churn-v3"' },
        ],
        mistakeHunt: {
          prompt: 'Spot the silent production bug in this FastAPI inference endpoint:',
          badCode: `@app.post("/score")
def score(features: dict):
    row = np.array([list(features.values())])
    prob = float(model.predict_proba(row)[0, 1])
    return {"prob": prob}`,
          options: [
            'model.predict_proba cannot return floats',
            'list(features.values()) depends on client JSON key order and skips type/missing validation',
            '@app.post cannot take a dict parameter',
            'np.array requires 3D inputs for tabular models',
          ],
          correctIndex: 1,
          fixCode: `@app.post("/score")
def score(payload: ChurnRequest):
    row = pd.DataFrame([payload.model_dump()])[artifact["feature_order"]]
    prob = float(artifact["pipeline"].predict_proba(row)[0, 1])
    return {"prob": round(prob, 4), "alert": prob >= artifact["threshold"]}`,
          explanation:
            'Passing `list(features.values())` breaks whenever a client sends keys in a different order or omits a field; always validate with Pydantic and slice by `feature_order`.',
        },
        tradeoff: {
          antiPattern: 'Loading raw model weights separately from ad-hoc Python preprocessing and trusting unvalidated dict key order.',
          bestPractice: 'Bundle preprocessing, calibrator, `feature_order`, `threshold`, and `version` into one versioned artifact guarded by Pydantic + golden tests.',
          interviewAnswer:
            'Packaging the full pipeline with pinned library versions and golden input/output contract tests eliminates train-serve skew and silent serialization regressions.',
          productionTip:
            'Always return `model_version` in every API response so delayed outcome joins know which artifact produced each prediction.',
        },
      },
    },
  },
  mlops: {
    1: {
      chapterIntro:
        'Not every ML model needs a 20ms Kubernetes microservice. Choosing between nightly batch scoring, nearline streaming, and real-time online inference starts with latency SLAs, QPS, and how fast features change.',
      practice: {
        title: 'ML Serving Topology & Cache Planner',
        prompt:
          'Implement `select_serving_mode(sla_ms, qps, max_feature_staleness_min)`: choose `mode = "realtime_online"` if `sla_ms <= 200`, else `"nearline_streaming"` if `max_feature_staleness_min <= 60`, else `"batch_warehouse"`. Compute `daily_requests = qps * 86400` and `needs_feature_cache = (sla_ms <= 200 and qps >= 50)`. Return `{ "mode": str, "daily_requests": int, "needs_feature_cache": bool }`.',
        example:
          'select_serving_mode(40, 120, 5) -> {"mode": "realtime_online", "daily_requests": 10368000, "needs_feature_cache": true}',
        fn: { py: 'select_serving_mode', js: 'selectServingMode' },
        starter: {
          py: 'def select_serving_mode(sla_ms, qps, max_feature_staleness_min):\n    # return dict with keys: mode, daily_requests, needs_feature_cache\n    pass\n',
          js: 'function selectServingMode(slaMs, qps, maxFeatureStalenessMin) {\n  // return object with keys: mode, daily_requests, needs_feature_cache\n  \n}\n',
        },
        solution: {
          py: `def select_serving_mode(sla_ms, qps, max_feature_staleness_min):
    if sla_ms <= 200:
        mode = "realtime_online"
    elif max_feature_staleness_min <= 60:
        mode = "nearline_streaming"
    else:
        mode = "batch_warehouse"
    return {
        "mode": mode,
        "daily_requests": qps * 86400,
        "needs_feature_cache": sla_ms <= 200 and qps >= 50,
    }
`,
          js: `function selectServingMode(slaMs, qps, maxFeatureStalenessMin) {
  let mode = 'batch_warehouse';
  if (slaMs <= 200) {
    mode = 'realtime_online';
  } else if (maxFeatureStalenessMin <= 60) {
    mode = 'nearline_streaming';
  }
  return {
    mode,
    daily_requests: qps * 86400,
    needs_feature_cache: slaMs <= 200 && qps >= 50,
  };
}
`,
        },
        tests: [
          {
            input: [40, 120, 5],
            expected: { mode: 'realtime_online', daily_requests: 10368000, needs_feature_cache: true },
          },
          {
            input: [500, 10, 15],
            expected: { mode: 'nearline_streaming', daily_requests: 864000, needs_feature_cache: false },
          },
          {
            input: [3600000, 2, 1440],
            expected: { mode: 'batch_warehouse', daily_requests: 172800, needs_feature_cache: false },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-1-q1',
          question: 'When is nightly batch scoring strictly superior to an online REST inference service?',
          options: [
            'When predictions guide a daily CRM email campaign and entity count is finite',
            'When blocking fraudulent credit card swipes in under 30ms',
            'When request payload features only exist at checkout click time',
            'When you want higher P99 tail latency',
          ],
          correctIndex: 0,
          explanation:
            'If decisions happen on a daily cadence over known customers, batch scoring avoids 24/7 GPU/CPU serving ops, cold starts, and online feature store complexity.',
        },
        {
          id: 'mlops-1-q2',
          question: 'What is a hybrid ("two-tower" or precompute + live context) inference architecture?',
          options: [
            'Training two identical XGBoost models in different clouds',
            'Precomputing heavy user/item embeddings offline nightly and scoring lightweight request-context interactions online',
            'Running batch SQL inside Kubernetes health checks',
            'Disabling Redis in favor of CSV lookups at request time',
          ],
          correctIndex: 1,
          explanation:
            'Hybrid serving keeps online latency under 20ms while still reacting to live session context like cart items or query text.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 1,
        chapterIntro:
          'Pick the simplest serving topology that satisfies latency SLAs and feature freshness—batch tables beat microservices whenever decisions are not interactive.',
        flowTitle: 'Serving Architecture Selection Flow',
        flowStages: [
          { label: 'Measure Latency SLA', detail: 'Determine max acceptable P99 response budget.', example: '35ms fraud vs 24h churn' },
          { label: 'Audit Feature Freshness', detail: 'Identify which signals change per-second vs per-day.', example: '5m velocity vs 90d tenure' },
          { label: 'Choose Topology', detail: 'Select batch warehouse, nearline queue, or online Redis+API.', example: 'Hybrid precompute + live' },
          { label: 'Define Fallback', detail: 'Add deterministic heuristic fallback if online API times out.', example: 'rule_engine_v2' },
        ],
        mistakeHunt: {
          prompt: 'Spot the architectural mismatch in this ML system proposal:',
          badCode: `system:
  use_case: "Weekly B2B renewal email list (50,000 accounts)"
  architecture: "Autoscaling GPU FastAPI cluster + Kafka + Redis online store"
  feature_query: "SELECT * FROM warehouse.account_90d_usage"`,
          options: [
            'Kafka cannot run alongside FastAPI',
            'Building a real-time Redis + microservice stack for a weekly 50k batch email list adds massive ops cost for zero latency gain',
            '50,000 accounts exceed Redis capacity',
            'SQL queries cannot compute 90-day usage',
          ],
          correctIndex: 1,
          fixCode: `system:
  use_case: "Weekly B2B renewal email list (50,000 accounts)"
  architecture: "Scheduled weekly batch scoring job -> warehouse_predictions -> CRM sync"`,
          explanation:
            'A weekly batch job scores 50,000 rows in seconds without maintaining 24/7 online serving SLAs, feature syncs, or paging alerts.',
        },
        tradeoff: {
          antiPattern: 'Defaulting every ML project to a real-time FastAPI + Redis microservice regardless of business cadence.',
          bestPractice: 'Start with batch scoring unless live user interaction or sub-second session context truly demands online inference.',
          interviewAnswer:
            'Batch scoring offers trivial rollback (swap a table partition), cheap throughput, and zero P99 tail-latency risk, whereas online serving buys real-time context reactivity at higher ops cost.',
          productionTip:
            'Every real-time ML endpoint needs a degraded fallback (cached prior score or lightweight rule) so downstream checkout never fails if the model pod restarts.',
        },
      },
    },
    2: {
      chapterIntro:
        'Unlogged notebook runs create "ghost models" nobody can reproduce three months later. MLflow tracking binds code commit SHAs, dataset snapshots, metrics, and input/output signatures to every candidate artifact.',
      practice: {
        title: 'MLflow Champion Run Selector',
        prompt:
          'Given MLflow `runs` (each `{ "run_id": str, "status": str, "git_sha": str, "data_snapshot": str, "metrics": { ... } }`), `metric_key` (str), and `max_brier` (float), filter for reproducible runs: `status == "FINISHED"`, non-empty `git_sha` and `data_snapshot`, `metric_key` present in `metrics`, and `metrics.get("brier", 999) <= max_brier`. Select the valid run maximizing `metrics[metric_key]` (tie-break by smaller `run_id` alphabetically). Return `{ "champion_run_id": str | None, "score": float | None, "rejected_count": int }` (`score` rounded to 4 decimals).',
        example:
          'select_champion_run([{"run_id":"r1","status":"FINISHED","git_sha":"abc","data_snapshot":"v1","metrics":{"pr_auc":0.82,"brier":0.09}},{"run_id":"r2","status":"FINISHED","git_sha":"","data_snapshot":"v1","metrics":{"pr_auc":0.95,"brier":0.05}}], "pr_auc", 0.1) -> {"champion_run_id":"r1","score":0.82,"rejected_count":1}',
        fn: { py: 'select_champion_run', js: 'selectChampionRun' },
        starter: {
          py: 'def select_champion_run(runs, metric_key, max_brier):\n    # return dict with keys: champion_run_id, score, rejected_count\n    pass\n',
          js: 'function selectChampionRun(runs, metricKey, maxBrier) {\n  // return object with keys: champion_run_id, score, rejected_count\n  \n}\n',
        },
        solution: {
          py: `def select_champion_run(runs, metric_key, max_brier):
    rejected = 0
    best_id = None
    best_score = None
    for r in runs:
        metrics = r.get("metrics") or {}
        valid = (
            r.get("status") == "FINISHED"
            and bool((r.get("git_sha") or "").strip())
            and bool((r.get("data_snapshot") or "").strip())
            and metric_key in metrics
            and metrics.get("brier", 999.0) <= max_brier
        )
        if not valid:
            rejected += 1
            continue
        score = metrics[metric_key]
        if best_score is None or score > best_score or (score == best_score and r["run_id"] < best_id):
            best_score = score
            best_id = r["run_id"]
    if best_score is not None:
        s = round(best_score, 4)
        best_score = 0.0 if s == 0 else s
    return {
        "champion_run_id": best_id,
        "score": best_score,
        "rejected_count": rejected,
    }
`,
          js: `function selectChampionRun(runs, metricKey, maxBrier) {
  let rejected = 0;
  let bestId = null;
  let bestScore = null;
  for (const r of runs) {
    const metrics = r.metrics || {};
    const valid =
      r.status === 'FINISHED' &&
      Boolean((r.git_sha || '').trim()) &&
      Boolean((r.data_snapshot || '').trim()) &&
      Object.prototype.hasOwnProperty.call(metrics, metricKey) &&
      (metrics.brier !== undefined ? metrics.brier : 999) <= maxBrier;
    if (!valid) {
      rejected++;
      continue;
    }
    const score = metrics[metricKey];
    if (bestScore === null || score > bestScore || (score === bestScore && r.run_id < bestId)) {
      bestScore = score;
      bestId = r.run_id;
    }
  }
  if (bestScore !== null) {
    const s = Math.round(bestScore * 10000) / 10000;
    bestScore = s === 0 ? 0 : s;
  }
  return {
    champion_run_id: bestId,
    score: bestScore,
    rejected_count: rejected,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { run_id: 'r1', status: 'FINISHED', git_sha: 'abc', data_snapshot: 'v1', metrics: { pr_auc: 0.82, brier: 0.09 } },
                { run_id: 'r2', status: 'FINISHED', git_sha: '', data_snapshot: 'v1', metrics: { pr_auc: 0.95, brier: 0.05 } },
              ],
              'pr_auc',
              0.1,
            ],
            expected: { champion_run_id: 'r1', score: 0.82, rejected_count: 1 },
          },
          {
            input: [
              [
                { run_id: 'r2', status: 'FINISHED', git_sha: 'a1', data_snapshot: 'd1', metrics: { pr_auc: 0.85, brier: 0.08 } },
                { run_id: 'r1', status: 'FINISHED', git_sha: 'a2', data_snapshot: 'd1', metrics: { pr_auc: 0.85, brier: 0.07 } },
                { run_id: 'r3', status: 'FINISHED', git_sha: 'a3', data_snapshot: 'd1', metrics: { pr_auc: 0.91, brier: 0.19 } },
              ],
              'pr_auc',
              0.12,
            ],
            expected: { champion_run_id: 'r1', score: 0.85, rejected_count: 1 },
          },
          {
            input: [
              [{ run_id: 'r1', status: 'FAILED', git_sha: 'a1', data_snapshot: 'd1', metrics: { pr_auc: 0.88, brier: 0.06 } }],
              'pr_auc',
              0.1,
            ],
            expected: { champion_run_id: null, score: null, rejected_count: 1 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-2-q1',
          question: 'Why log `infer_signature(X_val, preds)` when registering a model in MLflow?',
          options: [
            'To compress model weights with gzip',
            'To enforce input/output column names and dtypes at serving time so malformed requests fail fast',
            'To automatically run Optuna tuning',
            'To hide hyperparameters from team members',
          ],
          correctIndex: 1,
          explanation:
            'ModelSignature acts as an executable schema contract documenting expected column names, shapes, and types for downstream serving layers.',
        },
        {
          id: 'mlops-2-q2',
          question: 'Why prefer MLflow Model Registry aliases (e.g. `@champion`, `@challenger`) over copying `.pkl` files to S3 folders named `prod_final_v2`?',
          options: [
            'Aliases link immutably to a specific training run, git commit, dataset hash, and artifact digest for instant rollback',
            'S3 does not support `.pkl` files',
            'Aliases automatically convert Scikit-Learn to ONNX',
            'MLflow deletes models without aliases after 24 hours',
          ],
          correctIndex: 0,
          explanation:
            'Registry aliases give atomic promotion/rollback pointers while preserving full lineage back to exact code and training data.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 2,
        chapterIntro:
          'Reproducible ML requires logging code SHA, dataset snapshot ID, hyperparameters, metrics, and signatures together in one atomic experiment record.',
        flowTitle: 'Reproducible Experiment & Registry Lineage',
        flowStages: [
          { label: 'Pin Code & Data', detail: 'Capture git commit SHA and immutable dataset version.', example: 'sha=9f31c, snapshot=2026-11-30' },
          { label: 'Log Run Metrics', detail: 'Record CV metrics, calibration Brier, and params.', example: 'mlflow.log_metrics(...)' },
          { label: 'Attach Signature', detail: 'Infer input/output schema and log environment lockfile.', example: 'infer_signature(X_val, y_prob)' },
          { label: 'Promote Alias', detail: 'Move `@champion` alias atomically after validation gates.', example: 'models:/churn@champion' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this MLflow logging block leaves the model un-reproducible:',
          badCode: `with mlflow.start_run():
    model.fit(df[features], df["churn"])
    mlflow.log_metric("auc", roc_auc_score(y_val, probs))
    joblib.dump(model, "/tmp/best_model.joblib")`,
          options: [
            'mlflow.start_run() must be outside a with block',
            'Code SHA, dataset snapshot, hyperparameters, and model artifact+signature are not logged into MLflow',
            'roc_auc_score cannot be logged with mlflow.log_metric',
            'joblib.dump is incompatible with Python 3',
          ],
          correctIndex: 1,
          fixCode: `with mlflow.start_run():
    mlflow.log_params({"git_sha": sha, "data_snapshot": snap_id, "max_depth": 5})
    mlflow.log_metric("val_pr_auc", val_pr_auc)
    mlflow.sklearn.log_model(model, "model", signature=infer_signature(X_val, probs))`,
          explanation:
            'Dumping a local `/tmp` file without logging params, dataset version, or artifact signature breaks lineage and makes rollback impossible.',
        },
        tradeoff: {
          antiPattern: 'Overwriting `model_latest.pkl` in object storage from manual laptop scripts.',
          bestPractice: 'Require every candidate model to come from a tracked CI/CT run registered with lineage + alias promotion.',
          interviewAnswer:
            'Reproducibility requires pinning three things simultaneously: code (`git_sha`), data (`snapshot_id` or table version), and environment (`requirements.lock` + random seed).',
          productionTip:
            'Never use Python `pickle`/`joblib` across untrusted environments or mismatched library minor versions; log pinned `pip` requirements via MLflow or export ONNX.',
        },
      },
    },
    3: {
      chapterIntro:
        'Temporal feature leakage happens when a training table joins today’s user totals onto a 6-month-old churn label. Point-in-time (`ASOF`) joins reconstruct every feature strictly as it existed at or before each `label_ts`.',
      practice: {
        title: 'Point-in-Time ASOF Feature Lookup',
        prompt:
          'Given `labels` (`[{ "user_id": str, "label_ts": int }]`) and `features` (`[{ "user_id": str, "feature_ts": int, "value": float }]`), perform a point-in-time join: for each label (preserving `labels` order), find the feature row for the same `user_id` with the LARGEST `feature_ts <= label_ts`. If no prior feature exists (`feature_ts <= label_ts`), set `feature_ts: None` and `value: None`. Return list of `{ "user_id": ..., "label_ts": ..., "feature_ts": ..., "value": ... }`.',
        example:
          'point_in_time_join([{"user_id":"u1","label_ts":50}], [{"user_id":"u1","feature_ts":30,"value":4},{"user_id":"u1","feature_ts":60,"value":99}]) -> [{"user_id":"u1","label_ts":50,"feature_ts":30,"value":4}]',
        fn: { py: 'point_in_time_join', js: 'pointInTimeJoin' },
        starter: {
          py: 'def point_in_time_join(labels, features):\n    # return list of {user_id, label_ts, feature_ts, value}\n    pass\n',
          js: 'function pointInTimeJoin(labels, features) {\n  // return array of {user_id, label_ts, feature_ts, value}\n  \n}\n',
        },
        solution: {
          py: `def point_in_time_join(labels, features):
    by_user = {}
    for f in features:
        by_user.setdefault(f["user_id"], []).append(f)
    for uid in by_user:
        by_user[uid].sort(key=lambda x: x["feature_ts"])
    out = []
    for lbl in labels:
        uid = lbl["user_id"]
        lts = lbl["label_ts"]
        best = None
        for f in by_user.get(uid, []):
            if f["feature_ts"] <= lts:
                best = f
            else:
                break
        out.append({
            "user_id": uid,
            "label_ts": lts,
            "feature_ts": best["feature_ts"] if best else None,
            "value": best["value"] if best else None,
        })
    return out
`,
          js: `function pointInTimeJoin(labels, features) {
  const byUser = {};
  for (const f of features) {
    if (!byUser[f.user_id]) byUser[f.user_id] = [];
    byUser[f.user_id].push(f);
  }
  for (const uid of Object.keys(byUser)) {
    byUser[uid].sort((a, b) => a.feature_ts - b.feature_ts);
  }
  return labels.map((lbl) => {
    const list = byUser[lbl.user_id] || [];
    let best = null;
    for (const f of list) {
      if (f.feature_ts <= lbl.label_ts) best = f;
      else break;
    }
    return {
      user_id: lbl.user_id,
      label_ts: lbl.label_ts,
      feature_ts: best ? best.feature_ts : null,
      value: best ? best.value : null,
    };
  });
}
`,
        },
        tests: [
          {
            input: [
              [{ user_id: 'u1', label_ts: 50 }],
              [
                { user_id: 'u1', feature_ts: 30, value: 4 },
                { user_id: 'u1', feature_ts: 60, value: 99 },
              ],
            ],
            expected: [{ user_id: 'u1', label_ts: 50, feature_ts: 30, value: 4 }],
          },
          {
            input: [
              [
                { user_id: 'u1', label_ts: 10 },
                { user_id: 'u1', label_ts: 20 },
              ],
              [{ user_id: 'u1', feature_ts: 20, value: 7.5 }],
            ],
            expected: [
              { user_id: 'u1', label_ts: 10, feature_ts: null, value: null },
              { user_id: 'u1', label_ts: 20, feature_ts: 20, value: 7.5 },
            ],
          },
          {
            input: [
              [{ user_id: 'u2', label_ts: 100 }],
              [{ user_id: 'u1', feature_ts: 50, value: 1 }],
            ],
            expected: [{ user_id: 'u2', label_ts: 100, feature_ts: null, value: null }],
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-3-q1',
          question: 'You join a `users` SCD Type 1 dimension table (`current_plan`) onto historical 2025 churn labels. What bug occurs?',
          options: [
            'Future plan upgrades or cancellations made in 2026 leak into 2025 training rows',
            'SQL refuses to join dimension tables onto labels',
            'Model latency increases during inference',
            'It turns binary labels into continuous targets',
          ],
          correctIndex: 0,
          explanation:
            'Overwritten Type 1 tables reflect current state, not historical state at `label_ts`; you need snapshot/SCD-2 history with `ASOF JOIN`.',
        },
        {
          id: 'mlops-3-q2',
          question: 'Which unit test directly catches point-in-time leakage in a training feature dataset?',
          options: [
            'Checking `df.shape[0] > 0`',
            'Asserting `(df["feature_ts"] <= df["label_ts"]).all()` across every row',
            'Running `StandardScaler` on timestamps',
            'Sorting rows alphabetically by `user_id`',
          ],
          correctIndex: 1,
          explanation:
            'Every feature snapshot timestamp must be less than or equal to the prediction/label timestamp—never from the future.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 3,
        chapterIntro:
          'Time-travel ASOF joins reconstruct exact historical feature snapshots at `label_ts` so future events never contaminate offline training.',
        flowTitle: 'Point-in-Time Feature Reconstruction Flow',
        flowStages: [
          { label: 'Entity + Label TS', detail: 'Anchor each training example to exact decision timestamp.', example: '(user_id, label_ts)' },
          { label: 'Filter Future', detail: 'Restrict feature snapshots to `feature_ts <= label_ts`.', example: 'AND l.label_ts >= f.feature_ts' },
          { label: 'Pick Latest Prior', detail: 'Select most recent snapshot within TTL lookback.', example: 'ASOF JOIN / QUALIFY=1' },
          { label: 'Assert Invariant', detail: 'Verify zero rows violate `feature_ts <= label_ts`.', example: 'assert (f_ts <= l_ts).all()' },
        ],
        mistakeHunt: {
          prompt: 'Spot the future-leakage SQL bug in this training dataset query:',
          badCode: `SELECT l.user_id, l.label_ts, l.churned, u.total_orders_lifetime
FROM churn_labels l
JOIN dim_users_current u
  ON l.user_id = u.user_id;`,
          options: [
            'JOIN requires a WHERE clause',
            'dim_users_current holds today’s mutable lifetime totals, leaking post-label orders into historical labels',
            'label_ts cannot be selected alongside user_id',
            'SQL does not support joining on user_id',
          ],
          correctIndex: 1,
          fixCode: `SELECT l.user_id, l.label_ts, l.churned, f.orders_30d
FROM churn_labels l
ASOF JOIN user_features_daily f
  ON l.user_id = f.user_id AND l.label_ts >= f.feature_ts;`,
          explanation:
            'Joining a mutable current-state table onto historical labels gives churned users lower post-churn lifetime counts, creating fake predictive power.',
        },
        tradeoff: {
          antiPattern: 'Computing training features by joining mutable warehouse dimension tables on `user_id` alone.',
          bestPractice: 'Append immutable timestamped feature snapshots and join with `ASOF JOIN` (`feature_ts <= label_ts`).',
          interviewAnswer:
            'A feature store or ASOF query guarantees time consistency: training sees the exact feature vector that would have existed in Redis at the historical decision instant.',
          productionTip:
            'Also enforce a lower bound (`label_ts - feature_ts <= max_lookback`) so a 2-year-stale feature row does not silently masquerade as fresh.',
        },
      },
    },
    4: {
      chapterIntro:
        'Upstream app teams rename fields and push null spikes without warning. Data contracts act as automated quality gates before training or inference, failing fast instead of poisoning models with silent zeros.',
      practice: {
        title: 'Training Batch Data Contract Validator',
        prompt:
          'Implement `validate_data_contract(rows, required_cols, max_null_rate, bounds)`: given `rows` (non-empty list of dicts), `required_cols` (list of strings), `max_null_rate` (float in `[0, 1]`), and `bounds` (dict mapping col -> `[min_val, max_val]`): check each col in `required_cols`: (1) if missing in ANY row, record `"missing_col:<col>"`; (2) else compute null rate (`count(val is None) / len(rows)`): if `> max_null_rate`, record `"null_rate:<col>"`; (3) if `col` is in `bounds`, check non-null values and if ANY value `< min_val` or `> max_val`, record `"out_of_bounds:<col>"`. Return `{ "valid": len(violations) == 0, "violations": sorted(violations) }`.',
        example:
          'validate_data_contract([{"age": 25, "spend": -5}], ["age", "spend"], 0.1, {"spend": [0, 10000]}) -> {"valid": false, "violations": ["out_of_bounds:spend"]}',
        fn: { py: 'validate_data_contract', js: 'validateDataContract' },
        starter: {
          py: 'def validate_data_contract(rows, required_cols, max_null_rate, bounds):\n    # return dict with keys: valid, violations\n    pass\n',
          js: 'function validateDataContract(rows, requiredCols, maxNullRate, bounds) {\n  // return object with keys: valid, violations\n  \n}\n',
        },
        solution: {
          py: `def validate_data_contract(rows, required_cols, max_null_rate, bounds):
    violations = []
    n = len(rows)
    for col in required_cols:
        if any(col not in r for r in rows):
            violations.append(f"missing_col:{col}")
            continue
        nulls = sum(1 for r in rows if r[col] is None)
        if n > 0 and (nulls / n) > max_null_rate:
            violations.append(f"null_rate:{col}")
        if col in bounds:
            lo, hi = bounds[col]
            if any(r[col] is not None and (r[col] < lo or r[col] > hi) for r in rows):
                violations.append(f"out_of_bounds:{col}")
    violations.sort()
    return {"valid": len(violations) == 0, "violations": violations}
`,
          js: `function validateDataContract(rows, requiredCols, maxNullRate, bounds) {
  const violations = [];
  const n = rows.length;
  for (const col of requiredCols) {
    if (rows.some((r) => !Object.prototype.hasOwnProperty.call(r, col))) {
      violations.push('missing_col:' + col);
      continue;
    }
    const nulls = rows.filter((r) => r[col] === null || r[col] === undefined).length;
    if (n > 0 && nulls / n > maxNullRate) {
      violations.push('null_rate:' + col);
    }
    if (Object.prototype.hasOwnProperty.call(bounds, col)) {
      const [lo, hi] = bounds[col];
      const bad = rows.some((r) => r[col] !== null && r[col] !== undefined && (r[col] < lo || r[col] > hi));
      if (bad) violations.push('out_of_bounds:' + col);
    }
  }
  violations.sort();
  return { valid: violations.length === 0, violations };
}
`,
        },
        tests: [
          {
            input: [[{ age: 25, spend: -5 }], ['age', 'spend'], 0.1, { spend: [0, 10000] }],
            expected: { valid: false, violations: ['out_of_bounds:spend'] },
          },
          {
            input: [
              [
                { age: 25, spend: 10 },
                { age: null, spend: 20 },
              ],
              ['age', 'spend'],
              0.2,
              { age: [18, 99], spend: [0, 100] },
            ],
            expected: { valid: false, violations: ['null_rate:age'] },
          },
          {
            input: [
              [
                { age: 30, spend: 50 },
                { age: 40, spend: 80 },
              ],
              ['age', 'spend'],
              0.1,
              { age: [18, 99], spend: [0, 100] },
            ],
            expected: { valid: true, violations: [] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-4-q1',
          question: 'Why should an automated retraining pipeline abort immediately when `avg_spend_30d` null rate jumps from 0.2% to 45%?',
          options: [
            'SimpleImputer will silently fill 45% of rows with constants, degrading the retrained model before replacing champion',
            'XGBoost throws a syntax error on floats',
            'Data contracts only apply to test sets',
            'Null values increase GPU clock speed',
          ],
          correctIndex: 0,
          explanation:
            'Silent imputation masks upstream ETL failures and trains a degraded model that may pass basic sanity checks yet fail in production.',
        },
        {
          id: 'mlops-4-q2',
          question: 'What belongs inside a production ML data contract?',
          options: [
            'Only table names',
            'Required columns, types, null-rate thresholds, allowed numeric/categorical bounds, and row-count minimums',
            'Hyperparameters for Optuna',
            'Kubernetes pod CPU limits',
          ],
          correctIndex: 1,
          explanation:
            'Data contracts validate schema, completeness, and semantic bounds before data reaches feature transforms or model training.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 4,
        chapterIntro:
          'Quality gates stop upstream schema drift and null spikes at the pipeline door before corrupted batches poison automated retraining.',
        flowTitle: 'Pre-Training Data Contract Gate',
        flowStages: [
          { label: 'Schema Check', detail: 'Verify required columns and exact dtypes exist.', example: 'Pydantic / Pandera' },
          { label: 'Completeness', detail: 'Enforce per-column null rate ceiling and min batch rows.', example: 'null_rate < 1%' },
          { label: 'Semantic Bounds', detail: 'Check non-negative spend, valid enum codes, and quantiles.', example: '0 <= spend <= 1e6' },
          { label: 'Quarantine & Alert', detail: 'Halt CT job and keep current champion intact on failure.', example: 'Slack + PagerDuty' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this nightly retraining script pushed a broken model to staging:',
          badCode: `df = pd.read_parquet("s3://features/daily_latest.parquet")
df = df.fillna(0)  # Upstream bug made spend_30d 100% NULL today!
model.fit(df[features], df["churn"])`,
          options: [
            'pd.read_parquet cannot read S3 paths',
            'Blind .fillna(0) masked a 100% NULL upstream outage and trained a model on all zeros',
            'features must be passed as a set',
            'model.fit requires y to be strings',
          ],
          correctIndex: 1,
          fixCode: `df = pd.read_parquet("s3://features/daily_latest.parquet")
assert df["spend_30d"].isna().mean() < 0.02, "spend_30d null spike!"
model.fit(df[features], df["churn"])`,
          explanation:
            'Blindly filling nulls hides upstream ETL breakages; asserting null-rate ceilings before imputation guarantees you fail fast.',
        },
        tradeoff: {
          antiPattern: 'Using blanket `.fillna(0)` without checking null rates or value ranges before training.',
          bestPractice: 'Run declarative data contracts (Pandera / Great Expectations / SQL assertions) as a blocking pre-training stage.',
          interviewAnswer:
            'Data contracts treat feature tables like typed APIs with SLAs, preventing silent garbage-in-garbage-out during unattended Continuous Training.',
          productionTip:
            'Also validate row volume (`len(df) >= 0.8 * rolling_7d_avg`)—a 0-byte or truncated partition can still pass column-type checks.',
        },
      },
    },
    5: {
      chapterIntro:
        'A Feature Store like Feast eliminates train-serve skew by defining features once: historical reads pull from the offline warehouse, while scheduled materialization syncs fresh aggregates into Redis with TTL expiration.',
      practice: {
        title: 'Feast-Style Online Store Materializer & TTL Pruner',
        prompt:
          'Given `events` (`[{ "entity_id": str, "feature_ts": int, "value": float }]`), `now_ts` (int), and `ttl_sec` (int), materialize the online key-value store: ignore future events (`feature_ts > now_ts`); an event is expired if `now_ts - feature_ts > ttl_sec`. Count `expired_count` (events with `feature_ts <= now_ts` that failed TTL). Among fresh events (`0 <= now_ts - feature_ts <= ttl_sec`), keep the single event with largest `feature_ts` per `entity_id`. Return `{ "active_count": int, "expired_count": int, "store": [...] }` where `store` is sorted alphabetically by `entity_id` (`[{ "entity_id", "feature_ts", "value" }]`).',
        example:
          'materialize_online_store([{"entity_id":"u1","feature_ts":90,"value":2},{"entity_id":"u1","feature_ts":95,"value":5},{"entity_id":"u2","feature_ts":10,"value":1}], 100, 20) -> {"active_count":1,"expired_count":1,"store":[{"entity_id":"u1","feature_ts":95,"value":5}]}',
        fn: { py: 'materialize_online_store', js: 'materializeOnlineStore' },
        starter: {
          py: 'def materialize_online_store(events, now_ts, ttl_sec):\n    # return dict with keys: active_count, expired_count, store\n    pass\n',
          js: 'function materializeOnlineStore(events, nowTs, ttlSec) {\n  // return object with keys: active_count, expired_count, store\n  \n}\n',
        },
        solution: {
          py: `def materialize_online_store(events, now_ts, ttl_sec):
    latest = {}
    expired = 0
    for ev in events:
        ts = ev["feature_ts"]
        if ts > now_ts:
            continue
        if (now_ts - ts) > ttl_sec:
            expired += 1
            continue
        eid = ev["entity_id"]
        if eid not in latest or ts >= latest[eid]["feature_ts"]:
            latest[eid] = {"entity_id": eid, "feature_ts": ts, "value": ev["value"]}
    store = [latest[k] for k in sorted(latest.keys())]
    return {
        "active_count": len(store),
        "expired_count": expired,
        "store": store,
    }
`,
          js: `function materializeOnlineStore(events, nowTs, ttlSec) {
  const latest = {};
  let expired = 0;
  for (const ev of events) {
    const ts = ev.feature_ts;
    if (ts > nowTs) continue;
    if (nowTs - ts > ttlSec) {
      expired++;
      continue;
    }
    const eid = ev.entity_id;
    if (!latest[eid] || ts >= latest[eid].feature_ts) {
      latest[eid] = { entity_id: eid, feature_ts: ts, value: ev.value };
    }
  }
  const store = Object.keys(latest)
    .sort()
    .map((k) => latest[k]);
  return {
    active_count: store.length,
    expired_count: expired,
    store,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { entity_id: 'u1', feature_ts: 90, value: 2 },
                { entity_id: 'u1', feature_ts: 95, value: 5 },
                { entity_id: 'u2', feature_ts: 10, value: 1 },
              ],
              100,
              20,
            ],
            expected: {
              active_count: 1,
              expired_count: 1,
              store: [{ entity_id: 'u1', feature_ts: 95, value: 5 }],
            },
          },
          {
            input: [
              [
                { entity_id: 'u2', feature_ts: 80, value: 3 },
                { entity_id: 'u1', feature_ts: 105, value: 9 },
              ],
              100,
              20,
            ],
            expected: {
              active_count: 1,
              expired_count: 0,
              store: [{ entity_id: 'u2', feature_ts: 80, value: 3 }],
            },
          },
          {
            input: [[{ entity_id: 'u1', feature_ts: 50, value: 4 }], 100, 10],
            expected: { active_count: 0, expired_count: 1, store: [] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-5-q1',
          question: 'What is the core benefit of Feast’s dual offline/online architecture?',
          options: [
            'Running deep learning training directly inside Redis',
            'Sharing one declarative feature definition across historical warehouse training and <10ms online lookup',
            'Replacing SQL databases with YAML files',
            'Eliminating the need for model evaluation',
          ],
          correctIndex: 1,
          explanation:
            'Defining each FeatureView once ensures training queries and online Redis serving use identical feature names, types, and TTL semantics.',
        },
        {
          id: 'mlops-5-q2',
          question: 'Why set a finite TTL on online feature keys in Redis?',
          options: [
            'To avoid serving years-old stale user activity counters as if they were fresh',
            'To make Redis reject integers',
            'Because Redis drops keys every 5 seconds without TTL',
            'To double offline training batch size',
          ],
          correctIndex: 0,
          explanation:
            'If a materialization job stalls or an account goes inactive, TTL forces expired keys to fall back cleanly to missing/default values rather than stale numbers.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 5,
        chapterIntro:
          'Feature Stores bridge offline analytical warehouses and low-latency online Redis caches under a single governed FeatureView registry.',
        flowTitle: 'Offline-to-Online Feature Materialization Flow',
        flowStages: [
          { label: 'FeatureView Spec', detail: 'Define entities, schema, and TTL once in Git.', example: 'ttl=timedelta(days=7)' },
          { label: 'Offline Retrieval', detail: 'Fetch point-in-time historical training tables from BigQuery/Parquet.', example: 'get_historical_features()' },
          { label: 'Materialize Sync', detail: 'Incrementally push latest window rows into Redis.', example: 'feast materialize-incremental' },
          { label: 'Online Lookup', detail: 'Fetch entity feature vectors in <10ms inside FastAPI.', example: 'get_online_features()' },
        ],
        mistakeHunt: {
          prompt: 'Spot the anti-pattern in this feature serving setup:',
          badCode: `# Training SQL (offline):
#   AVG(spend) OVER (PARTITION BY user_id ORDER BY ts ROWS 30 PRECEDING)
# Serving Python (online):
#   SELECT AVG(spend) FROM orders WHERE user_id = :uid AND created_at > NOW() - INTERVAL '30 days'`,
          options: [
            'SQL AVG cannot run on spend',
            'Training used a 30-row window while serving used a 30-day calendar window, causing silent train-serve skew',
            'Serving queries cannot use NOW()',
            'Python should compute medians instead of averages',
          ],
          correctIndex: 1,
          fixCode: `# Define one shared FeatureView (30-day rolling aggregate) in the Feature Store
# Both get_historical_features() and materialize -> get_online_features() read the exact same calculation.`,
          explanation:
            '30 transactions != 30 days. Maintaining separate SQL definitions for training and serving causes subtle distribution skew that hurts live accuracy.',
        },
        tradeoff: {
          antiPattern: 'Re-implementing offline Spark/SQL feature logic separately in online service code.',
          bestPractice: 'Materialize shared offline feature definitions into an online store (Redis/DynamoDB) with explicit TTLs.',
          interviewAnswer:
            'Feature stores solve two problems: point-in-time historical joins for training and single-source-of-truth low-latency lookup for serving.',
          productionTip:
            'Don’t adopt a full Feast cluster on day 1 if you only have 3 static daily features—a scheduled Postgres/Redis upsert job using the exact same SQL model often suffices.',
        },
      },
    },
    6: {
      chapterIntro:
        'Fraud, abuse, and dynamic pricing models depend on sub-minute velocity signals like "failed logins in the last 5 minutes." Sliding-window consumers must deduplicate retried Kafka events by `event_id` so replays never double-count.',
      practice: {
        title: 'Idempotent Sliding-Window Velocity Aggregator',
        prompt:
          'Given `events` (`[{ "event_id": str, "user_id": str, "ts": int, "amount": float }]`), `now_ts` (int), and `window_sec` (int): deduplicate by `event_id` (keep first occurrence). Keep events inside `[now_ts - window_sec, now_ts]` inclusive. Aggregate per `user_id` into `{ "count": int, "total_amount": float }` (rounded to 4 decimals). Return `{ "users": { ... } }` with keys sorted alphabetically by `user_id` (exclude users with 0 events in window).',
        example:
          'sliding_window_velocity([{"event_id":"e1","user_id":"u1","ts":95,"amount":20},{"event_id":"e1","user_id":"u1","ts":95,"amount":20},{"event_id":"e2","user_id":"u1","ts":50,"amount":99}], 100, 10) -> {"users": {"u1": {"count": 1, "total_amount": 20}}}',
        fn: { py: 'sliding_window_velocity', js: 'slidingWindowVelocity' },
        starter: {
          py: 'def sliding_window_velocity(events, now_ts, window_sec):\n    # return dict {"users": {user_id: {"count": int, "total_amount": float}}}\n    pass\n',
          js: 'function slidingWindowVelocity(events, nowTs, windowSec) {\n  // return object { users: { [userId]: { count, total_amount } } }\n  \n}\n',
        },
        solution: {
          py: `def sliding_window_velocity(events, now_ts, window_sec):
    seen_ids = set()
    cutoff = now_ts - window_sec
    agg = {}
    for ev in events:
        eid = ev["event_id"]
        if eid in seen_ids:
            continue
        seen_ids.add(eid)
        ts = ev["ts"]
        if cutoff <= ts <= now_ts:
            uid = ev["user_id"]
            if uid not in agg:
                agg[uid] = {"count": 0, "total_amount": 0.0}
            agg[uid]["count"] += 1
            agg[uid]["total_amount"] += ev["amount"]
    users = {}
    for uid in sorted(agg.keys()):
        tot = round(agg[uid]["total_amount"], 4)
        users[uid] = {"count": agg[uid]["count"], "total_amount": 0.0 if tot == 0 else tot}
    return {"users": users}
`,
          js: `function slidingWindowVelocity(events, nowTs, windowSec) {
  const seenIds = new Set();
  const cutoff = nowTs - windowSec;
  const agg = {};
  for (const ev of events) {
    if (seenIds.has(ev.event_id)) continue;
    seenIds.add(ev.event_id);
    if (ev.ts >= cutoff && ev.ts <= nowTs) {
      const uid = ev.user_id;
      if (!agg[uid]) agg[uid] = { count: 0, total_amount: 0 };
      agg[uid].count++;
      agg[uid].total_amount += ev.amount;
    }
  }
  const users = {};
  for (const uid of Object.keys(agg).sort()) {
    let tot = Math.round(agg[uid].total_amount * 10000) / 10000;
    if (tot === 0) tot = 0;
    users[uid] = { count: agg[uid].count, total_amount: tot };
  }
  return { users };
}
`,
        },
        tests: [
          {
            input: [
              [
                { event_id: 'e1', user_id: 'u1', ts: 95, amount: 20 },
                { event_id: 'e1', user_id: 'u1', ts: 95, amount: 20 },
                { event_id: 'e2', user_id: 'u1', ts: 50, amount: 99 },
              ],
              100,
              10,
            ],
            expected: { users: { u1: { count: 1, total_amount: 20 } } },
          },
          {
            input: [
              [
                { event_id: 'e1', user_id: 'u2', ts: 300, amount: 12.5 },
                { event_id: 'e2', user_id: 'u1', ts: 290, amount: 7.25 },
                { event_id: 'e3', user_id: 'u1', ts: 305, amount: 100 },
              ],
              300,
              10,
            ],
            expected: {
              users: {
                u1: { count: 1, total_amount: 7.25 },
                u2: { count: 1, total_amount: 12.5 },
              },
            },
          },
          {
            input: [[{ event_id: 'e1', user_id: 'u1', ts: 10, amount: 5 }], 100, 15],
            expected: { users: {} },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-6-q1',
          question: 'Why must streaming velocity counters deduplicate on `event_id` before incrementing?',
          options: [
            'Kafka at-least-once delivery replays duplicate events on consumer restarts or producer retries',
            'Because Redis cannot store numbers larger than 100',
            'To sort events alphabetically',
            'Deduplication converts sliding windows into tumbling windows',
          ],
          correctIndex: 0,
          explanation:
            'At-least-once delivery means the same payment or login event can arrive twice; without `event_id` idempotency, fraud velocity counters falsely double.',
        },
        {
          id: 'mlops-6-q2',
          question: 'Why filter streaming windows by event timestamp (`event_ts`) rather than consumer processing clock time?',
          options: [
            'Consumer clocks are always slower',
            'Backfills, consumer lag, and mobile offline retries shift processing time away from when the user actually acted',
            'Event timestamps use fewer bytes',
            'Processing time cannot be stored in JSON',
          ],
          correctIndex: 1,
          explanation:
            'Using `event_ts` ensures replay backfills produce the exact same sliding-window counts as real-time consumption.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 6,
        chapterIntro:
          'Real-time velocity features require event-time windows and `event_id` idempotency so stream retries and backfills match identically.',
        flowTitle: 'Streaming Sliding-Window Feature Pipeline',
        flowStages: [
          { label: 'Ingest Event', detail: 'Consume `(event_id, user_id, event_ts, amount)` from Kafka.', example: 'Topic: auth.events' },
          { label: 'Deduplicate ID', detail: 'Check bounded `event_id` cache to drop redeliveries.', example: 'Redis SETNX / Bloom' },
          { label: 'Event-Time Window', detail: 'Keep `[now - window, now]` by `event_ts` with watermark.', example: '5-min velocity' },
          { label: 'Emit Feature', detail: 'Update online store and log snapshot for training parity.', example: 'failed_logins_5m=4' },
        ],
        mistakeHunt: {
          prompt: 'Spot the production flaw in this streaming velocity aggregator:',
          badCode: `def on_kafka_message(msg):
    redis.zadd(f"tx:{msg['user_id']}", {msg["amount"]: time.time()})
    redis.zremrangebyscore(f"tx:{msg['user_id']}", 0, time.time() - 300)`,
          options: [
            'Redis ZADD cannot store floats',
            'It uses wall-clock time.time() instead of event_ts and omits event_id deduplication',
            '300 seconds is too short for Redis',
            'f-strings are invalid in Kafka consumers',
          ],
          correctIndex: 1,
          fixCode: `def on_kafka_message(msg):
    if redis.set(f"seen:{msg['event_id']}", 1, nx=True, ex=600):
        redis.zadd(f"tx:{msg['user_id']}", {f"{msg['event_id']}:{msg['amount']}": msg["event_ts"]})`,
          explanation:
            'Using `time.time()` breaks historical replays and lag recovery, and omitting `event_id` allows duplicate redeliveries to inflate counts (note also ZSET members must be unique!).',
        },
        tradeoff: {
          antiPattern: 'Computing streaming features with wall-clock `NOW()` and non-idempotent `INCR` counters.',
          bestPractice: 'Key windows by `event_ts`, enforce `event_id` deduplication, and verify parity against offline replay backfills.',
          interviewAnswer:
            'If a Kafka consumer lags by 10 minutes and recovers, wall-clock counters cram 10 minutes of events into 1 second, triggering false fraud spikes; event-time windows stay immune.',
          productionTip:
            'Always include `event_id` inside Redis ZSET member strings (e.g. `f"{event_id}:{amount}"`) because Redis ZSET deduplicates identical member strings!',
        },
      },
    },
    7: {
      chapterIntro:
        'Shipping a notebook model inside a naive Flask handler creates cold-start spikes, GIL contention, and health-check blind spots. Export to ONNX Runtime or BentoML, preload weights at startup, and validate micro-batches cleanly.',
      practice: {
        title: 'Serving Readiness Probe & Micro-Batch Validator',
        prompt:
          'Implement `check_readiness_and_batch(model_loaded, warmup_done, queue_depth, max_queue, payloads, feature_order)`: compute `ready = bool(model_loaded and warmup_done and queue_depth < max_queue)`. Validate each payload in `payloads` (0-indexed): it is valid iff every feature in `feature_order` exists and is a finite number (int/float, not bool). Collect `rejected_indices` (ascending) and compute `valid_batch_size = len(payloads) - len(rejected_indices)`. Return `{ "ready": bool, "valid_batch_size": int, "rejected_indices": [...] }`.',
        example:
          'check_readiness_and_batch(True, True, 3, 10, [{"a": 1, "b": 2}, {"a": 1}], ["a", "b"]) -> {"ready": true, "valid_batch_size": 1, "rejected_indices": [1]}',
        fn: { py: 'check_readiness_and_batch', js: 'checkReadinessAndBatch' },
        starter: {
          py: 'def check_readiness_and_batch(model_loaded, warmup_done, queue_depth, max_queue, payloads, feature_order):\n    # return dict with keys: ready, valid_batch_size, rejected_indices\n    pass\n',
          js: 'function checkReadinessAndBatch(modelLoaded, warmupDone, queueDepth, maxQueue, payloads, featureOrder) {\n  // return object with keys: ready, valid_batch_size, rejected_indices\n  \n}\n',
        },
        solution: {
          py: `import math

def check_readiness_and_batch(model_loaded, warmup_done, queue_depth, max_queue, payloads, feature_order):
    ready = bool(model_loaded and warmup_done and queue_depth < max_queue)
    rejected = []
    for idx, p in enumerate(payloads):
        ok = True
        for f in feature_order:
            if f not in p:
                ok = False
                break
            v = p[f]
            if isinstance(v, bool) or not isinstance(v, (int, float)) or math.isnan(v) or math.isinf(v):
                ok = False
                break
        if not ok:
            rejected.append(idx)
    return {
        "ready": ready,
        "valid_batch_size": len(payloads) - len(rejected),
        "rejected_indices": rejected,
    }
`,
          js: `function checkReadinessAndBatch(modelLoaded, warmupDone, queueDepth, maxQueue, payloads, featureOrder) {
  const ready = Boolean(modelLoaded && warmupDone && queueDepth < maxQueue);
  const rejected_indices = [];
  for (let i = 0; i < payloads.length; i++) {
    const p = payloads[i];
    let ok = true;
    for (const f of featureOrder) {
      if (!Object.prototype.hasOwnProperty.call(p, f)) {
        ok = false;
        break;
      }
      const v = p[f];
      if (typeof v !== 'number' || !Number.isFinite(v)) {
        ok = false;
        break;
      }
    }
    if (!ok) rejected_indices.push(i);
  }
  return {
    ready,
    valid_batch_size: payloads.length - rejected_indices.length,
    rejected_indices,
  };
}
`,
        },
        tests: [
          {
            input: [true, true, 3, 10, [{ a: 1, b: 2 }, { a: 1 }], ['a', 'b']],
            expected: { ready: true, valid_batch_size: 1, rejected_indices: [1] },
          },
          {
            input: [true, false, 0, 5, [{ a: 2, b: 3 }], ['a', 'b']],
            expected: { ready: false, valid_batch_size: 1, rejected_indices: [] },
          },
          {
            input: [true, true, 10, 10, [{ a: 'bad', b: 1 }, { a: 1, b: true }], ['a', 'b']],
            expected: { ready: false, valid_batch_size: 0, rejected_indices: [0, 1] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-7-q1',
          question: 'Why convert Scikit-Learn / XGBoost models to ONNX Runtime for high-QPS CPU serving?',
          options: [
            'ONNX executes models in optimized C++ without Python pickle fragility and reduces single-row inference jitter',
            'ONNX automatically gathers new training labels',
            'ONNX eliminates the need for Docker containers',
            'ONNX only runs inside browsers',
          ],
          correctIndex: 0,
          explanation:
            'ONNX Runtime removes Python interpreter overhead, supports cross-language inference, and stays decoupled from Scikit-Learn pickle version lock.',
        },
        {
          id: 'mlops-7-q2',
          question: 'What is the difference between `/healthz` (liveness) and `/readyz` (readiness) in Kubernetes ML pods?',
          options: [
            'They are identical endpoints',
            '`/healthz` checks the process is alive; `/readyz` returns 200 only after weights load and warmup finishes so traffic is not routed early',
            '`/readyz` restarts the container on slow requests',
            '`/healthz` returns predicted probabilities',
          ],
          correctIndex: 1,
          explanation:
            'Separating liveness from readiness prevents Kubernetes from either killing slow-loading model pods or sending live user traffic before warmup completes.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 7,
        chapterIntro:
          'Containerized inference services need startup weight preloading, ONNX runtime efficiency, and clean liveness vs readiness probes.',
        flowTitle: 'Production Model Serving Startup & Request Path',
        flowStages: [
          { label: 'Lifespan Load', detail: 'Load ONNX/BentoML artifact once at process boot.', example: 'ort.InferenceSession(...)' },
          { label: 'Warmup Batch', detail: 'Run dummy inference to initialize thread pools & JIT caches.', example: 'session.run(dummy)' },
          { label: 'Flip /readyz', detail: 'Signal load balancer pod is ready for live traffic.', example: '200 OK ready=True' },
          { label: 'Validate & Score', detail: 'Enforce Pydantic float32 array shape and emit score.', example: 'P99 < 15ms' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this FastAPI service suffers 900ms P99 latency spikes:',
          badCode: `@app.post("/predict")
def predict(req: Features):
    session = ort.InferenceSession("model_v4.onnx")
    arr = np.array([[req.f1, req.f2]], dtype=np.float32)
    return {"score": float(session.run(None, {"input": arr})[1][0])}`,
          options: [
            'ort.InferenceSession cannot accept float32 arrays',
            'InferenceSession is re-created from disk inside every single HTTP request instead of once at startup',
            'FastAPI cannot return floats in JSON',
            'ONNX models only run asynchronously',
          ],
          correctIndex: 1,
          fixCode: `session = ort.InferenceSession("model_v4.onnx", providers=["CPUExecutionProvider"])

@app.post("/predict")
def predict(req: Features):
    arr = np.array([[req.f1, req.f2]], dtype=np.float32)
    return {"score": float(session.run(None, {"input": arr})[1][0])}`,
          explanation:
            'Deserializing model weights on every HTTP request burns hundreds of milliseconds and thrash-allocates memory under concurrency.',
        },
        tradeoff: {
          antiPattern: 'Loading `.joblib` models inside request handlers or relying on `pickle` across heterogeneous Python environments.',
          bestPractice: 'Preload ONNX / BentoML artifacts at container lifespan startup, run warmup vectors, and expose `/readyz`.',
          interviewAnswer:
            'ONNX decouples model training frameworks from serving runtimes, shrinking Docker images, removing pickle deserialization vulnerabilities, and cutting tail latency.',
          productionTip:
            'Set `OMP_NUM_THREADS=1` and `intra_op_num_threads=1` in multi-worker FastAPI pods so ONNX threads do not oversubscribe CPU cores.',
        },
      },
    },
    8: {
      chapterIntro:
        'Never swap 100% of production traffic onto a newly trained model overnight. Mirror traffic in shadow mode first, then route deterministic user buckets through progressive canary gates with automated error/latency rollback.',
      practice: {
        title: 'Deterministic Canary Router & Rollback Guard',
        prompt:
          'Implement `evaluate_canary_rollout(user_ids, canary_pct, canary_errors, canary_total, canary_p99_ms, max_error_rate, max_p99_ms)`: route each `user_id` deterministically using `bucket = sum(ord(c) * (i + 1) for i, c in enumerate(user_id)) % 100`. Count `canary_routed` (`bucket < canary_pct`) and `champion_routed` (`bucket >= canary_pct`). Compute `canary_error_rate = round(canary_errors / canary_total, 4)` if `canary_total > 0` else `0.0`. Set `rollback = (canary_error_rate > max_error_rate) or (canary_p99_ms > max_p99_ms)`. Return `{ "canary_routed": int, "champion_routed": int, "canary_error_rate": float, "rollback": bool }`.',
        example:
          'evaluate_canary_rollout(["u1", "aa", "u3"], 50, 3, 100, 120, 0.02, 200) -> {"canary_routed": 2, "champion_routed": 1, "canary_error_rate": 0.03, "rollback": true}',
        fn: { py: 'evaluate_canary_rollout', js: 'evaluateCanaryRollout' },
        starter: {
          py: 'def evaluate_canary_rollout(user_ids, canary_pct, canary_errors, canary_total, canary_p99_ms, max_error_rate, max_p99_ms):\n    # return dict with keys: canary_routed, champion_routed, canary_error_rate, rollback\n    pass\n',
          js: 'function evaluateCanaryRollout(userIds, canaryPct, canaryErrors, canaryTotal, canaryP99Ms, maxErrorRate, maxP99Ms) {\n  // return object with keys: canary_routed, champion_routed, canary_error_rate, rollback\n  \n}\n',
        },
        solution: {
          py: `def evaluate_canary_rollout(user_ids, canary_pct, canary_errors, canary_total, canary_p99_ms, max_error_rate, max_p99_ms):
    canary_routed = 0
    champion_routed = 0
    for uid in user_ids:
        bucket = sum(ord(c) * (i + 1) for i, c in enumerate(uid)) % 100
        if bucket < canary_pct:
            canary_routed += 1
        else:
            champion_routed += 1
    err_rate = canary_errors / canary_total if canary_total > 0 else 0.0
    err_out = round(err_rate, 4)
    if err_out == 0:
        err_out = 0.0
    rollback = (err_rate > max_error_rate) or (canary_p99_ms > max_p99_ms)
    return {
        "canary_routed": canary_routed,
        "champion_routed": champion_routed,
        "canary_error_rate": err_out,
        "rollback": rollback,
    }
`,
          js: `function evaluateCanaryRollout(userIds, canaryPct, canaryErrors, canaryTotal, canaryP99Ms, maxErrorRate, maxP99Ms) {
  let canary_routed = 0;
  let champion_routed = 0;
  for (const uid of userIds) {
    let total = 0;
    for (let i = 0; i < uid.length; i++) {
      total += uid.charCodeAt(i) * (i + 1);
    }
    const bucket = total % 100;
    if (bucket < canaryPct) canary_routed++;
    else champion_routed++;
  }
  const errRate = canaryTotal > 0 ? canaryErrors / canaryTotal : 0;
  let errOut = Math.round(errRate * 10000) / 10000;
  if (errOut === 0) errOut = 0;
  const rollback = errRate > maxErrorRate || canaryP99Ms > maxP99Ms;
  return {
    canary_routed,
    champion_routed,
    canary_error_rate: errOut,
    rollback,
  };
}
`,
        },
        tests: [
          {
            input: [['u1', 'aa', 'u3'], 50, 3, 100, 120, 0.02, 200],
            expected: { canary_routed: 2, champion_routed: 1, canary_error_rate: 0.03, rollback: true },
          },
          {
            input: [['alice', 'bob', 'carol', 'dave'], 25, 1, 200, 180, 0.02, 200],
            expected: { canary_routed: 2, champion_routed: 2, canary_error_rate: 0.005, rollback: false },
          },
          {
            input: [['u1', 'u2'], 100, 0, 50, 260, 0.01, 200],
            expected: { canary_routed: 2, champion_routed: 0, canary_error_rate: 0, rollback: true },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-8-q1',
          question: 'What is the defining characteristic of a shadow (dark-launch) ML deployment?',
          options: [
            'Candidate predictions are logged asynchronously for comparison while users still receive champion predictions',
            '50% of users see the candidate model directly',
            'Shadow mode trains the model on live user clicks',
            'It disables feature validation',
          ],
          correctIndex: 0,
          explanation:
            'Shadow traffic tests candidate stability, latency, and prediction parity against real production payloads with zero blast radius to users.',
        },
        {
          id: 'mlops-8-q2',
          question: 'Why hash `user_id` rather than calling `random.random() < 0.1` for canary routing?',
          options: [
            'Hashing gives each user a sticky, consistent model experience across retries and sessions',
            'random.random() is not thread-safe in FastAPI',
            'Hashing makes the model 10x more accurate',
            'random.random() cannot output numbers below 0.1',
          ],
          correctIndex: 0,
          explanation:
            'Consistent user-level bucketing prevents a user from flipping between champion and candidate models on page refresh, preserving clean A/B telemetry.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 8,
        chapterIntro:
          'Progressive delivery—shadow mirroring followed by deterministic canary buckets and SLA-triggered rollback—de-risks every model launch.',
        flowTitle: 'Shadow -> Canary -> Promotion Delivery Gate',
        flowStages: [
          { label: 'Shadow Mirror', detail: 'Async-tee 100% live requests to challenger without user impact.', example: 'Verify latency & nulls' },
          { label: '5% Canary Buckets', detail: 'Hash `user_id` deterministically for sticky assignment.', example: 'bucket < 5 -> challenger' },
          { label: 'Automated Guardrail', detail: 'Monitor 5xx rate, P99 latency, and prediction shift.', example: 'P99 > 200ms -> rollback' },
          { label: '100% Promotion', detail: 'Ramp 5% -> 25% -> 100% and shift `@champion` alias.', example: 'Zero SLA regressions' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this shadow deployment hurt production checkout latency:',
          badCode: `champ_score = champion.predict(x)
challenger_score = challenger.predict(x)  # Synchronous blocking call!
log_comparison(champ_score, challenger_score)
return champ_score`,
          options: [
            'champion and challenger cannot score the same x',
            'Calling challenger.predict synchronously forces users to wait for both models (and fail if challenger throws)',
            'log_comparison must return a float',
            'champ_score should be converted to int',
          ],
          correctIndex: 1,
          fixCode: `champ_score = champion.predict(x)
background_tasks.add_task(safe_shadow_score, challenger, x, champ_score)
return champ_score`,
          explanation:
            'Shadow scoring must be asynchronous, fire-and-forget, and exception-isolated so a slow or buggy challenger never degrades user latency or availability.',
        },
        tradeoff: {
          antiPattern: 'Doing big-bang 100% cutovers on Friday afternoon without shadow parity or rollback triggers.',
          bestPractice: 'Run shadow mirroring for feature/latency parity, then progressive user-hashed canary stages with automatic alias rollback.',
          interviewAnswer:
            'Shadow mode validates system safety and score parity with zero user impact, while canary rollouts validate downstream business impact on a bounded traffic slice.',
          productionTip:
            'Ensure shadow traffic uses read-only or non-mutating feature lookups so shadow runs never double-increment stateful fraud velocity counters.',
        },
      },
    },
    9: {
      chapterIntro:
        'Models decay silently when mobile clients change defaults or customer behavior shifts—weeks before delayed ground-truth labels arrive. Population Stability Index (PSI) compares live feature and score bins against training baselines.',
      practice: {
        title: 'Population Stability Index (PSI) Drift Calculator',
        prompt:
          'Implement `compute_psi(expected_counts, actual_counts)`: convert each non-empty count list into proportions (`count / sum(counts)`), clamp each proportion to `max(p, 1e-6)`, and sum `psi = sum((a - e) * ln(a / e))` across matching bins. Round `psi` to 4 decimals. Classify `status`: `"stable"` if `psi < 0.1`, `"moderate_shift"` if `0.1 <= psi <= 0.25`, else `"alert"`. Return `{ "psi": float, "status": str }`.',
        example:
          'compute_psi([500, 300, 200], [500, 300, 200]) -> {"psi": 0, "status": "stable"}',
        fn: { py: 'compute_psi', js: 'computePsi' },
        starter: {
          py: 'def compute_psi(expected_counts, actual_counts):\n    # return dict with keys: psi, status\n    pass\n',
          js: 'function computePsi(expectedCounts, actualCounts) {\n  // return object with keys: psi, status\n  \n}\n',
        },
        solution: {
          py: `import math

def compute_psi(expected_counts, actual_counts):
    tot_e = sum(expected_counts)
    tot_a = sum(actual_counts)
    psi = 0.0
    for ec, ac in zip(expected_counts, actual_counts):
        e = max(ec / tot_e, 1e-6) if tot_e > 0 else 1e-6
        a = max(ac / tot_a, 1e-6) if tot_a > 0 else 1e-6
        psi += (a - e) * math.log(a / e)
    psi_out = round(psi, 4)
    if psi_out == 0:
        psi_out = 0.0
    if psi < 0.1:
        status = "stable"
    elif psi <= 0.25:
        status = "moderate_shift"
    else:
        status = "alert"
    return {"psi": psi_out, "status": status}
`,
          js: `function computePsi(expectedCounts, actualCounts) {
  const totE = expectedCounts.reduce((a, b) => a + b, 0);
  const totA = actualCounts.reduce((a, b) => a + b, 0);
  let psi = 0;
  for (let i = 0; i < expectedCounts.length; i++) {
    const e = totE > 0 ? Math.max(expectedCounts[i] / totE, 1e-6) : 1e-6;
    const a = totA > 0 ? Math.max(actualCounts[i] / totA, 1e-6) : 1e-6;
    psi += (a - e) * Math.log(a / e);
  }
  let psiOut = Math.round(psi * 10000) / 10000;
  if (psiOut === 0) psiOut = 0;
  let status = 'alert';
  if (psi < 0.1) status = 'stable';
  else if (psi <= 0.25) status = 'moderate_shift';
  return { psi: psiOut, status };
}
`,
        },
        tests: [
          {
            input: [[500, 300, 200], [500, 300, 200]],
            expected: { psi: 0, status: 'stable' },
          },
          {
            input: [[400, 400, 200], [280, 420, 300]],
            expected: { psi: 0.0843, status: 'stable' },
          },
          {
            input: [[500, 300, 200], [150, 350, 500]],
            expected: { psi: 0.704, status: 'alert' },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-9-q1',
          question: 'Why compute PSI on both top input features AND predicted probabilities (`y_prob`)?',
          options: [
            'Prediction drift detects shift even when weak individual feature shifts compound together across 50 columns',
            'PSI cannot be computed on predicted probabilities',
            'It replaces the need for training data',
            'Input feature PSI is always zero',
          ],
          correctIndex: 0,
          explanation:
            'Monitoring predictions gives an immediate single-signal canary for joint covariate shifts before ground-truth labels arrive.',
        },
        {
          id: 'mlops-9-q2',
          question: 'Why does the PSI calculation clamp zero-count bin proportions to `1e-6`?',
          options: [
            'To avoid division by zero and `log(0)` runtime errors when a bin is empty in production',
            'To make PSI negative',
            'To normalize counts to percentages',
            'To increase sensitivity to small samples',
          ],
          correctIndex: 0,
          explanation:
            'If a production window has 0 samples in an extreme quantile bin, `ln(0)` is undefined unless smoothed with a small epsilon.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 9,
        chapterIntro:
          'Catch upstream schema/population shifts early using bin-based PSI on key drivers and prediction scores.',
        flowTitle: 'Feature & Prediction Drift Detection Loop',
        flowStages: [
          { label: 'Freeze Baseline Bins', detail: 'Store training-set decile cutoffs and proportions.', example: '10 quantile bins' },
          { label: 'Bucket Live Window', detail: 'Assign last 24h production scores/features to fixed bins.', example: 'actual_counts' },
          { label: 'Compute PSI & Missing', detail: 'Calculate PSI and track null-rate deltas per feature.', example: 'PSI=0.31 -> Alert' },
          { label: 'Triage Root Cause', detail: 'Distinguish upstream telemetry bug vs real market shift.', example: 'Check app v4.2 release' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this drift monitor constantly fires false alarms on small slices:',
          badCode: `def check_hourly_drift(baseline, last_15_rows):
    # KS test on n=100,000 baseline vs n=15 live rows!
    stat, p_val = ks_2samp(baseline, last_15_rows)
    if p_val < 0.05:
        page_oncall("Model drift!")`,
          options: [
            'ks_2samp does not accept Python lists',
            'With huge baseline N, KS p-value triggers on tiny unimportant shifts or noisy 15-row windows',
            'p_val > 0.05 indicates drift',
            'KS test only works on categorical strings',
          ],
          correctIndex: 1,
          fixCode: `# Require sufficient window sample size (e.g. >= 500 predictions) and alert on effect size (PSI > 0.25)
if len(live_window) >= 500 and compute_psi(expected_bins, live_bins) > 0.25:
    page_oncall("Significant distribution shift detected")`,
          explanation:
            'With 100k reference samples, two-sample p-values detect microscopic, practically meaningless shifts. Always pair minimum window sizes with effect-size thresholds like PSI.',
        },
        tradeoff: {
          antiPattern: 'Paging on-call on raw KS p-values (`p < 0.05`) over huge datasets or tiny 10-row windows.',
          bestPractice: 'Use effect-size metrics (PSI / Wasserstein) on sufficiently sized sliding windows (`N >= 500`), prioritizing top SHAP features.',
          interviewAnswer:
            'Data (covariate) drift means `P(X)` changed; concept drift means `P(y|X)` changed. PSI catches `P(X)` immediately, while `P(y|X)` requires delayed ground-truth labels.',
          productionTip:
            'Weight drift alerts by feature importance—a PSI of 0.4 on the #1 SHAP driver matters far more than 0.4 on a near-zero-weight feature.',
        },
      },
    },
    10: {
      chapterIntro:
        'In churn or credit default, you only learn the true label 30-90 days after scoring. Joining delayed outcomes back via `prediction_id` distinguishes harmless covariate shifts from true concept drift that justifies retraining.',
      practice: {
        title: 'Delayed Label Join & Concept Drift Retrain Trigger',
        prompt:
          'Implement `retrain_decision(predictions, labels, min_acc, max_psi, current_psi)`: `predictions` is `[{ "pred_id": str, "y_pred": int }]` and `labels` is `[{ "pred_id": str, "y_true": int }]`. Inner-join on `pred_id` to compute `joined_count` and `live_acc` (accuracy on joined pairs, rounded to 4 decimals, or `null` if `joined_count == 0`). Decide `should_retrain` and `reason`: if `joined_count > 0 and live_acc < min_acc` -> `should_retrain = True`, `reason = "accuracy_drop"`; else if `current_psi > max_psi` -> `should_retrain = True`, `reason = "drift_threshold"`; else `should_retrain = False`, `reason = "healthy"`. Return `{ "joined_count": int, "live_acc": float | None, "should_retrain": bool, "reason": str }`.',
        example:
          'retrain_decision([{"pred_id":"p1","y_pred":1},{"pred_id":"p2","y_pred":0}], [{"pred_id":"p1","y_true":0},{"pred_id":"p2","y_true":0}], 0.8, 0.25, 0.1) -> {"joined_count":2,"live_acc":0.5,"should_retrain":true,"reason":"accuracy_drop"}',
        fn: { py: 'retrain_decision', js: 'retrainDecision' },
        starter: {
          py: 'def retrain_decision(predictions, labels, min_acc, max_psi, current_psi):\n    # return dict with keys: joined_count, live_acc, should_retrain, reason\n    pass\n',
          js: 'function retrainDecision(predictions, labels, minAcc, maxPsi, currentPsi) {\n  // return object with keys: joined_count, live_acc, should_retrain, reason\n  \n}\n',
        },
        solution: {
          py: `def retrain_decision(predictions, labels, min_acc, max_psi, current_psi):
    label_map = {row["pred_id"]: row["y_true"] for row in labels}
    joined = 0
    correct = 0
    for p in predictions:
        pid = p["pred_id"]
        if pid in label_map:
            joined += 1
            if p["y_pred"] == label_map[pid]:
                correct += 1
    if joined > 0:
        acc_raw = correct / joined
        live_acc = round(acc_raw, 4)
        if live_acc == 0:
            live_acc = 0.0
    else:
        acc_raw = None
        live_acc = None
    if joined > 0 and acc_raw < min_acc:
        should_retrain = True
        reason = "accuracy_drop"
    elif current_psi > max_psi:
        should_retrain = True
        reason = "drift_threshold"
    else:
        should_retrain = False
        reason = "healthy"
    return {
        "joined_count": joined,
        "live_acc": live_acc,
        "should_retrain": should_retrain,
        "reason": reason,
    }
`,
          js: `function retrainDecision(predictions, labels, minAcc, maxPsi, currentPsi) {
  const labelMap = {};
  for (const row of labels) labelMap[row.pred_id] = row.y_true;
  let joined = 0;
  let correct = 0;
  for (const p of predictions) {
    if (Object.prototype.hasOwnProperty.call(labelMap, p.pred_id)) {
      joined++;
      if (p.y_pred === labelMap[p.pred_id]) correct++;
    }
  }
  let accRaw = null;
  let live_acc = null;
  if (joined > 0) {
    accRaw = correct / joined;
    live_acc = Math.round(accRaw * 10000) / 10000;
    if (live_acc === 0) live_acc = 0;
  }
  let should_retrain = false;
  let reason = 'healthy';
  if (joined > 0 && accRaw < minAcc) {
    should_retrain = true;
    reason = 'accuracy_drop';
  } else if (currentPsi > maxPsi) {
    should_retrain = true;
    reason = 'drift_threshold';
  }
  return {
    joined_count: joined,
    live_acc,
    should_retrain,
    reason,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { pred_id: 'p1', y_pred: 1 },
                { pred_id: 'p2', y_pred: 0 },
              ],
              [
                { pred_id: 'p1', y_true: 0 },
                { pred_id: 'p2', y_true: 0 },
              ],
              0.8,
              0.25,
              0.1,
            ],
            expected: { joined_count: 2, live_acc: 0.5, should_retrain: true, reason: 'accuracy_drop' },
          },
          {
            input: [
              [{ pred_id: 'p1', y_pred: 1 }],
              [{ pred_id: 'p1', y_true: 1 }],
              0.8,
              0.25,
              0.31,
            ],
            expected: { joined_count: 1, live_acc: 1, should_retrain: true, reason: 'drift_threshold' },
          },
          {
            input: [
              [{ pred_id: 'p1', y_pred: 1 }],
              [],
              0.8,
              0.25,
              0.12,
            ],
            expected: { joined_count: 0, live_acc: null, should_retrain: false, reason: 'healthy' },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-10-q1',
          question: 'Why emit a unique `prediction_id` in every live inference log?',
          options: [
            'To compress model weights',
            'To join delayed ground-truth outcomes (like 30-day churn or chargebacks) cleanly back to exact scored features and model version',
            'To bypass Pydantic validation',
            'To replace user_id in Redis',
          ],
          correctIndex: 1,
          explanation:
            'Without a correlation `prediction_id`, reconstructing which exact features and model version produced a historical score weeks later is error-prone.',
        },
        {
          id: 'mlops-10-q2',
          question: 'Why gate automated retraining against the current champion on a fresh holdout before promoting?',
          options: [
            'Newly retrained models can perform worse if recent data was noisy, skewed, or suffered label-delay censorship',
            'MLflow prohibits promoting models on Tuesdays',
            'Holdout gates eliminate the need for feature stores',
            'Champion models always decay to 0 accuracy after 7 days',
          ],
          correctIndex: 0,
          explanation:
            'Blindly overwriting production on a cron schedule can deploy a regressed model trained on incomplete/censored recent labels.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 10,
        chapterIntro:
          'Close the feedback loop by joining delayed outcomes via `prediction_id` and gating challenger promotion on live-holdout superiority.',
        flowTitle: 'Delayed Feedback & Retraining Loop',
        flowStages: [
          { label: 'Emit Prediction Log', detail: 'Write `(prediction_id, model_ver, features, score)`.', example: 'Kafka -> Iceberg' },
          { label: 'Join Delayed Label', detail: 'Attach ground-truth outcome once maturation window passes.', example: '30-day churn outcome' },
          { label: 'Trigger CT Run', detail: 'Retrain only when live metrics or PSI breach thresholds.', example: 'live_acc < 0.80' },
          { label: 'Champion-Challenger', detail: 'Promote challenger only if it beats champion on fresh holdout.', example: 'gain >= +0.005 AUC' },
        ],
        mistakeHunt: {
          prompt: 'Spot the label-censorship bug in this weekly retraining query:',
          badCode: `-- Model predicts 30-day churn. Retraining runs every Sunday using ALL predictions up to yesterday!
SELECT features, COALESCE(churned_at IS NOT NULL, FALSE) AS label
FROM predictions p LEFT JOIN cancellations c ON p.user_id = c.user_id
WHERE p.scored_at >= CURRENT_DATE - 30;`,
          options: [
            'COALESCE cannot accept boolean arguments',
            'Predictions from the last 29 days have not finished their 30-day window yet, falsely labeling future churners as 0',
            'LEFT JOIN drops all predictions',
            'CURRENT_DATE - 30 is invalid SQL',
          ],
          correctIndex: 1,
          fixCode: `WHERE p.scored_at <= CURRENT_DATE - 30
-- Only train on predictions whose full 30-day outcome window has matured!`,
          explanation:
            'Users scored 3 days ago look non-churned (`label=0`) simply because 27 days of their observation window haven’t happened yet—poisoning training with false negatives.',
        },
        tradeoff: {
          antiPattern: 'Retraining blindly on every cron tick including immature/right-censored labels.',
          bestPractice: 'Wait for label maturation (`scored_at <= now - horizon`), retrain on drift/metric triggers, and gate against champion.',
          interviewAnswer:
            'Right-censored labels bias models toward under-predicting positives; always exclude immature prediction windows or model survival/hazard explicitly.',
          productionTip:
            'Watch out for feedback loops (selection bias): if your fraud model auto-blocks flagged transactions, you never observe true labels on blocked users unless you keep a small random exploration slice.',
        },
      },
    },
    11: {
      chapterIntro:
        'Software CI tests code syntax; MLOps CI/CD/CT tests feature transform invariants, golden prediction parity, latency SLAs, and cryptographic artifact digests before containers ever reach production.',
      practice: {
        title: 'CI/CD Model Golden Parity & Signing Gate',
        prompt:
          'Implement `run_ci_model_gate(golden_outputs, expected_outputs, max_diff, p95_latency_ms, max_latency_ms, digest)`: check `len(golden_outputs) == len(expected_outputs) > 0`; compute `max_abs_diff = max(|g - e|)` rounded to 4 decimals (or `999.0` if lengths mismatch/empty). Check `latency_ok = (p95_latency_ms <= max_latency_ms)`. Check `signature_ok`: `digest` starts with `"sha256:"` and the suffix after `"sha256:"` has length `>= 16` containing only lowercase hex chars (`0-9`, `a-f`). Return `{ "passed": bool, "max_abs_diff": float, "latency_ok": bool, "signature_ok": bool }` where `passed` requires `max_abs_diff <= max_diff`, `latency_ok`, and `signature_ok`.',
        example:
          'run_ci_model_gate([0.812, 0.191], [0.81, 0.19], 0.01, 14.5, 25.0, "sha256:9f86d081884c7d65") -> {"passed": true, "max_abs_diff": 0.002, "latency_ok": true, "signature_ok": true}',
        fn: { py: 'run_ci_model_gate', js: 'runCiModelGate' },
        starter: {
          py: 'def run_ci_model_gate(golden_outputs, expected_outputs, max_diff, p95_latency_ms, max_latency_ms, digest):\n    # return dict with keys: passed, max_abs_diff, latency_ok, signature_ok\n    pass\n',
          js: 'function runCiModelGate(goldenOutputs, expectedOutputs, maxDiff, p95LatencyMs, maxLatencyMs, digest) {\n  // return object with keys: passed, max_abs_diff, latency_ok, signature_ok\n  \n}\n',
        },
        solution: {
          py: `import re

def run_ci_model_gate(golden_outputs, expected_outputs, max_diff, p95_latency_ms, max_latency_ms, digest):
    if len(golden_outputs) == 0 or len(golden_outputs) != len(expected_outputs):
        max_abs_diff = 999.0
    else:
        raw_max = max(abs(g - e) for g, e in zip(golden_outputs, expected_outputs))
        max_abs_diff = round(raw_max, 4)
        if max_abs_diff == 0:
            max_abs_diff = 0.0
    latency_ok = p95_latency_ms <= max_latency_ms
    signature_ok = bool(re.match(r"^sha256:[0-9a-f]{16,}$", digest or ""))
    passed = (max_abs_diff <= max_diff) and latency_ok and signature_ok
    return {
        "passed": passed,
        "max_abs_diff": max_abs_diff,
        "latency_ok": latency_ok,
        "signature_ok": signature_ok,
    }
`,
          js: `function runCiModelGate(goldenOutputs, expectedOutputs, maxDiff, p95LatencyMs, maxLatencyMs, digest) {
  let max_abs_diff = 999;
  if (goldenOutputs.length > 0 && goldenOutputs.length === expectedOutputs.length) {
    let rawMax = 0;
    for (let i = 0; i < goldenOutputs.length; i++) {
      const d = Math.abs(goldenOutputs[i] - expectedOutputs[i]);
      if (d > rawMax) rawMax = d;
    }
    max_abs_diff = Math.round(rawMax * 10000) / 10000;
    if (max_abs_diff === 0) max_abs_diff = 0;
  }
  const latency_ok = p95LatencyMs <= maxLatencyMs;
  const signature_ok = /^sha256:[0-9a-f]{16,}$/.test(digest || '');
  const passed = max_abs_diff <= maxDiff && latency_ok && signature_ok;
  return {
    passed,
    max_abs_diff,
    latency_ok,
    signature_ok,
  };
}
`,
        },
        tests: [
          {
            input: [[0.812, 0.191], [0.81, 0.19], 0.01, 14.5, 25.0, 'sha256:9f86d081884c7d65'],
            expected: { passed: true, max_abs_diff: 0.002, latency_ok: true, signature_ok: true },
          },
          {
            input: [[0.81, 0.25], [0.81, 0.19], 0.01, 12.0, 25.0, 'sha256:9f86d081884c7d65'],
            expected: { passed: false, max_abs_diff: 0.06, latency_ok: true, signature_ok: true },
          },
          {
            input: [[0.5], [0.5], 0.01, 30.0, 25.0, 'unsigned'],
            expected: { passed: false, max_abs_diff: 0, latency_ok: false, signature_ok: false },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-11-q1',
          question: 'Why separate fast code CI from scheduled/triggered CT (Continuous Training) in MLOps?',
          options: [
            'Full GPU/warehouse retraining on every tiny README or FastAPI route PR wastes hours and compute',
            'GitHub Actions cannot run Python scripts',
            'CT pipelines skip all unit tests',
            'Code CI only validates YAML syntax',
          ],
          correctIndex: 0,
          explanation:
            'CI runs unit tests on feature transforms and serving code in seconds per PR; CT runs heavy data validation, retraining, and evaluation only on data/model triggers.',
        },
        {
          id: 'mlops-11-q2',
          question: 'What does comparing golden inputs between Python training and exported ONNX serving catch in CI?',
          options: [
            'Silent preprocessing differences, quantization drift, or float32 rounding regressions',
            'Upstream SQL warehouse billing increases',
            'Missing Kubernetes cluster nodes',
            'Future data leakage in historical tables',
          ],
          correctIndex: 0,
          explanation:
            'Golden-vector parity checks prove the packaged serving container outputs identical scores (within tolerance) to the validated training artifact.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 11,
        chapterIntro:
          'Automated CI/CD/CT pipelines verify transform code, golden serving parity, latency budgets, and signed immutable artifacts on every build.',
        flowTitle: 'CI/CD/CT Automated Verification Pipeline',
        flowStages: [
          { label: 'Code CI', detail: 'Unit-test feature transforms and Pydantic schemas on PR.', example: 'pytest tests/unit -> 12s' },
          { label: 'CT Train & Eval', detail: 'Validate data contract, train candidate, and audit slices.', example: 'Slice recall >= 0.78' },
          { label: 'Golden & Latency Gate', detail: 'Verify ONNX parity (`< 1e-4`) and P95 SLA under load.', example: 'P95 = 11.4ms < 25ms' },
          { label: 'Sign & Push Image', detail: 'Verify SHA-256 digest and attach SBOM before registry push.', example: 'cosign + sha256' },
        ],
        mistakeHunt: {
          prompt: 'Spot the flaw in this CI latency smoke test:',
          badCode: `def test_latency():
    # Passes 0-row array and ignores warmup or output sanity!
    t0 = time.perf_counter()
    res = predict(np.empty((0, 24), dtype=np.float32))
    assert (time.perf_counter() - t0) * 1000 < 25.0`,
          options: [
            'time.perf_counter() only measures whole seconds',
            'Testing an empty (0, 24) batch skips real model execution, warmup effects, and output shape/value parity',
            'np.empty cannot take a tuple shape',
            'predict must be called with strings',
          ],
          correctIndex: 1,
          fixCode: `def test_latency():
    _ = predict(GOLDEN_BATCH)  # warmup
    t0 = time.perf_counter()
    preds = predict(GOLDEN_BATCH)
    assert (time.perf_counter() - t0) * 1000 < 25.0
    assert np.allclose(preds, GOLDEN_EXPECTED, atol=1e-4)`,
          explanation:
            'An empty batch bypasses tree traversal/matrix ops; real CI benchmarks run warmup + realistic batch sizes and assert numeric parity against golden expectations.',
        },
        tradeoff: {
          antiPattern: 'Deploying mutable `:latest` Docker images built from manual laptops with zero parity or latency gates.',
          bestPractice: 'Separate fast PR CI from CT retraining, gate builds on golden parity + P95 SLA, and deploy immutable SHA-256 signed artifacts.',
          interviewAnswer:
            'In ML systems, a build must validate three axes together: code correctness (unit tests), data/model quality (contracts + slice metrics), and serving fitness (parity + P95 latency).',
          productionTip:
            'Always deploy Kubernetes manifests by immutable `@sha256:...` digest rather than mutable `:v4` tags so cluster autoscaling never pulls mismatched weights.',
        },
      },
    },
    12: {
      chapterIntro:
        'Bringing MLOps together means closing the loop cleanly: continuous drift monitors trigger automated retraining, challenger models must beat champion under latency SLAs, and canary promotion updates the live stage safely.',
      practice: {
        title: 'Capstone: Drift-Aware Continuous Training Orchestrator',
        prompt:
          'Implement `evaluate_platform_cycle(baseline_bins, live_bins, champion_auc, challenger_auc, min_gain, p99_ms, sla_ms)`: compute `psi` (rounded to 4 decimals) from `baseline_bins` and `live_bins` (proportion clamped to `1e-6`). Set `trigger_ct = psi > 0.25`. Set `promote_challenger = ((challenger_auc - champion_auc) >= min_gain) and (p99_ms <= sla_ms)`. Set `active_stage = "promoted_challenger"` if `promote_challenger`, else `"retraining_triggered"` if `trigger_ct`, else `"champion_steady"`. Return `{ "psi": float, "trigger_ct": bool, "promote_challenger": bool, "active_stage": str }`.',
        example:
          'evaluate_platform_cycle([500, 300, 200], [150, 350, 500], 0.82, 0.84, 0.01, 18, 25) -> {"psi": 0.704, "trigger_ct": true, "promote_challenger": true, "active_stage": "promoted_challenger"}',
        fn: { py: 'evaluate_platform_cycle', js: 'evaluatePlatformCycle' },
        starter: {
          py: 'def evaluate_platform_cycle(baseline_bins, live_bins, champion_auc, challenger_auc, min_gain, p99_ms, sla_ms):\n    # return dict with keys: psi, trigger_ct, promote_challenger, active_stage\n    pass\n',
          js: 'function evaluatePlatformCycle(baselineBins, liveBins, championAuc, challengerAuc, minGain, p99Ms, slaMs) {\n  // return object with keys: psi, trigger_ct, promote_challenger, active_stage\n  \n}\n',
        },
        solution: {
          py: `import math

def evaluate_platform_cycle(baseline_bins, live_bins, champion_auc, challenger_auc, min_gain, p99_ms, sla_ms):
    tot_b = sum(baseline_bins)
    tot_l = sum(live_bins)
    psi = 0.0
    for bc, lc in zip(baseline_bins, live_bins):
        e = max(bc / tot_b, 1e-6) if tot_b > 0 else 1e-6
        a = max(lc / tot_l, 1e-6) if tot_l > 0 else 1e-6
        psi += (a - e) * math.log(a / e)
    psi_out = round(psi, 4)
    if psi_out == 0:
        psi_out = 0.0
    trigger_ct = psi > 0.25
    promote_challenger = ((challenger_auc - champion_auc) >= min_gain) and (p99_ms <= sla_ms)
    if promote_challenger:
        active_stage = "promoted_challenger"
    elif trigger_ct:
        active_stage = "retraining_triggered"
    else:
        active_stage = "champion_steady"
    return {
        "psi": psi_out,
        "trigger_ct": trigger_ct,
        "promote_challenger": promote_challenger,
        "active_stage": active_stage,
    }
`,
          js: `function evaluatePlatformCycle(baselineBins, liveBins, championAuc, challengerAuc, minGain, p99Ms, slaMs) {
  const totB = baselineBins.reduce((a, b) => a + b, 0);
  const totL = liveBins.reduce((a, b) => a + b, 0);
  let psi = 0;
  for (let i = 0; i < baselineBins.length; i++) {
    const e = totB > 0 ? Math.max(baselineBins[i] / totB, 1e-6) : 1e-6;
    const a = totL > 0 ? Math.max(liveBins[i] / totL, 1e-6) : 1e-6;
    psi += (a - e) * Math.log(a / e);
  }
  let psiOut = Math.round(psi * 10000) / 10000;
  if (psiOut === 0) psiOut = 0;
  const trigger_ct = psi > 0.25;
  const promote_challenger = challengerAuc - championAuc >= minGain && p99Ms <= slaMs;
  let active_stage = 'champion_steady';
  if (promote_challenger) active_stage = 'promoted_challenger';
  else if (trigger_ct) active_stage = 'retraining_triggered';
  return {
    psi: psiOut,
    trigger_ct,
    promote_challenger,
    active_stage,
  };
}
`,
        },
        tests: [
          {
            input: [[500, 300, 200], [150, 350, 500], 0.82, 0.84, 0.01, 18, 25],
            expected: { psi: 0.704, trigger_ct: true, promote_challenger: true, active_stage: 'promoted_challenger' },
          },
          {
            input: [[500, 300, 200], [150, 350, 500], 0.82, 0.84, 0.01, 40, 25],
            expected: { psi: 0.704, trigger_ct: true, promote_challenger: false, active_stage: 'retraining_triggered' },
          },
          {
            input: [[500, 300, 200], [490, 310, 200], 0.85, 0.851, 0.01, 15, 25],
            expected: { psi: 0.0005, trigger_ct: false, promote_challenger: false, active_stage: 'champion_steady' },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'mlops-12-q1',
          question: 'Why must a newly retrained challenger pass BOTH accuracy gain AND P99 latency SLA checks before replacing the champion?',
          options: [
            'A slightly more accurate 5,000-tree ensemble can blow past the API latency budget and trigger downstream checkout timeouts',
            'ONNX disables accuracy gains above 0.01',
            'P99 latency only applies during offline batch scoring',
            'MLflow refuses to log AUC without latency',
          ],
          correctIndex: 0,
          explanation:
            'Production promotion is always multi-objective: predictive lift cannot come at the cost of violating serving SLAs or slice safety floors.',
        },
        {
          id: 'mlops-12-q2',
          question: 'Which four telemetry fields on every live prediction event allow end-to-end debugging across training, serving, and delayed outcome joins?',
          options: [
            'CPU fan speed, git branch name, password hash, and random seed',
            '`prediction_id`, `model_version`, `feature_hash` (or logged feature vector), and `latency_ms`',
            'Only the HTTP status code',
            'Training dataset file size and number of epochs',
          ],
          correctIndex: 1,
          explanation:
            'Correlating `prediction_id` with `model_version`, input features, and latency makes delayed label joins, drift audits, and rollback investigations lossless.',
        },
      ],
      lab: {
        slug: 'mlops',
        lessonNumber: 12,
        chapterIntro:
          'Unite point-in-time features, data contracts, MLflow lineage, ONNX canary serving, and PSI-driven retraining into one resilient closed-loop platform.',
        flowTitle: 'Closed-Loop Production MLOps Architecture',
        flowStages: [
          { label: 'Point-in-Time Features', detail: 'Serve unified features from warehouse + Redis online store.', example: 'Zero train-serve skew' },
          { label: 'Contract & Train (CT)', detail: 'Validate batch quality, train challenger, log MLflow lineage.', example: 'models:/churn@challenger' },
          { label: 'Shadow & Canary Serve', detail: 'Run ONNX container through parity, SLA, and canary gates.', example: '5% -> 25% -> 100%' },
          { label: 'Drift & Outcome Loop', detail: 'Monitor PSI + delayed `prediction_id` labels to re-trigger CT.', example: 'PSI > 0.25 -> retrain' },
        ],
        mistakeHunt: {
          prompt: 'Spot the missing safeguard in this automated Continuous Training workflow:',
          badCode: `if drift_monitor.psi > 0.25:
    new_model = train_pipeline(latest_30d_df)
    mlflow.register_model(new_model, "churn_prod")
    deploy_100_percent("churn_prod:latest")`,
          options: [
            'drift_monitor.psi cannot exceed 0.25',
            'It skips data contracts, champion-vs-challenger evaluation, latency SLA checks, and canary rollout before 100% deploy',
            'mlflow.register_model cannot be called inside an if block',
            'train_pipeline must run before checking PSI',
          ],
          correctIndex: 1,
          fixCode: `if drift_monitor.psi > 0.25:
    validate_data_contract(latest_df)
    challenger = train_pipeline(latest_df)
    if beats_champion(challenger, holdout_df) and passes_latency_sla(challenger):
        rollout_canary(challenger, initial_pct=5)`,
          explanation:
            'Auto-promoting every retrained artifact straight to 100% traffic without contracts, holdout beating, and canary checks turns localized data glitches into full production outages.',
        },
        tradeoff: {
          antiPattern: 'Automated blind retraining that overwrites production with no evaluation or canary gates.',
          bestPractice: 'Trigger CT on validated drift/decay, require challenger > champion on matured holdout + SLA, and ramp progressively via canary.',
          interviewAnswer:
            'Great MLOps is not about deploying daily—it is about guaranteeing every model change is reproducible, observable, and safely reversible in seconds.',
          productionTip:
            'Keep the previous `@champion` container warm or cached in your registry so rollback is an instant pointer flip rather than a 10-minute cold rebuild.',
        },
      },
    },
  },
  'llms-local-finetuning': {
    1: {
      chapterIntro:
        'Fine-tuning is an investment in behavior, tone, strict formatting, and distillation—not a database for fast-changing facts. Run the break-even math against frontier API prompting and RAG before provisioning a single GPU.',
      practice: {
        title: 'Fine-Tuning vs Frontier API Break-Even Calculator',
        prompt:
          'Implement `finetune_breakeven_analysis(reqs_per_day, avg_tokens, api_price_per_1m, gpu_hourly_cost, setup_cost)`: compute `monthly_api_cost = round(reqs_per_day * 30 * (avg_tokens / 1_000_000) * api_price_per_1m, 2)`, `monthly_gpu_cost = round(24 * 30 * gpu_hourly_cost, 2)`, `monthly_savings = round(monthly_api_cost - monthly_gpu_cost, 2)`, and `payback_months = round(setup_cost / monthly_savings, 2)` if `monthly_savings > 0` else `None`/`null`. Return `{ "monthly_api_cost": ..., "monthly_gpu_cost": ..., "monthly_savings": ..., "payback_months": ... }`.',
        example:
          'finetune_breakeven_analysis(50000, 1500, 3.0, 1.5, 1800) -> {"monthly_api_cost": 6750, "monthly_gpu_cost": 1080, "monthly_savings": 5670, "payback_months": 0.32}',
        fn: { py: 'finetune_breakeven_analysis', js: 'finetuneBreakevenAnalysis' },
        starter: {
          py: 'def finetune_breakeven_analysis(reqs_per_day, avg_tokens, api_price_per_1m, gpu_hourly_cost, setup_cost):\n    # return dict with keys: monthly_api_cost, monthly_gpu_cost, monthly_savings, payback_months\n    pass\n',
          js: 'function finetuneBreakevenAnalysis(reqsPerDay, avgTokens, apiPricePer1m, gpuHourlyCost, setupCost) {\n  // return object with keys: monthly_api_cost, monthly_gpu_cost, monthly_savings, payback_months\n  \n}\n',
        },
        solution: {
          py: `def finetune_breakeven_analysis(reqs_per_day, avg_tokens, api_price_per_1m, gpu_hourly_cost, setup_cost):
    def r2(x):
        v = round(x, 2)
        return 0.0 if v == 0 else v
    api_cost = r2(reqs_per_day * 30 * (avg_tokens / 1_000_000.0) * api_price_per_1m)
    gpu_cost = r2(24 * 30 * gpu_hourly_cost)
    savings = r2(api_cost - gpu_cost)
    payback = r2(setup_cost / savings) if savings > 0 else None
    return {
        "monthly_api_cost": api_cost,
        "monthly_gpu_cost": gpu_cost,
        "monthly_savings": savings,
        "payback_months": payback,
    }
`,
          js: `function finetuneBreakevenAnalysis(reqsPerDay, avgTokens, apiPricePer1m, gpuHourlyCost, setupCost) {
  const r2 = (x) => {
    const v = Math.round(x * 100) / 100;
    return v === 0 ? 0 : v;
  };
  const monthly_api_cost = r2(reqsPerDay * 30 * (avgTokens / 1000000) * apiPricePer1m);
  const monthly_gpu_cost = r2(24 * 30 * gpuHourlyCost);
  const monthly_savings = r2(monthly_api_cost - monthly_gpu_cost);
  const payback_months = monthly_savings > 0 ? r2(setupCost / monthly_savings) : null;
  return {
    monthly_api_cost,
    monthly_gpu_cost,
    monthly_savings,
    payback_months,
  };
}
`,
        },
        tests: [
          {
            input: [50000, 1500, 3.0, 1.5, 1800],
            expected: { monthly_api_cost: 6750, monthly_gpu_cost: 1080, monthly_savings: 5670, payback_months: 0.32 },
          },
          {
            input: [1000, 1000, 2.0, 1.5, 500],
            expected: { monthly_api_cost: 60, monthly_gpu_cost: 1080, monthly_savings: -1020, payback_months: null },
          },
          {
            input: [20000, 2000, 2.5, 1.0, 2280],
            expected: { monthly_api_cost: 3000, monthly_gpu_cost: 720, monthly_savings: 2280, payback_months: 1 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-1-q1',
          question: 'Which problem is best solved by RAG rather than fine-tuning?',
          options: [
            'Teaching an 8B model to emit concise custom DSL syntax',
            'Answering questions over daily-updated internal support docs and pricing tables',
            'Reducing output verbosity and prompt token overhead',
            'Distilling a 70B teacher style into an 8B student',
          ],
          correctIndex: 1,
          explanation:
            'Fine-tuning bakes static patterns into weights; mutable facts, permissions, and fresh documents belong in RAG retrieval context.',
        },
        {
          id: 'llmft-1-q2',
          question: 'When does distilling a frontier prompt into a self-hosted 8B fine-tuned model make strong economic sense?',
          options: [
            'At 50 requests/day with no accuracy benchmark',
            'At high steady token volume where dedicated GPU rental is much cheaper than per-token API spend and a strong prompted baseline already proved task feasibility',
            'Before collecting any evaluation examples',
            'Only when prompts are under 10 tokens',
          ],
          correctIndex: 1,
          explanation:
            'Self-hosting has fixed hourly GPU cost; high volume + strict latency/format goals + an established frontier baseline make distillation pay back fast.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 1,
        chapterIntro:
          'Choose between prompting, RAG, and fine-tuning using knowledge mutability, latency targets, and monthly unit economics.',
        flowTitle: 'Prompt vs RAG vs Fine-Tune Decision Gate',
        flowStages: [
          { label: 'Frontier Baseline', detail: 'Prove task accuracy first with few-shot prompting.', example: 'GPT-4o / Claude baseline' },
          { label: 'Diagnose Failure', detail: 'Separate missing facts (RAG) from style/format/latency (FT).', example: 'Need 4x lower TTFT' },
          { label: 'Run Cost Math', detail: 'Compare monthly API token spend vs 24/7 GPU + setup.', example: 'Payback < 2 months' },
          { label: 'Distill or Hybrid', detail: 'Fine-tune 8B student + keep RAG for mutable facts.', example: 'RAG + Fine-tuned 8B' },
        ],
        mistakeHunt: {
          prompt: 'Spot the flawed justification for fine-tuning in this architecture memo:',
          badCode: `goal: "Make our support bot always cite today's live outage banner and refund policy."
plan: "Fine-tune Llama-3-8B every night on yesterday's status page text so we don't need RAG."`,
          options: [
            'Llama-3-8B cannot be fine-tuned on text',
            'Fine-tuning cannot reliably inject fast-changing real-time facts and lacks deterministic citations—RAG is the right tool',
            'Nightly fine-tuning runs too fast',
            'Status pages must be converted to SQL first',
          ],
          correctIndex: 1,
          fixCode: `goal: "Make our support bot always cite today's live outage banner and refund policy."
plan: "Retrieve live policy/outage chunks via RAG; optionally fine-tune 8B to follow citation format strictly."`,
          explanation:
            'Models hallucinate when asked to recall freshly updated facts from weights alone; RAG injects authoritative live context cleanly.',
        },
        tradeoff: {
          antiPattern: 'Fine-tuning a model on day 1 before benchmarking a strong prompted baseline or building an eval set.',
          bestPractice: 'Use frontier prompting to establish the quality ceiling and collect clean traces, then distill into a fine-tuned 8B model if volume or latency justifies it.',
          interviewAnswer:
            'Prompting explores feasibility fast, RAG grounds dynamic knowledge with citations, and fine-tuning locks in behavior, schema reliability, and small-model unit economics.',
          productionTip:
            'Notice fine-tuning also shrinks system prompts—moving 2,000 tokens of few-shot instructions into adapter weights cuts every request’s prefill cost and TTFT.',
        },
      },
    },
    2: {
      chapterIntro:
        'Before renting an A100 or launching QLoRA on a 24 GB card, compute exact VRAM across base weights, trainable AdamW optimizer states, and batch KV caches. Guessing batch sizes without memory math causes instant OOM crashes.',
      practice: {
        title: 'LLM Training Weights, AdamW & KV-Cache VRAM Estimator',
        prompt:
          'Implement `estimate_training_and_kv_vram(params_b, bits, trainable_pct, num_layers, kv_heads, head_dim, seq_len, batch_size)`: compute `base_weights_gb = params_b * (bits / 8)`, `trainable_params_b = params_b * (trainable_pct / 100)`, `adamw_states_gb = trainable_params_b * 12` (2B grad + 2B param + 8B Adam m/v), and `kv_cache_gb = (2 * num_layers * kv_heads * head_dim * seq_len * batch_size * 2) / 1_000_000_000` (FP16 K+V = 2 tensors * 2 bytes). Compute `total_gb = base_weights_gb + adamw_states_gb + kv_cache_gb`. Return `{ "base_weights_gb": ..., "adamw_states_gb": ..., "kv_cache_gb": ..., "total_gb": ... }` rounded to 4 decimals.',
        example:
          'estimate_training_and_kv_vram(8.0, 4, 1.0, 32, 8, 128, 2048, 4) -> {"base_weights_gb": 4, "adamw_states_gb": 0.96, "kv_cache_gb": 1.0737, "total_gb": 6.0337}',
        fn: { py: 'estimate_training_and_kv_vram', js: 'estimateTrainingAndKvVram' },
        starter: {
          py: 'def estimate_training_and_kv_vram(params_b, bits, trainable_pct, num_layers, kv_heads, head_dim, seq_len, batch_size):\n    # return dict with keys: base_weights_gb, adamw_states_gb, kv_cache_gb, total_gb\n    pass\n',
          js: 'function estimateTrainingAndKvVram(paramsB, bits, trainablePct, numLayers, kvHeads, headDim, seqLen, batchSize) {\n  // return object with keys: base_weights_gb, adamw_states_gb, kv_cache_gb, total_gb\n  \n}\n',
        },
        solution: {
          py: `def estimate_training_and_kv_vram(params_b, bits, trainable_pct, num_layers, kv_heads, head_dim, seq_len, batch_size):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    base_gb = params_b * (bits / 8.0)
    trainable_b = params_b * (trainable_pct / 100.0)
    adamw_gb = trainable_b * 12.0
    kv_gb = (2 * num_layers * kv_heads * head_dim * seq_len * batch_size * 2) / 1_000_000_000.0
    total_gb = base_gb + adamw_gb + kv_gb
    return {
        "base_weights_gb": r4(base_gb),
        "adamw_states_gb": r4(adamw_gb),
        "kv_cache_gb": r4(kv_gb),
        "total_gb": r4(total_gb),
    }
`,
          js: `function estimateTrainingAndKvVram(paramsB, bits, trainablePct, numLayers, kvHeads, headDim, seqLen, batchSize) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const base_gb = paramsB * (bits / 8);
  const trainable_b = paramsB * (trainablePct / 100);
  const adamw_gb = trainable_b * 12;
  const kv_gb = (2 * numLayers * kvHeads * headDim * seqLen * batchSize * 2) / 1000000000;
  const total_gb = base_gb + adamw_gb + kv_gb;
  return {
    base_weights_gb: r4(base_gb),
    adamw_states_gb: r4(adamw_gb),
    kv_cache_gb: r4(kv_gb),
    total_gb: r4(total_gb),
  };
}
`,
        },
        tests: [
          {
            input: [8.0, 4, 1.0, 32, 8, 128, 2048, 4],
            expected: { base_weights_gb: 4, adamw_states_gb: 0.96, kv_cache_gb: 1.0737, total_gb: 6.0337 },
          },
          {
            input: [8.0, 16, 100.0, 32, 8, 128, 2048, 1],
            expected: { base_weights_gb: 16, adamw_states_gb: 96, kv_cache_gb: 0.2684, total_gb: 112.2684 },
          },
          {
            input: [7.0, 8, 2.0, 32, 4, 128, 4096, 2],
            expected: { base_weights_gb: 7, adamw_states_gb: 1.68, kv_cache_gb: 0.5369, total_gb: 9.2169 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-2-q1',
          question: 'Why does full-parameter fine-tuning of an 8B FP16 model fail on a 40 GB GPU even though 8B weights only take 16 GB?',
          options: [
            'Gradients, FP32 master weights, AdamW first/second moments, and activations add >95 GB on top of base weights',
            'PyTorch reserves 30 GB for Python dictionaries',
            'FP16 weights double in size during matrix multiplication',
            'KV cache is larger than 40 GB for 1 token',
          ],
          correctIndex: 0,
          explanation:
            'Full AdamW mixed-precision training stores weights, gradients, FP32 master copies, and two FP32 optimizer moments—roughly 14-16 bytes per trainable parameter plus activations.',
        },
        {
          id: 'llmft-2-q2',
          question: 'How does Grouped-Query Attention (GQA, e.g., 8 KV heads vs 32 Q heads) save GPU memory at inference?',
          options: [
            'It removes the MLP layers',
            'It reduces the KV-cache tensor size by 4x across sequence length and batch size',
            'It quantizes weights to 2-bit automatically',
            'It disables attention masks',
          ],
          correctIndex: 1,
          explanation:
            'Sharing K and V projections across groups of query heads shrinks `kv_heads` in the KV-cache formula, fitting much larger batches and longer contexts in VRAM.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 2,
        chapterIntro:
          'Master GPU memory accounting across base weights, optimizer states, activations, and KV cache so every training and serving job fits cleanly.',
        flowTitle: 'GPU VRAM Budgeting Breakdown',
        flowStages: [
          { label: 'Base Weights', detail: 'Compute `params_b * (bits / 8)` (16 GB FP16 vs 4 GB 4-bit).', example: '8B @ 4-bit = 4 GB' },
          { label: 'Optimizer States', detail: 'Size AdamW states strictly on trainable LoRA/full params.', example: '1% LoRA = ~1 GB' },
          { label: 'Activation / Grad Checkpt', detail: 'Enable gradient checkpointing + micro-batching to cap activations.', example: 'micro_bs=2, accum=8' },
          { label: 'KV Cache Headroom', detail: 'Reserve VRAM for sequence length x concurrency during serving.', example: 'GQA 8 KV heads' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this single-GPU 24 GB training run OOMs on step 1:',
          badCode: `model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B", torch_dtype=torch.bfloat16)
# Full fine-tuning with AdamW, seq_len=4096, batch_size=8, no gradient checkpointing on 24GB RTX 4090!
trainer = Trainer(model=model, args=TrainingArguments(per_device_train_batch_size=8))`,
          options: [
            'Llama-3.1-8B cannot load in bfloat16',
            'Full BF16 weights + AdamW states + batch=8 activations require >120 GB VRAM on a 24 GB card',
            'per_device_train_batch_size must be odd',
            'Trainer requires seq_len=512',
          ],
          correctIndex: 1,
          fixCode: `# Load 4-bit NF4 QLoRA + gradient checkpointing + micro_batch=2, grad_accum=4
# Base ~4.5 GB + LoRA AdamW ~0.8 GB + checkpointed activations -> comfortably < 16 GB VRAM`,
          explanation:
            'Full fine-tuning an 8B model demands multi-GPU 80 GB nodes; QLoRA shrinks base weights 4x and optimizer states ~50x, fitting easily inside 24 GB.',
        },
        tradeoff: {
          antiPattern: 'Renting oversized multi-GPU clusters blindly or guessing `batch_size` by trial-and-error OOMs.',
          bestPractice: 'Budget `weights + optimizer + activations + KV` upfront; use QLoRA + gradient checkpointing + gradient accumulation on single GPUs.',
          interviewAnswer:
            'Gradient checkpointing discards intermediate activations during the forward pass and recomputes them on the fly during backward (~30% extra compute), slashing activation memory from O(L) to O(sqrt(L)).',
          productionTip:
            'Always keep 15-20% VRAM headroom for CUDA allocator fragmentation and occasional maximum-length packed sequences.',
        },
      },
    },
    3: {
      chapterIntro:
        'A fine-tuned model is only as clean as its training corpus. Curating 1,000 deduplicated, leak-free ChatML examples beats 50,000 noisy scrapes—and masking loss on user prompts ensures you only train assistant behavior.',
      practice: {
        title: 'ChatML Formatter, Deduplicator & Leakage Guard',
        prompt:
          'Implement `curate_chatml_dataset(records, eval_prompts)`: given `records` (`[{ "system": str, "user": str, "assistant": str }]`) and `eval_prompts` (list of held-out user prompt strings), normalize prompts via `" ".join(s.strip().lower().split())` (JS: `s.trim().toLowerCase().replace(/\\s+/g, " ")`). Let `eval_set` be the set of normalized `eval_prompts`. Iterate through `records`: (1) if `user.strip() == ""` or `assistant.strip() == ""`, increment `dropped_empty`; (2) else if normalized `user` is in `eval_set`, increment `dropped_leakage`; (3) else if normalized `user` was already kept, increment `dropped_dupes`; (4) else keep as `{ "messages": [{ "role": "system", "content": system.strip() }, { "role": "user", "content": user.strip() }, { "role": "assistant", "content": assistant.strip() }] }`. Return `{ "kept": [...], "dropped_empty": int, "dropped_leakage": int, "dropped_dupes": int }`.',
        example:
          'curate_chatml_dataset([{"system":"Be brief.","user":"Hi","assistant":"Hello!"},{"system":"Be brief.","user":" hi ","assistant":"Dup"}], ["secret"]) -> {"kept":[{"messages":[{"role":"system","content":"Be brief."},{"role":"user","content":"Hi"},{"role":"assistant","content":"Hello!"}]}],"dropped_empty":0,"dropped_leakage":0,"dropped_dupes":1}',
        fn: { py: 'curate_chatml_dataset', js: 'curateChatmlDataset' },
        starter: {
          py: 'def curate_chatml_dataset(records, eval_prompts):\n    # return dict with keys: kept, dropped_empty, dropped_leakage, dropped_dupes\n    pass\n',
          js: 'function curateChatmlDataset(records, evalPrompts) {\n  // return object with keys: kept, dropped_empty, dropped_leakage, dropped_dupes\n  \n}\n',
        },
        solution: {
          py: `def curate_chatml_dataset(records, eval_prompts):
    def norm(s):
        return " ".join(s.strip().lower().split())
    eval_set = {norm(p) for p in eval_prompts}
    seen = set()
    kept = []
    dropped_empty = 0
    dropped_leakage = 0
    dropped_dupes = 0
    for r in records:
        u = r["user"].strip()
        a = r["assistant"].strip()
        sys_txt = r["system"].strip()
        if not u or not a:
            dropped_empty += 1
            continue
        nu = norm(u)
        if nu in eval_set:
            dropped_leakage += 1
            continue
        if nu in seen:
            dropped_dupes += 1
            continue
        seen.add(nu)
        kept.append({
            "messages": [
                {"role": "system", "content": sys_txt},
                {"role": "user", "content": u},
                {"role": "assistant", "content": a},
            ]
        })
    return {
        "kept": kept,
        "dropped_empty": dropped_empty,
        "dropped_leakage": dropped_leakage,
        "dropped_dupes": dropped_dupes,
    }
`,
          js: `function curateChatmlDataset(records, evalPrompts) {
  const norm = (s) => s.trim().toLowerCase().replace(/\\s+/g, ' ');
  const evalSet = new Set(evalPrompts.map(norm));
  const seen = new Set();
  const kept = [];
  let dropped_empty = 0;
  let dropped_leakage = 0;
  let dropped_dupes = 0;
  for (const r of records) {
    const u = r.user.trim();
    const a = r.assistant.trim();
    const sysTxt = r.system.trim();
    if (!u || !a) {
      dropped_empty++;
      continue;
    }
    const nu = norm(u);
    if (evalSet.has(nu)) {
      dropped_leakage++;
      continue;
    }
    if (seen.has(nu)) {
      dropped_dupes++;
      continue;
    }
    seen.add(nu);
    kept.push({
      messages: [
        { role: 'system', content: sysTxt },
        { role: 'user', content: u },
        { role: 'assistant', content: a },
      ],
    });
  }
  return {
    kept,
    dropped_empty,
    dropped_leakage,
    dropped_dupes,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { system: 'Be brief.', user: 'Hi', assistant: 'Hello!' },
                { system: 'Be brief.', user: ' hi ', assistant: 'Dup' },
              ],
              ['secret'],
            ],
            expected: {
              kept: [
                {
                  messages: [
                    { role: 'system', content: 'Be brief.' },
                    { role: 'user', content: 'Hi' },
                    { role: 'assistant', content: 'Hello!' },
                  ],
                },
              ],
              dropped_empty: 0,
              dropped_leakage: 0,
              dropped_dupes: 1,
            },
          },
          {
            input: [
              [
                { system: 'Sys', user: '  ', assistant: 'Ans' },
                { system: 'Sys', user: 'Reset  Password', assistant: 'Click link' },
              ],
              ['reset password'],
            ],
            expected: { kept: [], dropped_empty: 1, dropped_leakage: 1, dropped_dupes: 0 },
          },
          {
            input: [
              [{ system: 'S', user: 'Q1', assistant: '' }],
              [],
            ],
            expected: { kept: [], dropped_empty: 1, dropped_leakage: 0, dropped_dupes: 0 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-3-q1',
          question: 'Why apply assistant-only loss masking (setting label tokens of system/user turns to `-100`) during SFT?',
          options: [
            'So the model spends gradient updates predicting assistant replies rather than memorizing user prompts',
            'Because PyTorch cannot compute loss on system messages',
            'To double sequence length',
            'To disable special EOS tokens',
          ],
          correctIndex: 0,
          explanation:
            'Assistant-only completion masking focuses gradient updates strictly on the target assistant completion and stops the model from wasting capacity modeling prompt text.',
        },
        {
          id: 'llmft-3-q2',
          question: 'What goes wrong if you hand-format prompts with Llama-2 `[INST]` tags when fine-tuning a Qwen-2.5 ChatML model?',
          options: [
            'Nothing, all LLMs share identical special tokens',
            'Tokenization mismatch against pretrained special tokens (`<|im_start|>`, `<|im_end|>`) causes degraded instruction following and missing stop tokens',
            'llama.cpp refuses to load the file',
            'VRAM usage drops to zero',
          ],
          correctIndex: 1,
          explanation:
            'Always render messages using the exact base model `tokenizer.apply_chat_template` so special turn delimiters and EOS tokens match pretraining.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 3,
        chapterIntro:
          'Clean ChatML formatting, deduplication, eval-leakage filtering, and assistant-only loss masking decide fine-tuning quality far more than raw row count.',
        flowTitle: 'High-Signal SFT Data Curation Pipeline',
        flowStages: [
          { label: 'Validate Turns', detail: 'Drop empty, truncated, or schema-invalid conversations.', example: 'len(assistant) > 0' },
          { label: 'Dedupe & Anti-Leak', detail: 'Remove near-duplicates and holdout eval prompt overlaps.', example: 'MinHash / normalized match' },
          { label: 'Apply Chat Template', detail: 'Format via `tokenizer.apply_chat_template(msgs)`.', example: '<|im_start|>assistant' },
          { label: 'Mask Prompt Loss', detail: 'Compute cross-entropy only on assistant response tokens.', example: 'DataCollatorForCompletionOnlyLM' },
        ],
        mistakeHunt: {
          prompt: 'Spot the formatting bug in this SFT dataset preparation snippet:',
          badCode: `def format_example(row):
    return f"### Human: {row['user']}\\n### Bot: {row['assistant']}"
# Fine-tuning Qwen2.5-7B-Instruct without EOS or model chat template!`,
          options: [
            'Python f-strings cannot interpolate dict keys',
            'Custom ### prefixes without the base model chat template and EOS token cause endless generation and weak instruction adherence',
            'Qwen2.5 only accepts YAML prompts',
            'row["assistant"] must be uppercase',
          ],
          correctIndex: 1,
          fixCode: `def format_example(row, tokenizer):
    msgs = [{"role": "user", "content": row["user"]}, {"role": "assistant", "content": row["assistant"]}]
    return tokenizer.apply_chat_template(msgs, tokenize=False)`,
          explanation:
            'Instruct checkpoints were post-trained on exact chat template tokens (`<|im_start|>`, `<|im_end|>`); using `apply_chat_template` preserves stop tokens cleanly.',
        },
        tradeoff: {
          antiPattern: 'Dumping 100k uncleaned web scrapes with duplicated prompts and custom prompt wrappers into SFT.',
          bestPractice: 'Curate 1k-5k verified, deduplicated, leak-checked ChatML records rendered with the base tokenizer chat template.',
          interviewAnswer:
            'Data quality beats quantity in SFT: a small set of diverse, verified examples aligns format and reasoning without eroding general capabilities ("catastrophic forgetting").',
          productionTip:
            'Inspect 20 decoded token IDs right before training starts (`tokenizer.decode(batch["input_ids"][0])`) and verify `-100` labels align to the exact start of assistant tokens.',
        },
      },
    },
    4: {
      chapterIntro:
        'Local runners like Ollama and `llama.cpp` compile GGUF quantized weights so 7B-8B models run fast on laptops and air-gapped servers behind standard OpenAI-compatible APIs.',
      practice: {
        title: 'Local GGUF Weights & Context VRAM Sizer',
        prompt:
          'Implement `size_local_gguf_model(params_b, quant_bits, context_tokens, kv_mb_per_1k, available_vram_gb)`: compute `weights_gb = params_b * (quant_bits / 8) * 1.1` (10% metadata/runtime overhead), `kv_gb = (context_tokens / 1000) * kv_mb_per_1k / 1024`, `total_gb = weights_gb + kv_gb`, and `fits_vram = total_gb <= available_vram_gb`. Return `{ "weights_gb": ..., "kv_gb": ..., "total_gb": ..., "fits_vram": bool }` with float fields rounded to 4 decimals.',
        example:
          'size_local_gguf_model(8.0, 4, 8192, 128, 8.0) -> {"weights_gb": 4.4, "kv_gb": 1.024, "total_gb": 5.424, "fits_vram": true}',
        fn: { py: 'size_local_gguf_model', js: 'sizeLocalGgufModel' },
        starter: {
          py: 'def size_local_gguf_model(params_b, quant_bits, context_tokens, kv_mb_per_1k, available_vram_gb):\n    # return dict with keys: weights_gb, kv_gb, total_gb, fits_vram\n    pass\n',
          js: 'function sizeLocalGgufModel(paramsB, quantBits, contextTokens, kvMbPer1k, availableVramGb) {\n  // return object with keys: weights_gb, kv_gb, total_gb, fits_vram\n  \n}\n',
        },
        solution: {
          py: `def size_local_gguf_model(params_b, quant_bits, context_tokens, kv_mb_per_1k, available_vram_gb):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    weights_gb = params_b * (quant_bits / 8.0) * 1.1
    kv_gb = ((context_tokens / 1000.0) * kv_mb_per_1k) / 1024.0
    total_gb = weights_gb + kv_gb
    return {
        "weights_gb": r4(weights_gb),
        "kv_gb": r4(kv_gb),
        "total_gb": r4(total_gb),
        "fits_vram": total_gb <= available_vram_gb,
    }
`,
          js: `function sizeLocalGgufModel(paramsB, quantBits, contextTokens, kvMbPer1k, availableVramGb) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const weights_gb = paramsB * (quantBits / 8) * 1.1;
  const kv_gb = ((contextTokens / 1000) * kvMbPer1k) / 1024;
  const total_gb = weights_gb + kv_gb;
  return {
    weights_gb: r4(weights_gb),
    kv_gb: r4(kv_gb),
    total_gb: r4(total_gb),
    fits_vram: total_gb <= availableVramGb,
  };
}
`,
        },
        tests: [
          {
            input: [8.0, 4, 8192, 128, 8.0],
            expected: { weights_gb: 4.4, kv_gb: 1.024, total_gb: 5.424, fits_vram: true },
          },
          {
            input: [8.0, 8, 32768, 128, 10.0],
            expected: { weights_gb: 8.8, kv_gb: 4.096, total_gb: 12.896, fits_vram: false },
          },
          {
            input: [3.0, 4, 4096, 64, 4.0],
            expected: { weights_gb: 1.65, kv_gb: 0.256, total_gb: 1.906, fits_vram: true },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-4-q1',
          question: 'Why is `Q4_K_M` the most widely used GGUF quantization preset for local 7B-8B inference?',
          options: [
            'It uses 16 bits per weight',
            'It keeps sensitive attention/output layers at higher bits while shrinking most weights to ~4.5 bits/param for near-FP16 quality',
            'It runs only on TPUs',
            'It removes the need for KV cache',
          ],
          correctIndex: 1,
          explanation:
            'K-quant mixed precision (`Q4_K_M`) allocates slightly more bits to critical layers, preserving reasoning quality while fitting comfortably in 6-8 GB RAM/VRAM.',
        },
        {
          id: 'llmft-4-q2',
          question: 'Why point your Python OpenAI SDK at `http://localhost:11434/v1` when prototyping with Ollama?',
          options: [
            'Because Ollama requires an OpenAI billing account',
            'Using the OpenAI-compatible interface lets your app swap seamlessly between local Ollama, vLLM, and cloud APIs via config alone',
            'It forces the model to run in FP32',
            'It bypasses context length limits',
          ],
          correctIndex: 1,
          explanation:
            'Standardizing on the OpenAI Chat Completions schema keeps application code clean and portable across local dev and production GPU endpoints.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 4,
        chapterIntro:
          'Quantized GGUF execution via Ollama and `llama.cpp` enables zero-cost local prototyping, offline testing, and provider-agnostic SDK wiring.',
        flowTitle: 'Local GGUF Serving & Sizing Flow',
        flowStages: [
          { label: 'Pick GGUF Quant', detail: 'Choose `Q4_K_M` or `Q5_K_M` for quality-per-GB sweet spot.', example: 'qwen2.5:7b-instruct-q4_K_M' },
          { label: 'Size Context KV', detail: 'Set `num_ctx` to fit VRAM without spilling layers to slow CPU RAM.', example: 'num_ctx=8192' },
          { label: 'Bind OpenAI API', detail: 'Route `OpenAI(base_url="http://localhost:11434/v1")` in app.', example: 'Zero code lock-in' },
          { label: 'Check Eval Rate', detail: 'Measure `tokens/s` and verify 100% GPU layer offload.', example: '65 tok/s on 8GB GPU' },
        ],
        mistakeHunt: {
          prompt: 'Spot why local inference suddenly slowed from 55 tok/s to 4 tok/s:',
          badCode: `# User sets massive 65536 context window on an 8 GB GPU running a 5.2 GB Q4_K_M model:
ollama run qwen2.5:7b --num_ctx 65536`,
          options: [
            'Qwen2.5 cannot process more than 100 tokens',
            'The expanded KV cache pushed total memory past 8 GB, silently spilling layers to slow system RAM/CPU',
            'Ollama limits speed to 4 tok/s above 1024 context',
            'Q4_K_M disables GPU acceleration',
          ],
          correctIndex: 1,
          fixCode: `# Keep context budget aligned with VRAM (e.g. num_ctx=8192 -> ~5.5 GB total < 8 GB)
# Verify 100% GPU layers loaded via \`ollama ps\``,
          explanation:
            'In `llama.cpp`/Ollama, exceeding GPU VRAM triggers partial CPU offload over PCIe, collapsing generation speed by 10x.',
        },
        tradeoff: {
          antiPattern: 'Using `llama.cpp`/Ollama as a high-concurrency multi-user production server.',
          bestPractice: 'Use Ollama/`llama.cpp` for local dev, edge/single-user apps, and CPU/Mac inference; switch to vLLM for concurrent multi-user GPU serving.',
          interviewAnswer:
            'GGUF is optimized for single-stream latency on consumer GPUs/CPUs/Apple Silicon, whereas vLLM PagedAttention + continuous batching maximizes GPU throughput under concurrent traffic.',
          productionTip:
            'Always run `ollama ps` during local benchmarking to verify `100% GPU` offload—even 2 spilled layers bottleneck decode over PCIe.',
        },
      },
    },
    5: {
      chapterIntro:
        'LoRA freezes the billion-parameter base model and learns tiny rank-`r` low-rank delta matrices `B * A` scaled by `alpha / r`. Combining 4-bit NormalFloat (`NF4`) quantized base weights with BF16 adapters lets QLoRA fine-tune 8B+ models on a single GPU.',
      practice: {
        title: 'LoRA Trainable Parameter, Scaling & Adapter Size Calculator',
        prompt:
          'Implement `compute_lora_budget(hidden_dim, num_layers, num_targets_per_layer, rank, alpha)`: assuming square projections `(hidden_dim x hidden_dim)`, each adapted module adds `A (hidden_dim x rank)` + `B (rank x hidden_dim)` = `2 * hidden_dim * rank` trainable params. Compute `trainable_params = num_layers * num_targets_per_layer * 2 * hidden_dim * rank`, `scaling = round(alpha / rank, 4)`, and `adapter_fp16_mb = round((trainable_params * 2) / 1048576, 4)` (1048576 = 1024^2). Return `{ "trainable_params": int, "scaling": float, "adapter_fp16_mb": float }`.',
        example:
          'compute_lora_budget(4096, 32, 7, 16, 32) -> {"trainable_params": 29360128, "scaling": 2, "adapter_fp16_mb": 56}',
        fn: { py: 'compute_lora_budget', js: 'computeLoraBudget' },
        starter: {
          py: 'def compute_lora_budget(hidden_dim, num_layers, num_targets_per_layer, rank, alpha):\n    # return dict with keys: trainable_params, scaling, adapter_fp16_mb\n    pass\n',
          js: 'function computeLoraBudget(hiddenDim, numLayers, numTargetsPerLayer, rank, alpha) {\n  // return object with keys: trainable_params, scaling, adapter_fp16_mb\n  \n}\n',
        },
        solution: {
          py: `def compute_lora_budget(hidden_dim, num_layers, num_targets_per_layer, rank, alpha):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    trainable = num_layers * num_targets_per_layer * 2 * hidden_dim * rank
    scaling = r4(alpha / rank)
    mb = r4((trainable * 2) / 1048576.0)
    return {
        "trainable_params": trainable,
        "scaling": scaling,
        "adapter_fp16_mb": mb,
    }
`,
          js: `function computeLoraBudget(hiddenDim, numLayers, numTargetsPerLayer, rank, alpha) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const trainable_params = numLayers * numTargetsPerLayer * 2 * hiddenDim * rank;
  const scaling = r4(alpha / rank);
  const adapter_fp16_mb = r4((trainable_params * 2) / 1048576);
  return {
    trainable_params,
    scaling,
    adapter_fp16_mb,
  };
}
`,
        },
        tests: [
          {
            input: [4096, 32, 7, 16, 32],
            expected: { trainable_params: 29360128, scaling: 2, adapter_fp16_mb: 56 },
          },
          {
            input: [4096, 32, 2, 8, 16],
            expected: { trainable_params: 4194304, scaling: 2, adapter_fp16_mb: 8 },
          },
          {
            input: [2048, 24, 4, 32, 32],
            expected: { trainable_params: 12582912, scaling: 1, adapter_fp16_mb: 24 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-5-q1',
          question: 'Why does QLoRA paper recommend targeting ALL linear layers (`q,k,v,o,gate,up,down_proj`) instead of only `q_proj` and `v_proj`?',
          options: [
            'Targeting all linear projections matches full-fine-tuning task accuracy much more closely than attention-only LoRA',
            'MLP layers cannot run in 4-bit without LoRA adapters',
            'Targeting q_proj alone causes NaN loss',
            'It cuts training parameter count in half',
          ],
          correctIndex: 0,
          explanation:
            'Empirical QLoRA ablations show adapting both attention and MLP linear projections (`gate/up/down_proj`) is far more impactful than cranking rank `r` on `q/v` alone.',
        },
        {
          id: 'llmft-5-q2',
          question: 'How is the LoRA delta matrix `B * A` initialized at step 0, and why?',
          options: [
            'Both `A` and `B` initialized to ones so weights double immediately',
            '`A` uses Gaussian/Kaiming init and `B` is initialized to zeros so `B * A == 0` and step-0 predictions match the pretrained base model',
            'Both `A` and `B` initialized to zeros',
            'Copied directly from the quantized NF4 table',
          ],
          correctIndex: 1,
          explanation:
            'Zeroing `B` keeps initial model behavior untouched while nonzero `A` ensures gradients flow back cleanly from step 1.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 5,
        chapterIntro:
          'LoRA injects compact low-rank adapters into frozen base weights; QLoRA stores those frozen weights in 4-bit NF4 with double quantization to fit 8B-70B models on modest GPUs.',
        flowTitle: 'QLoRA Forward & Backward Dataflow',
        flowStages: [
          { label: 'NF4 Frozen Base', detail: 'Store base weights in 4-bit NormalFloat + double quantization.', example: 'bnb_4bit_quant_type="nf4"' },
          { label: 'Dequantize Compute', detail: 'Dequantize active layer on-the-fly to BF16 during matmul.', example: 'compute_dtype=bfloat16' },
          { label: 'Add LoRA Branch', detail: 'Compute `(alpha/r) * B(A(x))` across all 7 linear projections.', example: 'r=16, alpha=32' },
          { label: 'Update Adapters Only', detail: 'Backprop gradients only through tiny BF16 A/B weights.', example: '<2% params trainable' },
        ],
        mistakeHunt: {
          prompt: 'Spot the subtle QLoRA performance & stability mistake:',
          badCode: `bnb_config = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="fp4")
lora_config = LoraConfig(r=64, lora_alpha=16, target_modules=["q_proj", "v_proj"])`,
          options: [
            'LoraConfig does not support r=64',
            'It uses fp4 instead of nf4, skips compute_dtype=bfloat16 (defaulting to slower fp32), and adapts only q/v with alpha < r',
            'BitsAndBytesConfig cannot load in 4-bit',
            'target_modules must be a dictionary',
          ],
          correctIndex: 1,
          fixCode: `bnb_config = BitsAndBytesConfig(
    load_in_4bit=True, bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True, bnb_4bit_compute_dtype=torch.bfloat16,
)
lora_config = LoraConfig(
    r=16, lora_alpha=32,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
)`,
          explanation:
            'NF4 matches normal weight distributions better than FP4, `bfloat16` compute prevents slow FP32 upcasting, and adapting all 7 linear layers beats `r=64` on `q/v` alone.',
        },
        tradeoff: {
          antiPattern: 'Cranking LoRA rank to `r=128` on just `q_proj, v_proj` with `fp32` compute.',
          bestPractice: 'Use `r=16..32`, `alpha=2*r`, NF4 + BF16 compute, and target all attention + MLP linear projections.',
          interviewAnswer:
            'NF4 places quantization bins along quantiles of a standard normal distribution (`N(0,1)`), allocating higher precision near zero where pretrained neural weights cluster.',
          productionTip:
            'Use `paged_adamw_8bit` in QLoRA configs so occasional long-sequence spikes automatically page optimizer states to CPU RAM instead of crashing with OOM.',
        },
      },
    },
    6: {
      chapterIntro:
        'Running Supervised Fine-Tuning cleanly means packing short examples into full context windows to saturate GPU utilization, tracking eval loss every N steps, and stopping before validation perplexity climbs.',
      practice: {
        title: 'SFT Sequence Packer & Effective Batch Calculator',
        prompt:
          'Implement `pack_sft_sequences(token_lengths, max_seq_len, micro_batch, grad_accum)`: pack examples sequentially in order: maintain `current_len` of the active pack (initially 0). For each `tok` in `token_lengths`: if `tok > max_seq_len`, skip it (`dropped_too_long += 1`). Otherwise, if `current_len + tok <= max_seq_len`, add `tok` to `current_len`; else close the active pack (increment `num_packs`) and start a new pack with `current_len = tok`. After the loop, if `current_len > 0`, increment `num_packs`. Compute `packing_efficiency = round(total_packed / (num_packs * max_seq_len), 4)` (or `0.0` if `num_packs == 0`), and `effective_batch_tokens = micro_batch * grad_accum * max_seq_len`. Return `{ "num_packs": int, "dropped_too_long": int, "packing_efficiency": float, "effective_batch_tokens": int }`.',
        example:
          'pack_sft_sequences([500, 400, 600, 300], 1024, 2, 8) -> {"num_packs": 2, "dropped_too_long": 0, "packing_efficiency": 0.8789, "effective_batch_tokens": 16384}',
        fn: { py: 'pack_sft_sequences', js: 'packSftSequences' },
        starter: {
          py: 'def pack_sft_sequences(token_lengths, max_seq_len, micro_batch, grad_accum):\n    # return dict with keys: num_packs, dropped_too_long, packing_efficiency, effective_batch_tokens\n    pass\n',
          js: 'function packSftSequences(tokenLengths, maxSeqLen, microBatch, gradAccum) {\n  // return object with keys: num_packs, dropped_too_long, packing_efficiency, effective_batch_tokens\n  \n}\n',
        },
        solution: {
          py: `def pack_sft_sequences(token_lengths, max_seq_len, micro_batch, grad_accum):
    num_packs = 0
    current = 0
    total_packed = 0
    dropped = 0
    for tok in token_lengths:
        if tok > max_seq_len:
            dropped += 1
            continue
        if current + tok <= max_seq_len:
            current += tok
        else:
            if current > 0:
                num_packs += 1
            current = tok
        total_packed += tok
    if current > 0:
        num_packs += 1
    eff = round(total_packed / (num_packs * max_seq_len), 4) if num_packs > 0 else 0.0
    if eff == 0:
        eff = 0.0
    return {
        "num_packs": num_packs,
        "dropped_too_long": dropped,
        "packing_efficiency": eff,
        "effective_batch_tokens": micro_batch * grad_accum * max_seq_len,
    }
`,
          js: `function packSftSequences(tokenLengths, maxSeqLen, microBatch, gradAccum) {
  let num_packs = 0;
  let current = 0;
  let totalPacked = 0;
  let dropped_too_long = 0;
  for (const tok of tokenLengths) {
    if (tok > maxSeqLen) {
      dropped_too_long++;
      continue;
    }
    if (current + tok <= maxSeqLen) {
      current += tok;
    } else {
      if (current > 0) num_packs++;
      current = tok;
    }
    totalPacked += tok;
  }
  if (current > 0) num_packs++;
  let packing_efficiency = num_packs > 0 ? Math.round((totalPacked / (num_packs * maxSeqLen)) * 10000) / 10000 : 0;
  if (packing_efficiency === 0) packing_efficiency = 0;
  return {
    num_packs,
    dropped_too_long,
    packing_efficiency,
    effective_batch_tokens: microBatch * gradAccum * maxSeqLen,
  };
}
`,
        },
        tests: [
          {
            input: [[500, 400, 600, 300], 1024, 2, 8],
            expected: { num_packs: 2, dropped_too_long: 0, packing_efficiency: 0.8789, effective_batch_tokens: 16384 },
          },
          {
            input: [[1200, 512, 512], 1024, 4, 4],
            expected: { num_packs: 1, dropped_too_long: 1, packing_efficiency: 1, effective_batch_tokens: 16384 },
          },
          {
            input: [[2000], 1024, 1, 8],
            expected: { num_packs: 0, dropped_too_long: 1, packing_efficiency: 0, effective_batch_tokens: 8192 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-6-q1',
          question: 'Why does enabling `packing=True` in TRL `SFTTrainer` speed up fine-tuning on short 200-token instructions?',
          options: [
            'It deletes 80% of the training dataset',
            'It concatenates multiple short examples into one `max_seq_len` sequence instead of wasting GPU FLOPs on `<pad>` tokens',
            'It turns 4-bit weights into 1-bit weights',
            'It skips the backward pass',
          ],
          correctIndex: 1,
          explanation:
            'Without packing, batching a 200-token sample with a 2,000-token sample pads 1,800 wasted tokens; packing fills each block densely while isolating attention masks.',
        },
        {
          id: 'llmft-6-q2',
          question: 'During SFT, training loss drops from 1.2 to 0.18 while eval loss drops to 0.72 and then climbs to 0.95 on epoch 4. What happened?',
          options: [
            'The model is underfitting and needs 10 more epochs',
            'The model memorized training examples (overfitting) and is losing generalization; restore the earlier checkpoint',
            'Learning rate was 0',
            'Sequence packing failed',
          ],
          correctIndex: 1,
          explanation:
            'Diverging train vs eval loss signals overfitting; always save checkpoints by best eval loss (`load_best_model_at_end=True`) and keep epochs small (1-3).',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 6,
        chapterIntro:
          'Configure `SFTTrainer` / Unsloth with sequence packing, cosine LR schedules, and validation checkpoints so training converges cleanly without overfitting.',
        flowTitle: 'SFT Training & Checkpoint Selection Flow',
        flowStages: [
          { label: 'Pack Sequences', detail: 'Concatenate short chats up to `max_seq_len` with block masks.', example: 'packing=True (FA2)' },
          { label: 'Cosine LR + Warmup', detail: 'Warm up 5% steps then decay smoothly from `2e-4`.', example: 'lr_scheduler="cosine"' },
          { label: 'Track Eval Loss', detail: 'Evaluate held-out split every 50 steps to spot memorization.', example: 'eval_steps=50' },
          { label: 'Save Best Adapter', detail: 'Keep lowest-eval-loss LoRA checkpoint (~50 MB).', example: 'load_best_model_at_end' },
        ],
        mistakeHunt: {
          prompt: 'Spot the hidden bug when enabling `packing=True` on older attention kernels:',
          badCode: `# Model loaded with naive eager attention (no FlashAttention2 / sample boundary mask)
sft_args = SFTConfig(packing=True, max_seq_len=4096, num_train_epochs=10)`,
          options: [
            'max_seq_len=4096 is illegal in SFTConfig',
            'Without cross-document attention masking (FA2/SDPA packing support), packed examples attend across sample boundaries; 10 epochs also risks heavy overfitting',
            'SFTConfig cannot run for more than 1 epoch',
            'packing=True only works on CPU',
          ],
          correctIndex: 1,
          fixCode: `# Use FlashAttention2 / Unsloth packing (respects document cu_seqlens boundaries) and 2-3 epochs with eval_strategy="steps"`,
          explanation:
            'Proper sequence packing passes `position_ids` / `cu_seqlens` so sample B never attends to unrelated sample A, and 2-3 epochs prevents memorization.',
        },
        tradeoff: {
          antiPattern: 'Training blindly for 5-10 epochs without validation eval steps or sequence packing.',
          bestPractice: 'Use 1-3 epochs, `packing=True` with boundary-safe FlashAttention2/Unsloth, and checkpoint on held-out eval loss.',
          interviewAnswer:
            'In SFT, gradient accumulation simulates larger effective batch sizes (`micro_batch * grad_accum * grad_gpus`) without increasing peak activation VRAM.',
          productionTip:
            'Always save the tokenizer alongside the LoRA adapter directory if you added or modified any chat template tokens.',
        },
      },
    },
    7: {
      chapterIntro:
        'SFT teaches a model what to imitate, but cannot directly penalize unwanted mistakes. Direct Preference Optimization (DPO) trains on `(prompt, chosen, rejected)` pairs against a frozen reference policy to suppress verbosity, enforce refusals, and lock in tone.',
      practice: {
        title: 'DPO Implicit Reward Margin & Loss Calculator',
        prompt:
          'Implement `compute_dpo_step(policy_chosen_logp, policy_rejected_logp, ref_chosen_logp, ref_rejected_logp, beta)`: compute `chosen_reward = beta * (policy_chosen_logp - ref_chosen_logp)`, `rejected_reward = beta * (policy_rejected_logp - ref_rejected_logp)`, `margin = chosen_reward - rejected_reward`, and `dpo_loss = -ln(sigmoid(margin))` = `ln(1 + exp(-margin))` (computed stably: `max(0, -margin) + ln(1 + exp(-abs(margin)))`). Return `{ "chosen_reward": ..., "rejected_reward": ..., "margin": ..., "dpo_loss": ... }` rounded to 4 decimals.',
        example:
          'compute_dpo_step(-10.0, -14.0, -11.0, -12.0, 0.1) -> {"chosen_reward": 0.1, "rejected_reward": -0.2, "margin": 0.3, "dpo_loss": 0.5544}',
        fn: { py: 'compute_dpo_step', js: 'computeDpoStep' },
        starter: {
          py: 'def compute_dpo_step(policy_chosen_logp, policy_rejected_logp, ref_chosen_logp, ref_rejected_logp, beta):\n    # return dict with keys: chosen_reward, rejected_reward, margin, dpo_loss\n    pass\n',
          js: 'function computeDpoStep(policyChosenLogp, policyRejectedLogp, refChosenLogp, refRejectedLogp, beta) {\n  // return object with keys: chosen_reward, rejected_reward, margin, dpo_loss\n  \n}\n',
        },
        solution: {
          py: `import math

def compute_dpo_step(policy_chosen_logp, policy_rejected_logp, ref_chosen_logp, ref_rejected_logp, beta):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    c_rew = beta * (policy_chosen_logp - ref_chosen_logp)
    r_rew = beta * (policy_rejected_logp - ref_rejected_logp)
    margin = c_rew - r_rew
    loss = max(0.0, -margin) + math.log1p(math.exp(-abs(margin)))
    return {
        "chosen_reward": r4(c_rew),
        "rejected_reward": r4(r_rew),
        "margin": r4(margin),
        "dpo_loss": r4(loss),
    }
`,
          js: `function computeDpoStep(policyChosenLogp, policyRejectedLogp, refChosenLogp, refRejectedLogp, beta) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const cRew = beta * (policyChosenLogp - refChosenLogp);
  const rRew = beta * (policyRejectedLogp - refRejectedLogp);
  const margin = cRew - rRew;
  const loss = Math.max(0, -margin) + Math.log1p(Math.exp(-Math.abs(margin)));
  return {
    chosen_reward: r4(cRew),
    rejected_reward: r4(rRew),
    margin: r4(margin),
    dpo_loss: r4(loss),
  };
}
`,
        },
        tests: [
          {
            input: [-10.0, -14.0, -11.0, -12.0, 0.1],
            expected: { chosen_reward: 0.1, rejected_reward: -0.2, margin: 0.3, dpo_loss: 0.5544 },
          },
          {
            input: [-12.0, -12.0, -12.0, -12.0, 0.1],
            expected: { chosen_reward: 0, rejected_reward: 0, margin: 0, dpo_loss: 0.6931 },
          },
          {
            input: [-15.0, -10.0, -12.0, -12.0, 0.2],
            expected: { chosen_reward: -0.6, rejected_reward: 0.4, margin: -1, dpo_loss: 1.3133 },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-7-q1',
          question: 'Why run SFT BEFORE DPO rather than jumping straight to DPO on a raw pretrained base model?',
          options: [
            'DPO expects the reference policy to already generate valid in-domain answers so preference margins refine behavior without distribution collapse',
            'DPO requires 32-bit weights first',
            'SFTTrainer deletes rejected pairs',
            'DPO only works on image tokens',
          ],
          correctIndex: 0,
          explanation:
            'SFT moves the model onto the target domain/chat distribution; DPO then sharpens relative preferences (`chosen > rejected`) within that manifold.',
        },
        {
          id: 'llmft-7-q2',
          question: 'What happens if you use a huge SFT learning rate (`2e-4`) for DPO instead of `5e-7` to `5e-6`?',
          options: [
            'Training converges 10x faster with zero downside',
            'The policy drifts too far from the reference model, often causing reward hacking or incoherent outputs',
            'Beta becomes zero',
            'Reference model weights get overwritten',
          ],
          correctIndex: 1,
          explanation:
            'DPO needs very gentle learning rates (`1e-6` to `5e-6`) because aggressive steps collapse `chosen_reward` and degenerate into repetitive or gibberish text.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 7,
        chapterIntro:
          'DPO eliminates separate RLHF reward-model training by optimizing policy log-probabilities directly on `(prompt, chosen, rejected)` pairs.',
        flowTitle: 'SFT -> DPO Preference Alignment Flow',
        flowStages: [
          { label: 'SFT Checkpoint', detail: 'Start from domain-tuned SFT adapter as policy + frozen ref.', example: 'qwen-support-sft' },
          { label: 'Mine Hard Rejects', detail: 'Sample real mistakes from your SFT checkpoint as `rejected`.', example: 'Verbose / unsafe replies' },
          { label: 'Optimize DPO Margin', detail: 'Maximize `beta * (log_pi/ref chosen - rejected)` at low LR.', example: 'lr=5e-6, beta=0.1' },
          { label: 'Audit Refusal & Tone', detail: 'Verify chosen margin grows while `chosen_reward` stays healthy.', example: 'margin > 0, no collapse' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this DPO run collapsed into repetitive nonsense after 100 steps:',
          badCode: `dpo_args = DPOConfig(
    output_dir="./dpo_out",
    beta=0.001,
    learning_rate=3e-4,  # Same LR as SFT!
    num_train_epochs=5,
)`,
          options: [
            'DPOConfig requires output_dir in /tmp',
            'learning_rate=3e-4 with tiny beta=0.001 removes the KL anchor to the reference model and destroys generation fluency',
            'num_train_epochs=5 is too small for DPO',
            'DPO cannot use AdamW',
          ],
          correctIndex: 1,
          fixCode: `dpo_args = DPOConfig(
    output_dir="./dpo_out",
    beta=0.1,
    learning_rate=5e-6,
    num_train_epochs=1,
)`,
          explanation:
            'DPO requires ~20-50x lower learning rate than SFT (`~5e-6`) and reasonable KL regularization (`beta=0.05..0.1`) over 1 epoch.',
        },
        tradeoff: {
          antiPattern: 'Using generic public preference pairs or SFT-scale learning rates for DPO.',
          bestPractice: 'Generate `rejected` completions directly from your SFT model mistakes, keep `lr <= 5e-6`, and monitor `rewards/margins` + `rewards/chosen`.',
          interviewAnswer:
            'DPO derives a closed-form mapping from reward to optimal policy, turning RLHF’s two-stage reward-model + PPO loop into a single stable binary cross-entropy loss.',
          productionTip:
            'In PEFT LoRA, you don’t even need two full copies of the 8B model in VRAM for DPO—disable the LoRA adapter (`model.disable_adapter()`) to compute reference log-probs from the exact same base weights!',
        },
      },
    },
    8: {
      chapterIntro:
        'After QLoRA training, never merge adapters directly into 4-bit quantized weights or ship quantized exports blindly. Dequantize base weights to BF16 before `merge_and_unload()`, calibrate AWQ/FP8 cleanly, and verify task accuracy did not collapse.',
      practice: {
        title: 'Merged & Quantized Export Quality Gate',
        prompt:
          'Implement `verify_quantized_export(base_scores, merged_scores, quant_scores, max_drop)`: each list contains binary pass/fail scores (`0` or `1`) on the same benchmark suite. Compute `base_acc`, `merged_acc`, `quant_acc` (mean of each list), `quant_drop = merged_acc - quant_acc`, and `gain_over_base = quant_acc - base_acc`. Round all floats to 4 decimals. Set `release_approved = (quant_drop <= max_drop) and (gain_over_base > 0)`. Return `{ "base_acc": ..., "merged_acc": ..., "quant_acc": ..., "quant_drop": ..., "release_approved": bool }`.',
        example:
          'verify_quantized_export([0,1,0,1], [1,1,1,1], [1,1,1,0], 0.25) -> {"base_acc": 0.5, "merged_acc": 1, "quant_acc": 0.75, "quant_drop": 0.25, "release_approved": true}',
        fn: { py: 'verify_quantized_export', js: 'verifyQuantizedExport' },
        starter: {
          py: 'def verify_quantized_export(base_scores, merged_scores, quant_scores, max_drop):\n    # return dict with keys: base_acc, merged_acc, quant_acc, quant_drop, release_approved\n    pass\n',
          js: 'function verifyQuantizedExport(baseScores, mergedScores, quantScores, maxDrop) {\n  // return object with keys: base_acc, merged_acc, quant_acc, quant_drop, release_approved\n  \n}\n',
        },
        solution: {
          py: `def verify_quantized_export(base_scores, merged_scores, quant_scores, max_drop):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    b_acc = sum(base_scores) / len(base_scores)
    m_acc = sum(merged_scores) / len(merged_scores)
    q_acc = sum(quant_scores) / len(quant_scores)
    drop = m_acc - q_acc
    gain = q_acc - b_acc
    return {
        "base_acc": r4(b_acc),
        "merged_acc": r4(m_acc),
        "quant_acc": r4(q_acc),
        "quant_drop": r4(drop),
        "release_approved": (drop <= max_drop + 1e-12) and (gain > 1e-12),
    }
`,
          js: `function verifyQuantizedExport(baseScores, mergedScores, quantScores, maxDrop) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const bAcc = mean(baseScores);
  const mAcc = mean(mergedScores);
  const qAcc = mean(quantScores);
  const drop = mAcc - qAcc;
  const gain = qAcc - bAcc;
  return {
    base_acc: r4(bAcc),
    merged_acc: r4(mAcc),
    quant_acc: r4(qAcc),
    quant_drop: r4(drop),
    release_approved: drop <= maxDrop + 1e-12 && gain > 1e-12,
  };
}
`,
        },
        tests: [
          {
            input: [[0, 1, 0, 1], [1, 1, 1, 1], [1, 1, 1, 0], 0.25],
            expected: { base_acc: 0.5, merged_acc: 1, quant_acc: 0.75, quant_drop: 0.25, release_approved: true },
          },
          {
            input: [[1, 1, 0, 0], [1, 1, 1, 1], [1, 0, 0, 0], 0.1],
            expected: { base_acc: 0.5, merged_acc: 1, quant_acc: 0.25, quant_drop: 0.75, release_approved: false },
          },
          {
            input: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], 0.05],
            expected: { base_acc: 1, merged_acc: 1, quant_acc: 1, quant_drop: 0, release_approved: false },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-8-q1',
          question: 'Why must you reload the base model in BF16/FP16 before calling `merge_and_unload()` on a QLoRA adapter?',
          options: [
            'Merging BF16 LoRA deltas back into 4-bit quantized base weights introduces severe quantization rounding errors and accuracy drift',
            'PEFT refuses to load adapters onto CPU',
            'BF16 merges take 10x less disk space',
            '4-bit weights cannot run on NVIDIA GPUs',
          ],
          correctIndex: 0,
          explanation:
            'Always merge LoRA (`W + (alpha/r) * BA`) in full BF16/FP16 precision first, then re-quantize cleanly with AWQ, GPTQ, or FP8 if needed.',
        },
        {
          id: 'llmft-8-q2',
          question: 'How does AWQ (Activation-aware Weight Quantization) preserve accuracy better than naive uniform INT4 rounding?',
          options: [
            'It leaves 100% of weights in FP16',
            'It uses a small domain calibration set to identify and protect the ~1% most salient weight channels activated by large inputs',
            'It drops MLP layers during export',
            'It doubles the LoRA rank at export time',
          ],
          correctIndex: 1,
          explanation:
            'Salient weights determined from activation magnitudes carry disproportionate signal; scaling and protecting them minimizes 4-bit quantization loss.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 8,
        chapterIntro:
          'Merge adapters in BF16, calibrate AWQ/FP8 on domain samples, and gate every exported checkpoint with pre/post quantization benchmarks.',
        flowTitle: 'Adapter Merge & Quantization Export Pipeline',
        flowStages: [
          { label: 'Load BF16 Base', detail: 'Reload full-precision base weights (never 4-bit) on CPU/GPU.', example: 'torch_dtype=torch.bfloat16' },
          { label: 'Merge & Unload', detail: 'Fold `B * A * (alpha/r)` permanently into base weights.', example: 'merge_and_unload()' },
          { label: 'Calibrate AWQ/FP8', detail: 'Run 128 domain prompts through AWQ/FP8 calibrator.', example: '4-bit AWQ safetensors' },
          { label: 'Post-Quant Eval', detail: 'Compare `quant_acc` vs `merged_acc` on held-out JSON/task suite.', example: 'Drop <= 1.5% -> Ship' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this exported model degraded badly in production:',
          badCode: `model_4bit = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-7B-Instruct", load_in_4bit=True)
merged = PeftModel.from_pretrained(model_4bit, "./sft_adapter").merge_and_unload()
merged.save_pretrained("./prod_export")`,
          options: [
            'PeftModel cannot load from a relative path',
            'Merging LoRA directly into an already 4-bit loaded base model causes double-quantization rounding corruption',
            'save_pretrained requires pickle=True',
            'Qwen2.5-7B-Instruct has no LoRA layers',
          ],
          correctIndex: 1,
          fixCode: `base_bf16 = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-7B-Instruct", torch_dtype=torch.bfloat16)
merged = PeftModel.from_pretrained(base_bf16, "./sft_adapter").merge_and_unload()
merged.save_pretrained("./prod_export_bf16", safe_serialization=True)
# Then quantize ./prod_export_bf16 -> AWQ/FP8 if 4/8-bit serving is needed`,
          explanation:
            'Dequantizing back to BF16 before merging preserves exact floating-point additions; you can then quantize the merged artifact cleanly for vLLM.',
        },
        tradeoff: {
          antiPattern: 'Merging adapters directly onto 4-bit NF4 base weights or calibrating AWQ on unrelated random English text.',
          bestPractice: 'Merge in BF16, calibrate AWQ/FP8 using domain-representative prompts, and run post-quantization regression tests.',
          interviewAnswer:
            'FP8 (`W8A8`) on Hopper/Ada GPUs offers near-lossless quality and high Tensor Core throughput, whereas AWQ (`W4A16`) slashes memory bandwidth bottlenecks at low-to-medium batch sizes.',
          productionTip:
            'Save exports as `safetensors` (`safe_serialization=True`)—they load faster via zero-copy mmap and avoid arbitrary code execution risks of `pickle`.',
        },
      },
    },
    9: {
      chapterIntro:
        'Naive HuggingFace `model.generate()` wastes 60%+ of KV-cache VRAM on contiguous pre-allocation and stalls fast requests behind slow ones. vLLM PagedAttention virtualizes KV blocks while continuous batching inserts new requests on every decode step.',
      practice: {
        title: 'vLLM PagedAttention KV-Block Capacity & Fragmentation Calculator',
        prompt:
          'Implement `vllm_kv_block_capacity(total_kv_gb, block_size_tokens, bytes_per_token, request_token_lengths)`: compute `bytes_per_block = block_size_tokens * bytes_per_token`, `total_blocks = floor((total_kv_gb * 1_000_000_000) / bytes_per_block)`. For each `toks` in `request_token_lengths`, `needed = ceil(toks / block_size_tokens)` (0 if `toks == 0`), and internal fragmentation waste for that request is `needed * block_size_tokens - toks`. Sum `blocks_used` and `wasted_tokens`, and set `fits_all = (blocks_used <= total_blocks)`. Return `{ "total_blocks": int, "blocks_used": int, "wasted_tokens": int, "fits_all": bool }`.',
        example:
          'vllm_kv_block_capacity(4.0, 16, 131072, [30, 17, 64]) -> {"total_blocks": 1907, "blocks_used": 8, "wasted_tokens": 17, "fits_all": true}',
        fn: { py: 'vllm_kv_block_capacity', js: 'vllmKvBlockCapacity' },
        starter: {
          py: 'def vllm_kv_block_capacity(total_kv_gb, block_size_tokens, bytes_per_token, request_token_lengths):\n    # return dict with keys: total_blocks, blocks_used, wasted_tokens, fits_all\n    pass\n',
          js: 'function vllmKvBlockCapacity(totalKvGb, blockSizeTokens, bytesPerToken, requestTokenLengths) {\n  // return object with keys: total_blocks, blocks_used, wasted_tokens, fits_all\n  \n}\n',
        },
        solution: {
          py: `import math

def vllm_kv_block_capacity(total_kv_gb, block_size_tokens, bytes_per_token, request_token_lengths):
    bytes_per_block = block_size_tokens * bytes_per_token
    total_blocks = int(math.floor((total_kv_gb * 1_000_000_000.0) / bytes_per_block))
    blocks_used = 0
    wasted_tokens = 0
    for toks in request_token_lengths:
        if toks <= 0:
            continue
        needed = int(math.ceil(toks / block_size_tokens))
        blocks_used += needed
        wasted_tokens += needed * block_size_tokens - toks
    return {
        "total_blocks": total_blocks,
        "blocks_used": blocks_used,
        "wasted_tokens": wasted_tokens,
        "fits_all": blocks_used <= total_blocks,
    }
`,
          js: `function vllmKvBlockCapacity(totalKvGb, blockSizeTokens, bytesPerToken, requestTokenLengths) {
  const bytesPerBlock = blockSizeTokens * bytesPerToken;
  const total_blocks = Math.floor((totalKvGb * 1000000000) / bytesPerBlock);
  let blocks_used = 0;
  let wasted_tokens = 0;
  for (const toks of requestTokenLengths) {
    if (toks <= 0) continue;
    const needed = Math.ceil(toks / blockSizeTokens);
    blocks_used += needed;
    wasted_tokens += needed * blockSizeTokens - toks;
  }
  return {
    total_blocks,
    blocks_used,
    wasted_tokens,
    fits_all: blocks_used <= total_blocks,
  };
}
`,
        },
        tests: [
          {
            input: [4.0, 16, 131072, [30, 17, 64]],
            expected: { total_blocks: 1907, blocks_used: 8, wasted_tokens: 17, fits_all: true },
          },
          {
            input: [0.01, 16, 131072, [2000, 3000]],
            expected: { total_blocks: 4, blocks_used: 313, wasted_tokens: 8, fits_all: false },
          },
          {
            input: [1.0, 16, 65536, [0, 16, 32]],
            expected: { total_blocks: 953, blocks_used: 3, wasted_tokens: 0, fits_all: true },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-9-q1',
          question: 'How does vLLM PagedAttention virtually eliminate KV-cache memory waste?',
          options: [
            'By allocating fixed `max_model_len` contiguous buffers per request',
            'By storing each sequence’s KV cache in small fixed-size non-contiguous physical blocks allocated on demand, like OS virtual memory pages',
            'By deleting half of the attention heads during decoding',
            'By keeping KV caches on disk instead of GPU VRAM',
          ],
          correctIndex: 1,
          explanation:
            'PagedAttention limits waste strictly to the trailing partial block of each request (<16 tokens) and allows zero-copy prefix sharing across requests.',
        },
        {
          id: 'llmft-9-q2',
          question: 'When does `--enable-prefix-caching` deliver massive TTFT and compute savings in vLLM?',
          options: [
            'When every request has a completely unique first token',
            'When concurrent requests share long common prefixes such as system prompts, few-shot examples, or shared RAG chunks',
            'Only when `batch_size == 1`',
            'Only during training',
          ],
          correctIndex: 1,
          explanation:
            'Prefix caching hashes KV blocks of shared prompt prefixes so repeated system instructions or document contexts skip redundant prefill computation.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 9,
        chapterIntro:
          'Maximize concurrent GPU throughput with vLLM PagedAttention, iteration-level continuous batching, and automatic prefix caching.',
        flowTitle: 'vLLM Continuous Batching & PagedAttention Engine',
        flowStages: [
          { label: 'Prefill & Prefix Hit', detail: 'Reuse cached KV blocks for shared system/RAG prefixes.', example: '--enable-prefix-caching' },
          { label: 'Allocate KV Pages', detail: 'Assign 16-token non-contiguous blocks on demand.', example: 'Zero contiguous waste' },
          { label: 'Iteration Batching', detail: 'Evict finished requests and admit waiting ones every step.', example: 'No head-of-line stall' },
          { label: 'Stream Tokens', detail: 'Flush decoded tokens over SSE while GPU stays saturated.', example: '10x naive HF throughput' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this vLLM server is underutilizing GPU memory and crashing long requests:',
          badCode: `vllm serve ./merged-8b \\
  --max-model-len 131072 \\
  --gpu-memory-utilization 0.40`,
          options: [
            'vllm serve does not accept local directories',
            'gpu-memory-utilization=0.40 starves the KV cache pool while max-model-len=131072 forces oversized sequence reservations',
            'vLLM requires --dtype float32',
            'max-model-len must be a string',
          ],
          correctIndex: 1,
          fixCode: `vllm serve ./merged-8b \\
  --max-model-len 8192 \\
  --gpu-memory-utilization 0.90 \\
  --enable-prefix-caching`,
          explanation:
            'Tightening `max-model-len` to realistic workload limits and raising `gpu-memory-utilization` to ~0.90 dramatically increases the KV block pool for high concurrency.',
        },
        tradeoff: {
          antiPattern: 'Wrapping HuggingFace `model.generate()` inside a custom FastAPI loop with static batching.',
          bestPractice: 'Serve production concurrent GPU traffic with vLLM (or SGLang/TGI) using PagedAttention, continuous batching, and prefix caching.',
          interviewAnswer:
            'Static batching waits until the longest generation in the batch finishes before starting new requests; continuous batching schedules at the token-iteration level so short requests exit immediately.',
          productionTip:
            'Always set `--max-model-len` to your actual P99 prompt+output ceiling (e.g. `8192` instead of `131072`) so vLLM doesn’t reserve memory for huge contexts you never send.',
        },
      },
    },
    10: {
      chapterIntro:
        'Instead of deploying 20 separate GPUs for 20 customer or task adapters, vLLM Multi-LoRA pins one shared base model in VRAM and hot-swaps tiny adapters in an LRU cache while guided decoding compiles JSON schemas into token masks.',
      practice: {
        title: 'Multi-LoRA LRU Cache & Schema Gate Simulator',
        prompt:
          'Implement `route_multilora_lru(requests, max_loaded_adapters)`: `requests` is a list of `{ "adapter_id": str, "has_valid_json_schema": bool }`. Iterate through `requests`: if `not has_valid_json_schema`, increment `schema_rejections` and do NOT touch the adapter cache. Otherwise: if `adapter_id` is in the LRU cache, increment `cache_hits` and move `adapter_id` to MRU (most recently used). If not in cache, if `len(cache) == max_loaded_adapters`, evict the LRU (oldest) adapter and increment `evictions`; then insert `adapter_id` as MRU. Return `{ "cache_hits": int, "evictions": int, "schema_rejections": int, "active_adapters": [...] }` where `active_adapters` is ordered from LRU to MRU.',
        example:
          'route_multilora_lru([{"adapter_id":"a1","has_valid_json_schema":true},{"adapter_id":"a2","has_valid_json_schema":true},{"adapter_id":"a1","has_valid_json_schema":true},{"adapter_id":"a3","has_valid_json_schema":true}], 2) -> {"cache_hits":1,"evictions":1,"schema_rejections":0,"active_adapters":["a1","a3"]}',
        fn: { py: 'route_multilora_lru', js: 'routeMultiloraLru' },
        starter: {
          py: 'def route_multilora_lru(requests, max_loaded_adapters):\n    # return dict with keys: cache_hits, evictions, schema_rejections, active_adapters\n    pass\n',
          js: 'function routeMultiloraLru(requests, maxLoadedAdapters) {\n  // return object with keys: cache_hits, evictions, schema_rejections, active_adapters\n  \n}\n',
        },
        solution: {
          py: `def route_multilora_lru(requests, max_loaded_adapters):
    cache = []
    cache_hits = 0
    evictions = 0
    schema_rejections = 0
    for req in requests:
        if not req["has_valid_json_schema"]:
            schema_rejections += 1
            continue
        aid = req["adapter_id"]
        if aid in cache:
            cache_hits += 1
            cache.remove(aid)
            cache.append(aid)
        else:
            if max_loaded_adapters > 0:
                if len(cache) >= max_loaded_adapters:
                    cache.pop(0)
                    evictions += 1
                cache.append(aid)
    return {
        "cache_hits": cache_hits,
        "evictions": evictions,
        "schema_rejections": schema_rejections,
        "active_adapters": cache,
    }
`,
          js: `function routeMultiloraLru(requests, maxLoadedAdapters) {
  const cache = [];
  let cache_hits = 0;
  let evictions = 0;
  let schema_rejections = 0;
  for (const req of requests) {
    if (!req.has_valid_json_schema) {
      schema_rejections++;
      continue;
    }
    const aid = req.adapter_id;
    const idx = cache.indexOf(aid);
    if (idx !== -1) {
      cache_hits++;
      cache.splice(idx, 1);
      cache.push(aid);
    } else if (maxLoadedAdapters > 0) {
      if (cache.length >= maxLoadedAdapters) {
        cache.shift();
        evictions++;
      }
      cache.push(aid);
    }
  }
  return {
    cache_hits,
    evictions,
    schema_rejections,
    active_adapters: cache,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { adapter_id: 'a1', has_valid_json_schema: true },
                { adapter_id: 'a2', has_valid_json_schema: true },
                { adapter_id: 'a1', has_valid_json_schema: true },
                { adapter_id: 'a3', has_valid_json_schema: true },
              ],
              2,
            ],
            expected: { cache_hits: 1, evictions: 1, schema_rejections: 0, active_adapters: ['a1', 'a3'] },
          },
          {
            input: [
              [
                { adapter_id: 'a1', has_valid_json_schema: false },
                { adapter_id: 'a1', has_valid_json_schema: true },
              ],
              1,
            ],
            expected: { cache_hits: 0, evictions: 0, schema_rejections: 1, active_adapters: ['a1'] },
          },
          {
            input: [
              [
                { adapter_id: 'x', has_valid_json_schema: true },
                { adapter_id: 'x', has_valid_json_schema: true },
                { adapter_id: 'y', has_valid_json_schema: true },
                { adapter_id: 'z', has_valid_json_schema: true },
              ],
              2,
            ],
            expected: { cache_hits: 1, evictions: 1, schema_rejections: 0, active_adapters: ['y', 'z'] },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-10-q1',
          question: 'How does vLLM Multi-LoRA keep GPU cost flat when serving 30 specialized tenant adapters?',
          options: [
            'It loads 30 copies of the 8B base model into VRAM',
            'It keeps one shared base model in VRAM and swaps only lightweight LoRA A/B weights per batch/request',
            'It merges all 30 adapters together into one weight matrix',
            'It runs LoRA layers on CPU only',
          ],
          correctIndex: 1,
          explanation:
            'Because each adapter is <100 MB while the base model is ~16 GB, Multi-LoRA amortizes the base model across all tenants on one GPU.',
        },
        {
          id: 'llmft-10-q2',
          question: 'How does guided/constrained decoding (`guided_json`) guarantee 100% syntactically valid JSON?',
          options: [
            'By retrying failed LLM calls 5 times in a loop',
            'By compiling the JSON schema into a finite-state machine that masks invalid next-token logits to `-inf` at every decode step',
            'By stripping braces with regex after generation',
            'By disabling temperature sampling',
          ],
          correctIndex: 1,
          explanation:
            'Grammar-constrained logit masking forbids syntactically invalid tokens before sampling, guaranteeing valid JSON on the very first pass.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 10,
        chapterIntro:
          'Serve dozens of specialized LoRA adapters over a single base model instance while enforcing schema-valid JSON via constrained decoding.',
        flowTitle: 'Multi-LoRA + Guided Decoding Serving Path',
        flowStages: [
          { label: 'Select Adapter ID', detail: 'Route tenant `model="acme-support-lora"` to LRU cache.', example: '--max-loras 8' },
          { label: 'Compile Grammar FSM', detail: 'Cache FSM transitions for the requested `guided_json` schema.', example: 'xgrammar / outlines' },
          { label: 'Batched Base + LoRA', detail: 'Run shared base GEMM plus per-request Punica LoRA kernel.', example: 'Zero base duplication' },
          { label: 'Emit Valid JSON', detail: 'Mask illegal tokens every step; output parses cleanly.', example: '100% schema valid' },
        ],
        mistakeHunt: {
          prompt: 'Spot the capacity bottleneck in this Multi-LoRA vLLM launch command:',
          badCode: `# Hosting 25 active customer adapters on one GPU, but default --max-loras is 1 and --max-cpu-loras is unset!
vllm serve Qwen/Qwen2.5-7B-Instruct --enable-lora --max-lora-rank 64`,
          options: [
            '--enable-lora requires --dtype float16 only',
            'Default max-loras=1 forces constant adapter disk/CPU thrashing across 25 active tenants',
            'Qwen2.5-7B-Instruct does not support LoRA',
            '--max-lora-rank 64 prevents JSON decoding',
          ],
          correctIndex: 1,
          fixCode: `vllm serve Qwen/Qwen2.5-7B-Instruct \\
  --enable-lora --max-loras 8 --max-cpu-loras 32 --max-lora-rank 32`,
          explanation:
            'Setting `--max-loras 8` and `--max-cpu-loras 32` keeps hot adapters in GPU VRAM and warm ones pinned in host RAM, avoiding slow disk reloads.',
        },
        tradeoff: {
          antiPattern: 'Spinning up 15 separate vLLM deployments for 15 low-QPS fine-tuned adapters, or relying on "please output JSON" prompts alone.',
          bestPractice: 'Consolidate compatible adapters onto one Multi-LoRA vLLM pool sized for active working-set LRU + guided JSON decoding.',
          interviewAnswer:
            'Guided decoding guarantees syntactic schema validity (types, required keys, enums), while fine-tuning ensures semantic accuracy inside those fields—you need both.',
          productionTip:
            'Monitor `vllm:lora_requests_info` cache hit/eviction metrics; if thrashing climbs, raise `--max-loras` or shard top-volume adapters onto dedicated pods.',
        },
      },
    },
    11: {
      chapterIntro:
        'A fine-tuned model that looks great in cherry-picked demos can still regress general reasoning or blow latency SLAs under load. Benchmark task accuracy alongside Time-to-First-Token (TTFT) and Inter-Token Latency (ITL) under realistic concurrency.',
      practice: {
        title: 'LLM Accuracy, TTFT & ITL Streaming Benchmark Aggregator',
        prompt:
          'Implement `benchmark_llm_stream(runs, ttft_sla_ms, itl_sla_ms)`: `runs` is a non-empty list of `{ "ttft_ms": float, "decode_ms": float, "output_tokens": int, "correct": bool }`. Compute: `accuracy` (fraction of runs with `correct == True`), `avg_ttft_ms` (mean of `ttft_ms`), `avg_itl_ms` (mean of per-run `itl = decode_ms / max(output_tokens - 1, 1)`), `total_output_tokens` (sum of `output_tokens`), and `sla_pass = (avg_ttft_ms <= ttft_sla_ms) and (avg_itl_ms <= itl_sla_ms)`. Round floats to 4 decimals.',
        example:
          'benchmark_llm_stream([{"ttft_ms":120,"decode_ms":380,"output_tokens":20,"correct":true},{"ttft_ms":180,"decode_ms":570,"output_tokens":20,"correct":false}], 200, 30) -> {"accuracy":0.5,"avg_ttft_ms":150,"avg_itl_ms":25,"total_output_tokens":40,"sla_pass":true}',
        fn: { py: 'benchmark_llm_stream', js: 'benchmarkLlmStream' },
        starter: {
          py: 'def benchmark_llm_stream(runs, ttft_sla_ms, itl_sla_ms):\n    # return dict with keys: accuracy, avg_ttft_ms, avg_itl_ms, total_output_tokens, sla_pass\n    pass\n',
          js: 'function benchmarkLlmStream(runs, ttftSlaMs, itlSlaMs) {\n  // return object with keys: accuracy, avg_ttft_ms, avg_itl_ms, total_output_tokens, sla_pass\n  \n}\n',
        },
        solution: {
          py: `def benchmark_llm_stream(runs, ttft_sla_ms, itl_sla_ms):
    def r4(x):
        v = round(x, 4)
        return 0.0 if v == 0 else v
    n = len(runs)
    acc = sum(1 for r in runs if r["correct"]) / n
    avg_ttft = sum(r["ttft_ms"] for r in runs) / n
    itls = [r["decode_ms"] / max(r["output_tokens"] - 1, 1) for r in runs]
    avg_itl = sum(itls) / n
    tot_tok = sum(r["output_tokens"] for r in runs)
    sla_pass = (avg_ttft <= ttft_sla_ms) and (avg_itl <= itl_sla_ms)
    return {
        "accuracy": r4(acc),
        "avg_ttft_ms": r4(avg_ttft),
        "avg_itl_ms": r4(avg_itl),
        "total_output_tokens": tot_tok,
        "sla_pass": sla_pass,
    }
`,
          js: `function benchmarkLlmStream(runs, ttftSlaMs, itlSlaMs) {
  const r4 = (x) => {
    const v = Math.round(x * 10000) / 10000;
    return v === 0 ? 0 : v;
  };
  const n = runs.length;
  const acc = runs.filter((r) => r.correct).length / n;
  const avgTtft = runs.reduce((s, r) => s + r.ttft_ms, 0) / n;
  const avgItl = runs.reduce((s, r) => s + r.decode_ms / Math.max(r.output_tokens - 1, 1), 0) / n;
  const total_output_tokens = runs.reduce((s, r) => s + r.output_tokens, 0);
  const sla_pass = avgTtft <= ttftSlaMs && avgItl <= itlSlaMs;
  return {
    accuracy: r4(acc),
    avg_ttft_ms: r4(avgTtft),
    avg_itl_ms: r4(avgItl),
    total_output_tokens,
    sla_pass,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { ttft_ms: 120, decode_ms: 380, output_tokens: 20, correct: true },
                { ttft_ms: 180, decode_ms: 570, output_tokens: 20, correct: false },
              ],
              200,
              30,
            ],
            expected: { accuracy: 0.5, avg_ttft_ms: 150, avg_itl_ms: 25, total_output_tokens: 40, sla_pass: true },
          },
          {
            input: [
              [{ ttft_ms: 450, decode_ms: 900, output_tokens: 10, correct: true }],
              300,
              100,
            ],
            expected: { accuracy: 1, avg_ttft_ms: 450, avg_itl_ms: 100, total_output_tokens: 10, sla_pass: false },
          },
          {
            input: [
              [
                { ttft_ms: 90, decode_ms: 100, output_tokens: 6, correct: true },
                { ttft_ms: 110, decode_ms: 200, output_tokens: 11, correct: true },
              ],
              150,
              25,
            ],
            expected: { accuracy: 1, avg_ttft_ms: 100, avg_itl_ms: 20, total_output_tokens: 17, sla_pass: true },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-11-q1',
          question: 'Why measure TTFT (Time-to-First-Token) and ITL (Inter-Token Latency) separately instead of total wall-clock latency alone?',
          options: [
            'TTFT reflects compute-bound prompt prefill speed; ITL reflects memory-bandwidth-bound decoding speed and streaming UX smoothness',
            'ITL only applies to image generation',
            'TTFT measures only Python import time',
            'Total latency ignores prompt tokens',
          ],
          correctIndex: 0,
          explanation:
            'Long prompts spike TTFT (prefill), whereas excessive concurrency spikes ITL (decode); tuning batch/chunked-prefill settings requires seeing both.',
        },
        {
          id: 'llmft-11-q2',
          question: 'What is "catastrophic forgetting" in LLM fine-tuning, and how do you benchmark for it?',
          options: [
            'The GPU loses weights on reboot',
            'The model nails your narrow training format while degrading on general reasoning/safety; catch it by adding a small general-capability regression suite alongside domain evals',
            'TTFT drops below 50ms',
            'The tokenizer deletes unknown words',
          ],
          correctIndex: 1,
          explanation:
            'Always run both your held-out domain benchmark and a small general reasoning/safety sanity suite before promoting a fine-tuned checkpoint.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 11,
        chapterIntro:
          'Benchmark fine-tuned checkpoints across three axes: domain task pass rate, general-capability regression, and TTFT/ITL under realistic concurrency.',
        flowTitle: 'Multi-Dimensional LLM Release Benchmark Flow',
        flowStages: [
          { label: 'Domain Evals', detail: 'Score held-out tasks vs frontier teacher + base prompt.', example: 'Pass rate 94% vs 95% teacher' },
          { label: 'Regression Guard', detail: 'Check general reasoning & refusal suites for forgetting.', example: 'Drop < 2% on general suite' },
          { label: 'Load Concurrency', detail: 'Sweep 1 -> 32 -> 64 concurrent users against vLLM.', example: 'Measure P95 TTFT & ITL' },
          { label: 'Tune Scheduler', detail: 'Adjust `--max-num-seqs` and chunked prefill for SLA.', example: 'TTFT < 250ms, ITL < 30ms' },
        ],
        mistakeHunt: {
          prompt: 'Spot why this serving benchmark gave misleadingly optimistic latency numbers:',
          badCode: `# Engineer benchmarks vLLM with concurrency=1 on 10-token prompts:
for _ in range(50):
    call_vllm("Hi", max_tokens=20)
print("TTFT looks awesome: 18ms!")`,
          options: [
            'max_tokens=20 is invalid in vLLM',
            'Concurrency=1 with 10-token prompts hides prefill queueing and memory-bandwidth contention seen under real 2,000-token concurrent load',
            'call_vllm must run synchronously inside asyncio',
            'TTFT cannot be under 100ms',
          ],
          correctIndex: 1,
          fixCode: `# Replay realistic prompt/output length distributions at target peak concurrency (e.g. 32 concurrent streams)
# Track P95 TTFT, P95 ITL, and output tokens/sec together`,
          explanation:
            'Single-stream micro-benchmarks never stress prefill compute or KV-cache queueing; realistic prompt lengths and concurrency expose true tail-latency cliffs.',
        },
        tradeoff: {
          antiPattern: 'Evaluating fine-tuned models on training loss alone or single-user `"Hello"` latency tests.',
          bestPractice: 'Run automated domain + regression accuracy suites plus concurrency-swept streaming TTFT/ITL benchmarks.',
          interviewAnswer:
            'LLM prefill is compute-bound (scales with prompt length), whereas decoding is memory-bandwidth-bound (scales with model size + batch KV reads). Chunked prefill keeps long prompts from stalling active decode streams.',
          productionTip:
            'Enable `--enable-chunked-prefill` in vLLM when mixing long RAG prompts with interactive chat so a 6,000-token prefill doesn’t freeze ongoing token streams.',
        },
      },
    },
    12: {
      chapterIntro:
        'Distillation turns a costly frontier teacher into a blazing-fast 8B specialist: filter teacher traces deterministically for schema and PII safety, train QLoRA, quantize cleanly, and ship only if accuracy, latency, and cost goals all pass.',
      practice: {
        title: 'Capstone: Distillation Trace Filter & vLLM Release Gate',
        prompt:
          'Implement `distillation_release_gate(traces, teacher_acc, student_acc, max_acc_gap, student_p95_ttft_ms, max_ttft_ms, teacher_cost_per_1m, student_cost_per_1m)`: filter `traces` (`[{ "valid_json": bool, "length": int, "has_pii": bool }]`) keeping only traces where `valid_json == True and has_pii == False and 10 <= length <= 2000`. Count `kept_traces`. Compute `acc_gap = round(teacher_acc - student_acc, 4)`, `cost_reduction_pct = round(((teacher_cost_per_1m - student_cost_per_1m) / teacher_cost_per_1m) * 100, 2)` (or `0.0` if `teacher_cost_per_1m <= 0`). Set `ship = (kept_traces > 0) and ((teacher_acc - student_acc) <= max_acc_gap) and (student_p95_ttft_ms <= max_ttft_ms)`. Return `{ "kept_traces": int, "acc_gap": float, "cost_reduction_pct": float, "ship": bool }`.',
        example:
          'distillation_release_gate([{"valid_json":true,"length":250,"has_pii":false},{"valid_json":false,"length":100,"has_pii":false}], 0.94, 0.92, 0.03, 180, 250, 5.0, 0.4) -> {"kept_traces":1,"acc_gap":0.02,"cost_reduction_pct":92,"ship":true}',
        fn: { py: 'distillation_release_gate', js: 'distillationReleaseGate' },
        starter: {
          py: 'def distillation_release_gate(traces, teacher_acc, student_acc, max_acc_gap, student_p95_ttft_ms, max_ttft_ms, teacher_cost_per_1m, student_cost_per_1m):\n    # return dict with keys: kept_traces, acc_gap, cost_reduction_pct, ship\n    pass\n',
          js: 'function distillationReleaseGate(traces, teacherAcc, studentAcc, maxAccGap, studentP95TtftMs, maxTtftMs, teacherCostPer1m, studentCostPer1m) {\n  // return object with keys: kept_traces, acc_gap, cost_reduction_pct, ship\n  \n}\n',
        },
        solution: {
          py: `def distillation_release_gate(traces, teacher_acc, student_acc, max_acc_gap, student_p95_ttft_ms, max_ttft_ms, teacher_cost_per_1m, student_cost_per_1m):
    kept = 0
    for t in traces:
        if t["valid_json"] and (not t["has_pii"]) and (10 <= t["length"] <= 2000):
            kept += 1
    raw_gap = teacher_acc - student_acc
    acc_gap = round(raw_gap, 4)
    if acc_gap == 0:
        acc_gap = 0.0
    if teacher_cost_per_1m > 0:
        cost_red = round(((teacher_cost_per_1m - student_cost_per_1m) / teacher_cost_per_1m) * 100.0, 2)
        if cost_red == 0:
            cost_red = 0.0
    else:
        cost_red = 0.0
    ship = (kept > 0) and (raw_gap <= max_acc_gap + 1e-12) and (student_p95_ttft_ms <= max_ttft_ms)
    return {
        "kept_traces": kept,
        "acc_gap": acc_gap,
        "cost_reduction_pct": cost_red,
        "ship": ship,
    }
`,
          js: `function distillationReleaseGate(traces, teacherAcc, studentAcc, maxAccGap, studentP95TtftMs, maxTtftMs, teacherCostPer1m, studentCostPer1m) {
  let kept_traces = 0;
  for (const t of traces) {
    if (t.valid_json && !t.has_pii && t.length >= 10 && t.length <= 2000) {
      kept_traces++;
    }
  }
  const rawGap = teacherAcc - studentAcc;
  let acc_gap = Math.round(rawGap * 10000) / 10000;
  if (acc_gap === 0) acc_gap = 0;
  let cost_reduction_pct = 0;
  if (teacherCostPer1m > 0) {
    cost_reduction_pct = Math.round(((teacherCostPer1m - studentCostPer1m) / teacherCostPer1m) * 10000) / 100;
    if (cost_reduction_pct === 0) cost_reduction_pct = 0;
  }
  const ship = kept_traces > 0 && rawGap <= maxAccGap + 1e-12 && studentP95TtftMs <= maxTtftMs;
  return {
    kept_traces,
    acc_gap,
    cost_reduction_pct,
    ship,
  };
}
`,
        },
        tests: [
          {
            input: [
              [
                { valid_json: true, length: 250, has_pii: false },
                { valid_json: false, length: 100, has_pii: false },
              ],
              0.94,
              0.92,
              0.03,
              180,
              250,
              5.0,
              0.4,
            ],
            expected: { kept_traces: 1, acc_gap: 0.02, cost_reduction_pct: 92, ship: true },
          },
          {
            input: [
              [
                { valid_json: true, length: 300, has_pii: true },
                { valid_json: true, length: 5, has_pii: false },
              ],
              0.95,
              0.94,
              0.03,
              120,
              250,
              4.0,
              0.5,
            ],
            expected: { kept_traces: 0, acc_gap: 0.01, cost_reduction_pct: 87.5, ship: false },
          },
          {
            input: [
              [{ valid_json: true, length: 500, has_pii: false }],
              0.95,
              0.89,
              0.03,
              150,
              250,
              4.0,
              0.4,
            ],
            expected: { kept_traces: 1, acc_gap: 0.06, cost_reduction_pct: 90, ship: false },
          },
        ],
      },
      miniQuiz: [
        {
          id: 'llmft-12-q1',
          question: 'Why must synthetic teacher traces pass deterministic schema/PII validators before fine-tuning the 8B student?',
          options: [
            'Frontier teacher LLMs occasionally hallucinate invalid schemas, refusals, or leaked PII that an 8B student will faithfully memorize and amplify',
            'vLLM rejects datasets smaller than 10 GB',
            'Validators convert JSON into GGUF automatically',
            'PII speeds up backpropagation',
          ],
          correctIndex: 0,
          explanation:
            'Unfiltered teacher outputs poison SFT datasets with subtle errors; deterministic filtering + LLM-judge grading ensures the student learns only verified high-signal traces.',
        },
        {
          id: 'llmft-12-q2',
          question: 'Which GPU metric is the cleanest autoscaling trigger for vLLM serving replicas?',
          options: [
            'CPU temperature',
            'vLLM waiting queue depth (`num_requests_waiting`) and KV-cache utilization (`gpu_cache_usage_perc`)',
            'Total container image size on disk',
            'Number of lines in `requirements.txt`',
          ],
          correctIndex: 1,
          explanation:
            'GPU compute % alone looks misleadingly high during decoding; scaling on KV-cache saturation and waiting queue depth prevents TTFT spikes.',
        },
      ],
      lab: {
        slug: 'llms-local-finetuning',
        lessonNumber: 12,
        chapterIntro:
          'Complete the distillation loop: filter frontier teacher traces, QLoRA SFT + DPO align an 8B student, quantize, and autoscale behind vLLM.',
        flowTitle: 'End-to-End 8B Distillation & vLLM Production Pipeline',
        flowStages: [
          { label: 'Generate & Filter', detail: 'Sample frontier teacher traces and pass deterministic + PII gates.', example: 'Keep valid ChatML only' },
          { label: 'QLoRA SFT + DPO', detail: 'Train 8B student with packed sequences and align edge behaviors.', example: '1x 24GB/80GB GPU' },
          { label: 'Merge & Quantize', detail: 'Fold adapters in BF16, export AWQ/FP8, verify post-quant eval.', example: 'Gap <= 2% vs teacher' },
          { label: 'Autoscale vLLM', detail: 'Serve with prefix caching, guided JSON, and KV-queue autoscaling.', example: '90% cost drop, <200ms TTFT' },
        ],
        mistakeHunt: {
          prompt: 'Spot the missing guardrail in this distillation release pipeline:',
          badCode: `traces = [call_gpt4o(prompt) for prompt in prod_prompts]
train_qlora("Qwen2.5-7B-Instruct", traces)
deploy_vllm_100_percent("./student_8b")`,
          options: [
            'Qwen2.5-7B-Instruct cannot be trained with QLoRA',
            'It trains on unfiltered raw teacher outputs (no PII/schema/dedupe filter) and ships to 100% without student-vs-teacher accuracy or latency gating',
            'prod_prompts cannot be iterated in a list comprehension',
            'vLLM cannot deploy local directories',
          ],
          correctIndex: 1,
          fixCode: `clean_traces = filter_and_scrub_pii(traces, schema_validator)
student = train_qlora("Qwen2.5-7B-Instruct", clean_traces)
if eval_accuracy(student) >= teacher_acc - 0.02 and p95_ttft(student) <= 250:
    canary_deploy_vllm(student)`,
          explanation:
            'Shipping unvalidated teacher distillations directly to 100% traffic risks memorizing teacher hallucinations/PII and regressing accuracy or tail latency.',
        },
        tradeoff: {
          antiPattern: 'Keeping expensive frontier API calls forever at scale, or rushing raw unvalidated teacher traces straight into production 8B weights.',
          bestPractice: 'Use frontier models as teachers + eval judges, filter traces rigorously, and gate quantized 8B vLLM rollouts on accuracy, safety, and TTFT/ITL SLAs.',
          interviewAnswer:
            'Model distillation converts variable per-token frontier API spend into predictable fixed GPU capacity with 5-10x lower latency and complete data privacy.',
          productionTip:
            'Keep a small shadow/fallback route to the frontier teacher for out-of-distribution low-confidence queries while the 8B student handles 95%+ of routine traffic.',
        },
      },
    },
  },
};
