function isValidGameState(state) {
    if (!state || !Array.isArray(state.board) || state.board.length !== GAME_SETTINGS.size) {
        return false;
    }
    if (!Number.isSafeInteger(state.score) || state.score < 0) {
        return false;
    }
    let hasTile = false;
    for (let row = 0; row < GAME_SETTINGS.size; row++) {
        if (!Array.isArray(state.board[row]) || state.board[row].length !== GAME_SETTINGS.size) {
            return false;
        }
        for (let column = 0; column < GAME_SETTINGS.size; column++) {
            const value = state.board[row][column];
            if (value !== 0) {
                if (!Number.isSafeInteger(value) || value < 2 || !Number.isInteger(Math.log2(value))) {
                    return false;
                }
                hasTile = true;
            }
        }
    }
    return hasTile;
}

function saveGame(state) {
    try {
        localStorage.setItem(GAME_SETTINGS.storageKey, JSON.stringify(state));
        return true;
    } catch {
        return false;
    }
}

function loadGame() {
    try {
        const state = JSON.parse(localStorage.getItem(GAME_SETTINGS.storageKey));
        if (!isValidGameState(state)) {
            return null;
        }
        if (!isValidGameState(state.previousState) || !hasAvailableMoves(state.previousState.board)) {
            state.previousState = null;
        }
        state.resultSaved = state.resultSaved === true;
        state.gameId = typeof state.gameId === "string" ? state.gameId : null;
        return state;
    } catch {
        return null;
    }
}

function sortRecords(records) {
    return records.slice().sort(function (first, second) {
        return second.score - first.score || new Date(first.date) - new Date(second.date);
    }).slice(0, GAME_SETTINGS.recordLimit);
}

function loadRecords() {
    try {
        const records = JSON.parse(localStorage.getItem(GAME_SETTINGS.recordsKey));
        if (!Array.isArray(records)) {
            return [];
        }
        return sortRecords(records.filter(function (record) {
            return record && typeof record.name === "string" && record.name.trim().length > 0 &&
                record.name.length <= GAME_SETTINGS.nameLimit &&
                Number.isSafeInteger(record.score) && record.score >= 0 &&
                typeof record.date === "string" && Number.isFinite(Date.parse(record.date)) &&
                typeof record.gameId === "string";
        }));
    } catch {
        return [];
    }
}

function saveRecords(records) {
    try {
        localStorage.setItem(GAME_SETTINGS.recordsKey, JSON.stringify(sortRecords(records)));
        return true;
    } catch {
        return false;
    }
}
