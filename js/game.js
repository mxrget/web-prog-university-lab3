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
}

function mergeLine(line) {
    let numbers = line.filter(function (value) {
        return value !== 0;
    });
    let earnedScore = 0;
    let hasMerged = true;
    while (hasMerged) {
        hasMerged = false;
        const merged = [];
        for (let index = 0; index < numbers.length; index++) {
            if (numbers[index] === numbers[index + 1]) {
                const value = numbers[index] * 2;
                merged.push(value);
                earnedScore += value;
                hasMerged = true;
                index++;
            } else {
                merged.push(numbers[index]);
            }
        }
        numbers = merged;
    }

    while (numbers.length < GAME_SETTINGS.size) {
        numbers.push(0);
    }
    return { line: numbers, score: earnedScore };
}

function moveBoard(board, direction) {
    const newBoard = createEmptyBoard();
    const isHorizontal = direction === "left" || direction === "right";
    const isReversed = direction === "right" || direction === "down";
    let earnedScore = 0;
    for (let index = 0; index < GAME_SETTINGS.size; index++) {
        let line = [];
        for (let position = 0; position < GAME_SETTINGS.size; position++) {
            if (isHorizontal) {
                line.push(board[index][position]);
            } else {
                line.push(board[position][index]);
            }
        }
        if (isReversed) {
            line.reverse();
        }
        const result = mergeLine(line);
        earnedScore += result.score;
        line = result.line;
        if (isReversed) {
            line.reverse();
        }

        for (let position = 0; position < GAME_SETTINGS.size; position++) {
            if (isHorizontal) {
                newBoard[index][position] = line[position];
            } else {
                newBoard[position][index] = line[position];
            }
        }
    }
    const changed = JSON.stringify(board) !== JSON.stringify(newBoard);
    return { board: newBoard, score: earnedScore, changed: changed };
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
