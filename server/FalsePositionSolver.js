// server/FalsePositionSolver.js
const RootFindingSolver = require('./AbstractSolver');

class FalsePositionSolver extends RootFindingSolver {
  constructor(equation) {
    super(equation);
  }

  solve(xl, xr, error = 0.000001, max_iter = 100) {
    if (this._evaluate(xl) * this._evaluate(xr) >= 0) {
      throw new Error("Function has the same sign at points xl and xr.");
    }

    let x1, prev_x1;
    let iter = 0;
    let ea = 1;

    do {
      prev_x1 = x1;

      const yl = this._evaluate(xl);
      const yr = this._evaluate(xr);
      x1 = (xl * yr - xr * yl) / (yr - yl);

      if (this._evaluate(x1) * yl < 0) {
        xr = x1;
      } else {
        xl = x1;
      }

      if (prev_x1 !== undefined) {
        ea = Math.abs((x1 - prev_x1) / x1);
      }

      iter++;
      if (iter > max_iter) {
        throw new Error("Maximum iterations reached.");
      }
    } while (ea > error);

    return { root: x1, iterations: iter, method: 'False Position' };
  }
}

module.exports = FalsePositionSolver;