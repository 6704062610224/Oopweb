// server/BisectionSolver.js
const RootFindingSolver = require('./AbstractSolver');

class BisectionSolver extends RootFindingSolver {
    constructor(equation) {
        super(equation);
    }
    solve(xl, xr, error = 0.000001, max_iter = 100) {
        if (this._evaluate(xl) * this._evaluate(xr) >= 0) {
            throw new Error("Function has the same sign at points xl and xr.");
        }
        let xm, prev_xm;
        let iter = 0;
        let ea = 1;
        do {
            prev_xm = xm;
            xm = (xl + xr) / 2;
            if (this._evaluate(xm) * this._evaluate(xl) < 0) {
                xr = xm;
            } else {
                xl = xm;
            }
            if (prev_xm !== undefined) {
                ea = Math.abs((xm - prev_xm) / xm);
            }
            iter++;
            if (iter > max_iter) {
                throw new Error("Maximum iterations reached. Solution did not converge.");
            }
        } while (ea > error);
        return { root: xm, iterations: iter, method: 'Bisection' };
    }
}

module.exports = BisectionSolver;