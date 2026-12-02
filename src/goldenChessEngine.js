
const FILES = "abcdefgh";

export function createInitialPosition() {
    return {
        board: [
            ["r", "n", "b", "q", "k", "b", "n", "r"],
            ["p", "p", "p", "p", "p", "p", "p", "p"],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ["P", "P", "P", "P", "P", "P", "P", "P"],
            ["R", "N", "B", "Q", "K", "B", "N", "R"]
        ],
        turn: "white",
        castlingRights: {
            whiteKingSide: true,
            whiteQueenSide: true,
            blackKingSide: true,
            blackQueenSide: true
        },
        enPassantTarget: null
    };
}

export function clonePosition(position) {
    return {
        board: position.board.map(row => [...row]),
        turn: position.turn,
        castlingRights: { ...position.castlingRights },
        enPassantTarget: position.enPassantTarget
    };
}

export function squareToPosition(square) {
    return {
        row: 8 - Number(square[1]),
        col: FILES.indexOf(square[0])
    };
}

export function positionToSquare(row, col) {
    return `${FILES[col]}${8 - row}`;
}

function insideBoard(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function colorOf(piece) {
    if (!piece) return null;
    return piece === piece.toUpperCase() ? "white" : "black";
}

function oppositeColor(color) {
    return color === "white" ? "black" : "white";
}

function findKing(board, color) {
    const king = color === "white" ? "K" : "k";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (board[row][col] === king) {
                return { row, col };
            }
        }
    }

    return null;
}

export function isSquareAttacked(position, row, col, byColor) {
    const board = position.board;

    // Pawn attacks
    const pawnRow = row + (byColor === "white" ? 1 : -1);
    const pawn = byColor === "white" ? "P" : "p";

    for (const dc of [-1, 1]) {
        const pawnCol = col + dc;

        if (
            insideBoard(pawnRow, pawnCol) &&
            board[pawnRow][pawnCol] === pawn
        ) {
            return true;
        }
    }

    // Knight attacks
    const knight = byColor === "white" ? "N" : "n";
    const knightOffsets = [
        [-2, -1], [-2, 1],
        [-1, -2], [-1, 2],
        [1, -2], [1, 2],
        [2, -1], [2, 1]
    ];

    for (const [dr, dc] of knightOffsets) {
        const r = row + dr;
        const c = col + dc;

        if (insideBoard(r, c) && board[r][c] === knight) {
            return true;
        }
    }

    // King attacks
    const king = byColor === "white" ? "K" : "k";

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;

            const r = row + dr;
            const c = col + dc;

            if (insideBoard(r, c) && board[r][c] === king) {
                return true;
            }
        }
    }

    // Sliding piece attacks
    const directions = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-1, -1], [-1, 1], [1, -1], [1, 1]
    ];

    for (let i = 0; i < directions.length; i++) {
        const [dr, dc] = directions[i];

        let r = row + dr;
        let c = col + dc;

        while (insideBoard(r, c)) {
            const piece = board[r][c];

            if (piece) {
                if (colorOf(piece) === byColor) {
                    const type = piece.toLowerCase();

                    const diagonal = i >= 4;
                    const straight = i < 4;

                    if (
                        type === "q" ||
                        (diagonal && type === "b") ||
                        (straight && type === "r")
                    ) {
                        return true;
                    }
                }

                break;
            }

            r += dr;
            c += dc;
        }
    }

    return false;
}

export function isKingInCheck(position, color) {
    const king = findKing(position.board, color);

    if (!king) return false;

    return isSquareAttacked(
        position,
        king.row,
        king.col,
        oppositeColor(color)
    );
}

function addMove(moves, from, row, col, special = null, extra = {}) {
    if (!insideBoard(row, col)) return;

    moves.push({
        from,
        to: positionToSquare(row, col),
        ...(special ? { special } : {}),
        ...extra
    });
}

