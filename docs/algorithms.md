# ML Algorithms & Mathematics

## 1. KMeans Clustering — Fielder Positioning Patterns

**Objective**: Partition fielder positions into k clusters to identify spatial patterns.

**Math**: Minimize within-cluster sum of squares (WCSS):
```
J = Σᵢ₌₁ᵏ Σₓ∈Cᵢ ||x - μᵢ||²
```
where `μᵢ` is the centroid of cluster `Cᵢ`.

**Algorithm**: Lloyd's algorithm iterates: (1) Assign each point to nearest centroid, (2) Recompute centroids. Converges when assignments stabilize.

**Application**: k=5 clusters identify: Deep Defense, Inner Ring, Slip Cordon, Mid-wicket Zone, Cover Region.

---

## 2. Logistic Regression — Catch Probability

**Objective**: Predict P(catch) given fielder features.

**Math**: Sigmoid function maps linear combination to probability:
```
P(y=1|x) = σ(w·x + b) = 1 / (1 + e^(-(w·x + b)))
```
**Loss**: Binary cross-entropy: `L = -[y·log(p) + (1-y)·log(1-p)]`

**Features**: reaction_time_ms, distance_covered_m, chase_speed_ms

---

## 3. Random Forest — Zone Leakage Prediction

**Objective**: Predict boundary probability using ensemble of decision trees.

**Math**: Final prediction is majority vote of T trees:
```
ŷ = mode{h₁(x), h₂(x), ..., hₜ(x)}
```
Each tree trained on bootstrap sample with random feature subsets (√p features per split).

**Feature Importance**: Mean decrease in Gini impurity across all splits using that feature.

---

## 4. Linear Regression — Speed Estimation

**Objective**: Estimate chase speed from distance and reaction time.

**Math**: Ordinary Least Squares:
```
ŷ = β₀ + β₁x₁ + β₂x₂
β = (XᵀX)⁻¹Xᵀy
```
**Metrics**: R² score, RMSE

---

## 5. Ridge Regression — Throw Velocity

**Objective**: Predict throw velocity with L2 regularization to prevent overfitting.

**Math**: Minimizes:
```
L = ||y - Xβ||² + α||β||²
β = (XᵀX + αI)⁻¹Xᵀy
```
where α controls regularization strength. Higher α shrinks coefficients toward zero.

---

## 6. XGBoost — Optimal Field Placement

**Objective**: Gradient-boosted ensemble for boundary prediction and field placement.

**Math**: Additive model: `ŷ = Σₜ fₜ(x)` where each fₜ is a regression tree.

Objective: `L = Σᵢ l(yᵢ, ŷᵢ) + Σₜ Ω(fₜ)` where `Ω(f) = γT + ½λ||w||²`

Uses second-order Taylor expansion for efficient optimization:
```
L ≈ Σᵢ [gᵢfₜ(xᵢ) + ½hᵢfₜ²(xᵢ)] + Ω(fₜ)
gᵢ = ∂l/∂ŷ, hᵢ = ∂²l/∂ŷ²
```

**Application**: Trained on shot patterns to recommend optimal field placements.
