function createEmptyBoard() {
    const newBoard = [];
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        newBoard.push(new Array(GAME_SETTINGS.size).fill(0));
    }
    return newBoard;
}

function addRandomTile(board) {
    const emptyCells = [];
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            if (board[row][column] === 0) {
                emptyCells.push({ row: row, column: column });
            }
        }
    }
    if (emptyCells.length === 0) {
        return;
    }
    const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const values = GAME_SETTINGS.tileValues;
    const value = values[Math.floor(Math.random() * values.length)];
    board[cell.row][cell.column] = value;
    return cell;
}

function mergeLine(line) {
    let numbers = [];
    let groups = [];
    for (let index = 0; index < line.length; index++) {
        if (line[index] !== 0) {
            numbers.push(line[index]);
            groups.push([index]);
        }
    }
    let earnedScore = 0;
    let hasMerged = true;
    while (hasMerged) {
        hasMerged = false;
        const merged = [];
        const mergedGroups = [];
        for (let index = 0; index < numbers.length; index++) {
            if (numbers[index] === numbers[index + 1]) {
                const value = numbers[index] * 2;
                merged.push(value);
                mergedGroups.push(groups[index].concat(groups[index + 1]));
                earnedScore += value;
                hasMerged = true;
                index++;
            } else {
                merged.push(numbers[index]);
                mergedGroups.push(groups[index]);
            }
        }
        numbers = merged;
        groups = mergedGroups;
    }

    while (numbers.length < GAME_SETTINGS.size) {
        numbers.push(0);
    }
    return { line: numbers, score: earnedScore, groups: groups };
}

function getCellPosition(index, position, direction) {
    if (direction === "right" || direction === "down") {
        position = GAME_SETTINGS.size - 1 - position;
    }
    if (direction === "left" || direction === "right") {
        return { row: index, column: position };
    }
    return { row: position, column: index };
}

function moveBoard(board, direction) {
    const newBoard = createEmptyBoard();
    const moves = [];
    const mergedCells = [];
    let earnedScore = 0;
    for (let index = 0; index < GAME_SETTINGS.size; index++) {
        const line = [];
        for (let position = 0; position < GAME_SETTINGS.size; position++) {
            const cell = getCellPosition(index, position, direction);
            line.push(board[cell.row][cell.column]);
        }
        const result = mergeLine(line);
        earnedScore += result.score;
        for (let position = 0; position < GAME_SETTINGS.size; position++) {
            const target = getCellPosition(index, position, direction);
            newBoard[target.row][target.column] = result.line[position];
            const group = result.groups[position];
            if (!group) {
                continue;
            }
            if (group.length > 1) {
                mergedCells.push(target);
            }
            for (const source of group) {
                moves.push({
                    from: getCellPosition(index, source, direction),
                    to: target,
                    value: line[source]
                });
            }
        }
    }
    const changed = JSON.stringify(board) !== JSON.stringify(newBoard);
    return { board: newBoard, score: earnedScore, changed: changed, moves: moves, mergedCells: mergedCells };
}

function hasAvailableMoves(board) {
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            const value = board[row][column];
            if (value === 0) {
                return true;
            }
            if (column + 1 < GAME_SETTINGS.size && value === board[row][column + 1]) {
                return true;
            }
            if (row + 1 < GAME_SETTINGS.size && value === board[row + 1][column]) {
                return true;
            }
        }
    }
    return false;
}