function getPseudoMoves(position, fromSquare) {
    const board = position.board;
    const { row, col } = squareToPosition(fromSquare);
    const piece = board[row][col];

    if (!piece || colorOf(piece) !== position.turn) {
        return [];
    }

    const color = colorOf(piece);
    const type = piece.toLowerCase();
    const moves = [];

    const addIfAvailable = (r, c, special = null, extra = {}) => {
        if (!insideBoard(r, c)) return;

        const target = board[r][c];

        if (target && colorOf(target) === color) return;

        addMove(moves, fromSquare, r, c, special, extra);
    };

    // Pawn
    if (type === "p") {
        const direction = color === "white" ? -1 : 1;
        const startingRow = color === "white" ? 6 : 1;
        const promotionRow = color === "white" ? 0 : 7;

        const oneStep = row + direction;

        if (insideBoard(oneStep, col) && !board[oneStep][col]) {
            addIfAvailable(
                oneStep,
                col,
                oneStep === promotionRow ? "promotion" : null
            );

            const twoStep = row + direction * 2;

            if (
                row === startingRow &&
                !board[twoStep][col]
            ) {
                addIfAvailable(twoStep, col);
            }
        }

        for (const dc of [-1, 1]) {
            const targetRow = row + direction;
            const targetCol = col + dc;

            if (!insideBoard(targetRow, targetCol)) continue;

            const target = board[targetRow][targetCol];

            if (target && colorOf(target) !== color) {
                addIfAvailable(
                    targetRow,
                    targetCol,
                    targetRow === promotionRow ? "promotion" : null
                );
            }

            const targetSquare = positionToSquare(targetRow, targetCol);

            if (
                position.enPassantTarget === targetSquare &&
                !target
            ) {
                addIfAvailable(
                    targetRow,
                    targetCol,
                    "en-passant"
                );
            }
        }
    }

    // Knight
    if (type === "n") {
        const offsets = [
            [-2, -1], [-2, 1],
            [-1, -2], [-1, 2],
            [1, -2], [1, 2],
            [2, -1], [2, 1]
        ];

        offsets.forEach(([dr, dc]) => {
            addIfAvailable(row + dr, col + dc);
        });
    }

    // Bishop, rook and queen
    if (["b", "r", "q"].includes(type)) {
        const directions = [];

        if (type === "b" || type === "q") {
            directions.push(
                [-1, -1], [-1, 1], [1, -1], [1, 1]
            );
        }

        if (type === "r" || type === "q") {
            directions.push(
                [-1, 0], [1, 0], [0, -1], [0, 1]
            );
        }

        directions.forEach(([dr, dc]) => {
            let r = row + dr;
            let c = col + dc;

            while (insideBoard(r, c)) {
                const target = board[r][c];

                if (!target) {
                    addIfAvailable(r, c);
                } else {
                    if (colorOf(target) !== color) {
                        addIfAvailable(r, c);
                    }

                    break;
                }

                r += dr;
                c += dc;
            }
        });
    }

    // King
    if (type === "k") {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                addIfAvailable(row + dr, col + dc);
            }
        }

        // Castling
        const enemy = oppositeColor(color);
        const homeRow = color === "white" ? 7 : 0;

        if (
            row === homeRow &&
            col === 4 &&
            !isKingInCheck(position, color)
        ) {
            const kingSideKey = `${color}KingSide`;
            const queenSideKey = `${color}QueenSide`;

            // King-side castle
            if (
                position.castlingRights[kingSideKey] &&
                board[homeRow][5] === null &&
                board[homeRow][6] === null &&
                board[homeRow][7] === (color === "white" ? "R" : "r") &&
                !isSquareAttacked(position, homeRow, 5, enemy) &&
                !isSquareAttacked(position, homeRow, 6, enemy)
            ) {
                addMove(moves, fromSquare, homeRow, 6, "castle", {
                    rookFrom: positionToSquare(homeRow, 7),
                    rookTo: positionToSquare(homeRow, 5)
                });
            }

            // Queen-side castle
            if (
                position.castlingRights[queenSideKey] &&
                board[homeRow][1] === null &&
                board[homeRow][2] === null &&
                board[homeRow][3] === null &&
                board[homeRow][0] === (color === "white" ? "R" : "r") &&
                !isSquareAttacked(position, homeRow, 3, enemy) &&
                !isSquareAttacked(position, homeRow, 2, enemy)
            ) {
                addMove(moves, fromSquare, homeRow, 2, "castle", {
                    rookFrom: positionToSquare(homeRow, 0),
                    rookTo: positionToSquare(homeRow, 3)
                });
            }
        }
    }

    return moves;
}

function applyMoveUnchecked(position, move) {
    const next = clonePosition(position);

    const from = squareToPosition(move.from);
    const to = squareToPosition(move.to);

    const piece = next.board[from.row][from.col];
    const capturedPiece = next.board[to.row][to.col];

    if (!piece) {
        throw new Error(`No piece found on ${move.from}.`);
    }

    // En passant capture
    if (move.special === "en-passant") {
        const capturedPawnRow = to.row + (
            colorOf(piece) === "white" ? 1 : -1
        );

        next.board[capturedPawnRow][to.col] = null;
    }

    next.board[from.row][from.col] = null;

    // Promotion defaults to queen
    next.board[to.row][to.col] =
        move.special === "promotion"
            ? (colorOf(piece) === "white" ? "Q" : "q")
            : piece;

    // Castling rook movement
    if (move.special === "castle") {
        const rookFrom = squareToPosition(move.rookFrom);
        const rookTo = squareToPosition(move.rookTo);

        next.board[rookTo.row][rookTo.col] =
            next.board[rookFrom.row][rookFrom.col];

        next.board[rookFrom.row][rookFrom.col] = null;
    }

    // Update castling rights
    const color = colorOf(piece);

    if (piece.toLowerCase() === "k") {
        next.castlingRights[`${color}KingSide`] = false;
        next.castlingRights[`${color}QueenSide`] = false;
    }

    const rookCorners = {
        a1: "whiteQueenSide",
        h1: "whiteKingSide",
        a8: "blackQueenSide",
        h8: "blackKingSide"
    };

    if (piece.toLowerCase() === "r") {
        next.castlingRights[rookCorners[move.from]] = false;
    }

    if (capturedPiece && capturedPiece.toLowerCase() === "r") {
        next.castlingRights[rookCorners[move.to]] = false;
    }

    // En passant target
    next.enPassantTarget = null;

    if (
        piece.toLowerCase() === "p" &&
        Math.abs(to.row - from.row) === 2
    ) {
        next.enPassantTarget = positionToSquare(
            (from.row + to.row) / 2,
            from.col
        );
    }

    next.turn = oppositeColor(color);

    return next;
}

export function getLegalMoves(position, fromSquare) {
    const pseudoMoves = getPseudoMoves(position, fromSquare);
    const color = position.turn;

    return pseudoMoves.filter(move => {
        const next = applyMoveUnchecked(position, move);
        return !isKingInCheck(next, color);
    });
}

export function applyMove(position, move) {
    const legalMove = getLegalMoves(position, move.from).find(
        candidate =>
            candidate.to === move.to &&
            candidate.special === move.special
    );

    if (!legalMove) {
        throw new Error(
            `Illegal move: ${move.from} to ${move.to}.`
        );
    }

    return applyMoveUnchecked(position, legalMove);
}
