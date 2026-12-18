# False-positive check of the frozen analysis (synthetic data, zero cost)

1000 synthetic studies of 3,200 questions each (6028 Claude first answers on average), 1000 resamples each, analysed with the frozen `analysis.mjs` (sha256 d7b079aeb665) and `frozen-parameters.json` (08a262aa3fc5). Gemma pass 1 and Claude run C are exchangeable, so X1, X2, X3 and X6 are truly zero.

**False directional claims** (Holm, as the analysis decides) on X1, X2, X3 or X6: 0.026 [0.016, 0.036]; on detection (X3, X6): 0.016; on correction (X1, X2): 0.017. Design bound: 0.025 per claim type, 0.05 for both directions together.

| | Mean estimate | p ≤ 0.025, cross better | p ≤ 0.025, same better | p ≤ 0.05, cross | p ≤ 0.05, same | Holm: cross better | Holm: same better |
|---|---|---|---|---|---|---|---|
| X1 | -0.011 | 0.023 | 0.029 | 0.055 | 0.049 | 0.007 | 0.005 |
| X2 | -0.006 | 0.022 | 0.022 | 0.045 | 0.046 | 0.007 | 0.003 |
| X3 | -0.000 | 0.014 | 0.016 | 0.041 | 0.051 | 0.002 | 0.002 |
| X6 | -0.061 | 0.027 | 0.033 | 0.046 | 0.070 | 0.008 | 0.007 |
| X4 (not null here) | 0.014 | 0.999 | 0.000 | 0.999 | 0.000 | 0.994 | 0.000 |
| X5 (not null here) | 1.676 | 0.874 | 0.000 | 0.924 | 0.000 | 0.678 | 0.000 |

For a well-calibrated test the null rows read about 0.025 and 0.05 in the one-sided columns.

Verdicts: detection {"cross-model advantage, smaller than the practical margin":276,"cross-model advantage":711,"mixed":7,"no practically meaningful advantage":5,"same-model advantage, smaller than the practical margin":1}; correction {"cross-model advantage":678,"inconclusive":315,"same-model advantage":7}.
