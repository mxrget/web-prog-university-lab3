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
        return state;
    } catch {
        return null;
    }
}
