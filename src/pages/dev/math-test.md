---
layout: ../../layouts/Prose.astro
title: Math rendering test
---

# Math rendering test

Inline math: the risk $R(f) = \E[\ell(f(X), Y)]$ over $x \in \R^d$.

A macro with an argument: $\norm{x}_2 \le \abs{c} \cdot \inner{u}{v}$.

Display math:

$$
\argmin_{\theta \in \Theta} \; \frac{1}{n} \sum_{i=1}^{n} \ell(f_\theta(x_i), y_i) + \lambda \norm{\theta}^2
$$

An aligned environment:

$$
\begin{aligned}
\E[\norm{\nabla f(x_t)}^2] &\le \frac{2(f(x_0) - f^\star)}{\eta T} + \eta L \sigma^2 \\
&\le \eps
\end{aligned}
$$

A code block:

```python
def sgd_step(theta, grad, lr):
    return theta - lr * grad
```
