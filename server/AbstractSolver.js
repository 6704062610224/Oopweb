// server/AbstractSolver.js
const math = require('mathjs');

class RootFindingSolver {
    _func;
    constructor(equation) {
        // 1. ป้องกันไม่ให้สร้าง instance จากคลาสแม่โดยตรง
        if (this.constructor === RootFindingSolver) {
            throw new Error("Abstract classes can't be instantiated.");
        }
        try {
            this._func = math.parse(equation).compile();
        } catch (error) {
            throw new Error("Invalid equation format");
        }
    }
    _evaluate(x) {
        return this._func.evaluate({ x: x });
    }

    // 2. บังคับให้คลาสลูกต้องมีเมธอด solve() เป็นของตัวเอง
    solve() {
        throw new Error("Method 'solve()' must be implemented.");
    }
}

module.exports = RootFindingSolver;