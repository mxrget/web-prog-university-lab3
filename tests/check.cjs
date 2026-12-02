const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createEnvironment() {
    const data = new Map();
    const context = vm.createContext({
        localStorage: {
            getItem(key) { return data.get(key) ?? null; },
            setItem(key, value) { data.set(key, value); }
        }
    });
    for (const name of ["data", "game", "storage"]) {
        vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", name + ".js"), "utf8"), context);
    }
    return {
        context,
        data,
        read(code) { return JSON.parse(JSON.stringify(vm.runInContext(code, context))); }
    };
}

test("слияния и очки соответствуют примерам задания", function () {
    const env = createEnvironment();
    for (const [line, expected, score] of [
        [[4, 4, 4, 4], [16, 0, 0, 0], 32],
        [[16, 16, 2, 2], [32, 4, 0, 0], 36],
        [[2, 2, 2, 2], [8, 0, 0, 0], 16],
        [[0, 2, 0, 4], [2, 4, 0, 0], 0]
    ]) {
        const result = env.read("mergeLine(" + JSON.stringify(line) + ")");
        assert.deepEqual(result.line, expected);
        assert.equal(result.score, score);
    }
});

test("движение работает во всех направлениях и не меняет исходное поле", function () {
    const env = createEnvironment();
    for (const direction of ["left", "right", "up", "down"]) {
        const board = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        const expected = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        if (direction === "left" || direction === "right") {
            board[1] = [4, 4, 4, 4];
            expected[1][direction === "left" ? 0 : 3] = 16;
        } else {
            for (let row = 0; row < 4; row++) board[row][2] = 4;
            expected[direction === "up" ? 0 : 3][2] = 16;
        }
        vm.runInContext("var original = " + JSON.stringify(board), env.context);
        const result = env.read("moveBoard(original, '" + direction + "')");
        assert.deepEqual(result.board, expected);
        assert.equal(result.score, 32);
        assert.equal(result.moves.length, 4);
        assert.equal(result.mergedCells.length, 1);
        assert.deepEqual(env.read("original"), board);
    }
});

test("данные анимации ведут каждую исходную плитку в правильную клетку", function () {
    const env = createEnvironment();
    const board = [[2, 2, 4, 0], [4, 0, 4, 4], [0, 8, 0, 8], [16, 2, 2, 0]];
    for (const direction of ["left", "right", "up", "down"]) {
        const result = env.read("moveBoard(" + JSON.stringify(board) + ", '" + direction + "')");
        const collected = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        const sources = new Set();
        for (const move of result.moves) {
            assert.equal(move.value, board[move.from.row][move.from.column]);
            sources.add(move.from.row + ":" + move.from.column);
            collected[move.to.row][move.to.column] += move.value;
        }
        assert.deepEqual(collected, result.board);
        assert.equal(sources.size, board.flat().filter(value => value !== 0).length);
    }
});

test("ход без изменений не приносит очков", function () {
    const env = createEnvironment();
    const result = env.read('moveBoard([[2,4,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], "left")');
    assert.equal(result.changed, false);
    assert.equal(result.score, 0);
});

test("полное поле завершает игру только при отсутствии равных соседей", function () {
    const env = createEnvironment();
    const board = [[2,4,2,4],[4,2,4,2],[2,4,2,4],[4,2,4,2]];
    assert.equal(env.read("hasAvailableMoves(" + JSON.stringify(board) + ")"), false);
    board[3][3] = 4;
    assert.equal(env.read("hasAvailableMoves(" + JSON.stringify(board) + ")"), true);
    board[3][2] = 8;
    assert.equal(env.read("hasAvailableMoves(" + JSON.stringify(board) + ")"), true);
    board[3][3] = 0;
    assert.equal(env.read("hasAvailableMoves(" + JSON.stringify(board) + ")"), true);
});

test("новая плитка не перезаписывает занятую клетку", function () {
    const env = createEnvironment();
    vm.runInContext("Math.random = () => 0.99999", env.context);
    assert.deepEqual(env.read("(() => { const board = [[2,4,8,16],[4,8,16,2],[8,16,2,4],[16,2,4,0]]; addRandomTile(board); return board; })()"),
        [[2,4,8,16],[4,8,16,2],[8,16,2,4],[16,2,4,4]]);
});

test("старые сохранения поля и отмены остаются совместимыми", function () {
    const env = createEnvironment();
    const previousState = { board: [[2,2,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], score: 0 };
    const state = { board: [[4,2,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], score: 4, previousState };
    env.data.set("2048-game", JSON.stringify(state));
    const restored = env.read("loadGame()");
    assert.deepEqual(restored.board, state.board);
    assert.deepEqual(restored.previousState, previousState);
    assert.equal(restored.score, 4);
    assert.equal(restored.resultSaved, false);
});

test("повреждённое сохранение не загружается", function () {
    const env = createEnvironment();
    for (const value of ["broken json", "null", "{}", '{"board":[[2]],"score":0}']) {
        env.data.set("2048-game", value);
        assert.equal(env.read("loadGame()"), null);
    }
});

test("в таблице остаются только 10 лучших результатов", function () {
    const env = createEnvironment();
    const records = Array.from({ length: 15 }, (_, index) => ({
        name: "Игрок " + index, score: index * 4, date: "2026-12-02T10:00:00.000Z", gameId: String(index)
    }));
    assert.equal(env.read("saveRecords(" + JSON.stringify(records) + ")"), true);
    const restored = env.read("loadRecords()");
    assert.equal(restored.length, 10);
    assert.deepEqual(restored.map(record => record.score), [56,52,48,44,40,36,32,28,24,20]);
    assert.equal(JSON.parse(env.data.get("2048-records")).length, 10);
});

test("неверные записи пропускаются, имя хранится обычным текстом", function () {
    const env = createEnvironment();
    const record = { name: "<img src=x>", score: 16, date: "2026-12-02T10:00:00Z", gameId: "one" };
    env.data.set("2048-records", JSON.stringify([null, {}, record, { ...record, score: -1 }, { ...record, date: "bad" }]));
    assert.deepEqual(env.read("loadRecords()"), [record]);
    env.data.set("2048-records", "broken json");
    assert.deepEqual(env.read("loadRecords()"), []);
});

test("недоступное хранилище возвращает ошибку без падения игры", function () {
    const env = createEnvironment();
    vm.runInContext('localStorage.setItem = function () { throw Error("quota"); }; localStorage.getItem = function () { throw Error("access"); };', env.context);
    assert.equal(env.read("saveRecords([])"), false);
    assert.equal(env.read("saveGame({})"), false);
    assert.deepEqual(env.read("loadRecords()"), []);
    assert.equal(env.read("loadGame()"), null);
});
