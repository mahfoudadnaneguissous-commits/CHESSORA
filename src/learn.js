
import { createLearn3D } from "./learn3d.js";

/* ELEMENTS */

const learn3DElement = document.getElementById("learn-3d-board");

let learn3D = null;
const navigationElement = document.getElementById("lesson-navigation");

const lessonNumber = document.getElementById("lesson-number");
const lessonTitle = document.getElementById("lesson-title");
const lessonDescription = document.getElementById("lesson-description");
const lessonDetails = document.getElementById("lesson-details");
const lessonHint = document.getElementById("lesson-hint");

const lessonCount = document.getElementById("lesson-count");
const progressFill = document.getElementById("progress-fill");

const previousButton = document.getElementById("previous-lesson");
const nextButton = document.getElementById("next-lesson");
const resetButton = document.getElementById("reset-board");

const boardCaption = document.getElementById("board-caption");
const boardStatus = document.getElementById("board-status");
const boardInstruction = document.getElementById("board-instruction");

/* PIECE SYMBOLS */

const symbols = {
    K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙",
    k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟"
};

/* =========================================
   CHESSORA SOUND ENGINE
========================================= */

let audioContext = null;

let soundEnabled = true;

try {
    soundEnabled = localStorage.getItem("chessora-learn-sound") !== "off";
} catch {
    soundEnabled = true;
}

function getAudioContext() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return null;

        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
}

function playTone(frequency, duration, options = {}) {
    if (!soundEnabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const {
        type = "sine",
        volume = 0.08,
        delay = 0,
        endFrequency = frequency
    } = options;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    const start = ctx.currentTime + delay;
    const end = start + duration;

    oscillator.type = type;

    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(
        Math.max(1, endFrequency),
        end
    );

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, end);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(start);
    oscillator.stop(end + 0.02);
}

function playNoise(duration, volume = 0.035, delay = 0) {
    if (!soundEnabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const length = Math.ceil(ctx.sampleRate * duration);

    const buffer = ctx.createBuffer(
        1,
        length,
        ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const start = ctx.currentTime + delay;

    source.buffer = buffer;

    filter.type = "lowpass";
    filter.frequency.value = 1100;

    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(start);
    source.stop(start + duration);
}

/* SOUND EFFECTS */

function playChessSound(type) {
    if (!soundEnabled) return;

    switch (type) {

        case "select":
            playTone(720, 0.055, {
                type: "sine",
                volume: 0.035,
                endFrequency: 560
            });
            break;

        case "move":
            playNoise(0.085, 0.045);
            playTone(155, 0.09, {
                type: "triangle",
                volume: 0.065,
                endFrequency: 95
            });
            break;

        case "capture":
            playNoise(0.16, 0.085);
            playTone(105, 0.19, {
                type: "triangle",
                volume: 0.11,
                endFrequency: 48
            });
            break;

        case "objective":
            playTone(660, 0.22, {
                volume: 0.065,
                delay: 0
            });
            playTone(880, 0.28, {
                volume: 0.07,
                delay: 0.12
            });
            playTone(1180, 0.4, {
                volume: 0.055,
                delay: 0.25
            });
            break;

        case "castle":
            playTone(160, 0.12, {
                type: "triangle",
                volume: 0.065,
                delay: 0
            });
            playTone(205, 0.13, {
                type: "triangle",
                volume: 0.065,
                delay: 0.13
            });
            break;

        case "enpassant":
            playNoise(0.14, 0.07);
            playTone(125, 0.16, {
                type: "triangle",
                volume: 0.09,
                endFrequency: 65
            });
            playTone(620, 0.2, {
                volume: 0.035,
                delay: 0.1,
                endFrequency: 420
            });
            break;

        case "promotion":
            playTone(440, 0.32, {
                volume: 0.055,
                delay: 0
            });
            playTone(660, 0.32, {
                volume: 0.06,
                delay: 0.12
            });
            playTone(880, 0.38, {
                volume: 0.065,
                delay: 0.24
            });
            playTone(1320, 0.55, {
                volume: 0.045,
                delay: 0.38
            });
            break;

        case "check":
            playTone(440, 0.2, {
                type: "triangle",
                volume: 0.07,
                endFrequency: 330
            });
            break;

        case "checkmate":
            playTone(330, 0.42, {
                type: "triangle",
                volume: 0.09,
                delay: 0
            });
            playTone(247, 0.48, {
                type: "triangle",
                volume: 0.085,
                delay: 0.22
            });
            playTone(165, 0.8, {
                type: "sine",
                volume: 0.075,
                delay: 0.48,
                endFrequency: 82
            });
            break;

        case "draw":
            playTone(440, 0.35, {
                volume: 0.055,
                delay: 0
            });
            playTone(392, 0.5, {
                volume: 0.05,
                delay: 0.2
            });
            break;
    }
}

/* SOUND CONTROL */

function createSoundControl() {
    const frame = document.querySelector(".chessboard-frame");

    if (!frame || document.getElementById("learn-sound-toggle")) {
        return;
    }

    const button = document.createElement("button");

    button.type = "button";
    button.id = "learn-sound-toggle";
    button.className = "learn-sound-toggle";

    function updateSoundButton() {
        button.innerHTML = soundEnabled
            ? '<span>♫</span> Sound on'
            : '<span>♪</span> Sound off';

        button.setAttribute(
            "aria-label",
            soundEnabled ? "Turn sounds off" : "Turn sounds on"
        );

        button.setAttribute("aria-pressed", String(soundEnabled));
    }

    button.addEventListener("click", () => {
        soundEnabled = !soundEnabled;

        try {
            localStorage.setItem(
                "chessora-learn-sound",
                soundEnabled ? "on" : "off"
            );
        } catch {
            // Sound control still works without local storage.
        }

        updateSoundButton();

        if (soundEnabled) {
            playChessSound("select");
        }
    });

    updateSoundButton();

    frame.appendChild(button);
}


const files = "abcdefgh";

const standardPosition =
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

/* LESSONS */

const lessons = [
    {
        title: "The chessboard",
        short: "The board",
        description:
            "Sixty-four squares. Eight files. Eight ranks. Every game begins here.",
        details: [
            "Files run vertically, from a to h.",
            "Ranks run horizontally, from 1 to 8.",
            "Every square has its own coordinate."
        ],
        hint: "Select any square to discover its coordinates.",
        objective: "Find the a1 square on the board.",
        caption: "64 SQUARES",
        status: "EXPLORE THE BOARD",
        fen: "8/8/8/8/8/8/8/8",
        mode: "coordinates"
    },
    {
        title: "The starting position",
        short: "Starting position",
        description:
            "Each side begins with sixteen pieces, arranged in the same formation.",
        details: [
            "Eight pawns stand in front.",
            "Rooks occupy the corners, with knights beside them.",
            "The queen starts on her own colour. The king stands beside her."
        ],
        hint: "Select a piece to identify it.",
        objective: "Identify the white king on e1.",
        caption: "THE INITIAL POSITION",
        status: "READY TO BEGIN",
        fen: standardPosition,
        mode: "identify"
    },
    {
        title: "Taking turns",
        short: "Taking turns",
        description:
            "White always makes the first move. Then both players alternate, one move at a time.",
        details: [
            "White moves first.",
            "A player normally moves one piece per turn.",
            "You cannot skip your turn or move an opponent's piece."
        ],
        hint: "Try moving the white pawn from e2 to e4.",
        objective: "Make the first move: e2 to e4.",
        caption: "WHITE MOVES FIRST",
        status: "WHITE TO MOVE",
        fen: standardPosition,
        mode: "normal",
        focus: "e2"
    },
    {
        title: "How pieces move",
        short: "Piece movement",
        description:
            "Every piece follows its own pattern. Select one to reveal the squares it can reach.",
        details: [
            "The rook travels in straight lines.",
            "The bishop moves diagonally. The queen combines both.",
            "The knight moves in an L-shape and can jump over pieces.",
            "The king moves one square. Pawns move forward."
        ],
        hint: "Choose a piece on the board to explore its movement.",
        objective: "Select the knight on f3 and reveal its legal moves.",
        caption: "THE SIX PIECES",
        status: "SELECT A PIECE",
        fen: "4k3/8/8/8/3Q4/2B2N2/R7/4K3",
        mode: "normal"
    },
    {
        title: "Capturing",
        short: "Captures",
        description:
            "Capture an opposing piece by moving onto its square. A captured piece leaves the board.",
        details: [
            "Most pieces capture in the same way they move.",
            "A pawn captures diagonally, not straight ahead.",
            "You cannot capture your own pieces."
        ],
        hint: "Select the bishop on c4, then capture the pawn on f7.",
        objective: "Capture the pawn on f7 with your bishop.",
        caption: "A CAPTURE",
        status: "WHITE TO MOVE",
        fen: "4k3/5p2/8/8/2B5/8/8/4K3",
        mode: "normal"
    },
    {
        title: "Castling",
        short: "Castling",
        description:
            "Castling is a special move involving the king and a rook. Both pieces move in a single turn.",
        details: [
            "The king moves two squares towards the rook.",
            "The rook moves to the square the king crossed.",
            "Neither piece may have moved before.",
            "The squares between them must be empty. The king cannot castle out of, through, or into check."
        ],
        hint: "Try moving the king from e1 to g1.",
        objective: "Castle kingside: move the king from e1 to g1.",
        caption: "KINGSIDE CASTLING",
        status: "WHITE TO MOVE",
        fen: "4k3/8/8/8/8/8/8/4K2R",
        mode: "castle"
    },
    {
        title: "En passant",
        short: "En passant",
        description:
            "A special pawn capture. It is possible when an opposing pawn moves two squares forward from its starting square and passes beside yours.",
        details: [
            "Your pawn must be on its fifth rank.",
            "The opposing pawn must just have advanced two squares.",
            "You must capture immediately on the next move."
        ],
        hint: "Move the pawn from e5 to d6 to capture en passant.",
        objective: "Capture en passant: move your pawn from e5 to d6.",
        caption: "A SPECIAL CAPTURE",
        status: "WHITE TO MOVE",
        fen: "4k3/8/8/3pP3/8/8/8/4K3",
        mode: "enpassant"
    },
    {
        title: "Pawn promotion",
        short: "Promotion",
        description:
            "When a pawn reaches the opposite end of the board, it must be promoted to another piece.",
        details: [
            "A pawn reaching the eighth rank is promoted.",
            "You can choose a queen, rook, bishop or knight.",
            "Promotion is not limited to pieces already captured."
        ],
        hint: "Move the pawn from a7 to a8 to see its promotion.",
        objective: "Promote the pawn on a7 to a new piece.",
        caption: "THE PAWN'S LAST RANK",
        status: "WHITE TO MOVE",
        fen: "7k/P7/8/8/8/8/8/4K3",
        mode: "promotion"
    },
    {
        title: "Check & checkmate",
        short: "Checkmate",
        description:
            "Check means the king is under attack. Checkmate means there is no legal way to escape that attack.",
        details: [
            "A player must respond to check.",
            "The king can move, the attacking piece can be captured, or the attack can sometimes be blocked.",
            "When no legal response exists, the game ends in checkmate."
        ],
        hint: "The black king is checkmated in this position.",
        objective: "Study the position and understand why Black has no legal escape.",
        caption: "CHECKMATE",
        status: "WHITE WINS",
        fen: "7k/6Q1/5K2/8/8/8/8/8",
        mode: "static"
    },
    {
        title: "Draws",
        short: "Draws",
        description:
            "Not every chess game ends with a winner. Several situations can lead to a draw.",
        details: [
            "Stalemate: the player has no legal move, but their king is not in check.",
            "Agreement: both players agree to a draw.",
            "Other rules include threefold repetition and the fifty-move rule."
        ],
        hint: "This is stalemate: Black has no legal move, but the king is not in check.",
        objective: "Confirm that Black has no legal move and is not in check.",
        caption: "STALEMATE",
        status: "DRAW",
        fen: "7k/5K2/6Q1/8/8/8/8/8",
        mode: "static"
    }
];

/* GAME STATE */

let currentLesson = 0;

let board = [];
let selectedSquare = null;
let possibleMoves = [];
let lastMove = [];

let currentTurn = "white";
let enPassantTarget = null;

let castlingRights = {
    whiteKingSide: false,
    whiteQueenSide: false,
    blackKingSide: false,
    blackQueenSide: false
};

let gameOver = false;
let promotionPending = false;
let promotionResolver = null;

let objectiveComplete = false;

/* BOARD HELPERS */

function parseFEN(fen) {
    return fen.split("/").map(row => {
        const result = [];

        for (const character of row) {
            if (/\d/.test(character)) {
                for (let i = 0; i < Number(character); i++) {
                    result.push(null);
                }
            } else {
                result.push(character);
            }
        }

        return result;
    });
}

function cloneBoard(position = board) {
    return position.map(row => [...row]);
}

function squareToPosition(square) {
    return {
        row: 8 - Number(square[1]),
        col: files.indexOf(square[0])
    };
}

function positionToSquare(row, col) {
    return files[col] + (8 - row);
}

function insideBoard(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
}

function getColor(piece) {
    if (!piece) return null;

    return piece === piece.toUpperCase() ? "white" : "black";
}

function getPieceName(piece) {
    const names = {
        k: "King",
        q: "Queen",
        r: "Rook",
        b: "Bishop",
        n: "Knight",
        p: "Pawn"
    };

    return names[piece.toLowerCase()];
}

function oppositeColor(color) {
    return color === "white" ? "black" : "white";
}

function findKing(color, position = board) {
    const king = color === "white" ? "K" : "k";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (position[row][col] === king) {
                return { row, col };
            }
        }
    }

    return null;
}

/* OBJECTIVES */

function completeObjective() {
    if (objectiveComplete) return;

    objectiveComplete = true;
    playChessSound("objective");

    const objectiveText = lessonHint.querySelector(".objective-text");
    const objectiveStatus = lessonHint.querySelector(".objective-status");
    const objectiveButton = lessonHint.querySelector(".objective-confirm");

    if (objectiveText) {
        objectiveText.textContent = "Objective complete";
    }

    if (objectiveStatus) {
        objectiveStatus.textContent = "✓";
        objectiveStatus.classList.add("is-complete");
    }

    if (objectiveButton) {
        objectiveButton.textContent = "Completed ✓";
        objectiveButton.disabled = true;
    }
}

function renderObjective(lesson) {
    lessonHint.querySelector(".lesson-objective")?.remove();

    const objective = document.createElement("div");
    objective.className = "lesson-objective";

    const label = document.createElement("span");
    label.className = "objective-label";
    label.textContent = "YOUR OBJECTIVE";

    const content = document.createElement("div");
    content.className = "objective-content";

    const text = document.createElement("span");
    text.className = "objective-text";
    text.textContent = lesson.objective;

    const status = document.createElement("span");
    status.className = "objective-status";
    status.textContent = "○";

    content.append(text, status);
    objective.append(label, content);

    if (lesson.mode === "static") {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "objective-confirm";
        button.textContent = "I understand";

        button.addEventListener("click", completeObjective);

        objective.appendChild(button);
    }

    lessonHint.appendChild(objective);
}

function checkMoveObjective(fromSquare, targetSquare, move) {
    const lesson = lessons[currentLesson];

    if (lesson.mode === "normal" && currentLesson === 2) {
        return fromSquare === "e2" && targetSquare === "e4";
    }

    if (currentLesson === 4) {
        return fromSquare === "c4" && targetSquare === "f7";
    }

    if (currentLesson === 5) {
        return fromSquare === "e1" &&
            targetSquare === "g1" &&
            move.special === "castle";
    }

    if (currentLesson === 6) {
        return fromSquare === "e5" &&
            targetSquare === "d6" &&
            move.special === "enpassant";
    }

    if (currentLesson === 7) {
        return fromSquare === "a7" && targetSquare === "a8";
    }

    return false;
}

/* ATTACK DETECTION */

function isSquareAttacked(row, col, attackingColor, position = board) {
    const pawnDirection = attackingColor === "white" ? -1 : 1;
    const pawnRow = row - pawnDirection;

    for (const offset of [-1, 1]) {
        const pawnCol = col + offset;

        if (
            insideBoard(pawnRow, pawnCol) &&
            position[pawnRow][pawnCol] &&
            position[pawnRow][pawnCol].toLowerCase() === "p" &&
            getColor(position[pawnRow][pawnCol]) === attackingColor
        ) {
            return true;
        }
    }

    const knightOffsets = [
        [2, 1], [2, -1], [-2, 1], [-2, -1],
        [1, 2], [1, -2], [-1, 2], [-1, -2]
    ];

    for (const [dr, dc] of knightOffsets) {
        const targetRow = row + dr;
        const targetCol = col + dc;

        if (!insideBoard(targetRow, targetCol)) continue;

        const piece = position[targetRow][targetCol];

        if (
            piece &&
            piece.toLowerCase() === "n" &&
            getColor(piece) === attackingColor
        ) {
            return true;
        }
    }

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;

            const targetRow = row + dr;
            const targetCol = col + dc;

            if (!insideBoard(targetRow, targetCol)) continue;

            const piece = position[targetRow][targetCol];

            if (
                piece &&
                piece.toLowerCase() === "k" &&
                getColor(piece) === attackingColor
            ) {
                return true;
            }
        }
    }

    const directions = [
        [1, 0, "rq"], [-1, 0, "rq"],
        [0, 1, "rq"], [0, -1, "rq"],
        [1, 1, "bq"], [1, -1, "bq"],
        [-1, 1, "bq"], [-1, -1, "bq"]
    ];

    for (const [dr, dc, allowed] of directions) {
        let targetRow = row + dr;
        let targetCol = col + dc;

        while (insideBoard(targetRow, targetCol)) {
            const piece = position[targetRow][targetCol];

            if (piece) {
                if (
                    getColor(piece) === attackingColor &&
                    allowed.includes(piece.toLowerCase())
                ) {
                    return true;
                }

                break;
            }

            targetRow += dr;
            targetCol += dc;
        }
    }

    return false;
}

function isKingInCheck(color, position = board) {
    const king = findKing(color, position);

    if (!king) return false;

    return isSquareAttacked(
        king.row,
        king.col,
        oppositeColor(color),
        position
    );
}

/* BASIC MOVEMENT */

function getPseudoMoves(row, col, position = board) {
    const piece = position[row][col];

    if (!piece) return [];

    const color = getColor(piece);
    const type = piece.toLowerCase();

    const moves = [];

    function add(targetRow, targetCol) {
        if (!insideBoard(targetRow, targetCol)) return;

        const target = position[targetRow][targetCol];

        if (target && getColor(target) === color) return;
        if (target && target.toLowerCase() === "k") return;

        moves.push({ row: targetRow, col: targetCol });
    }

    function slide(directions) {
        directions.forEach(([dr, dc]) => {
            let targetRow = row + dr;
            let targetCol = col + dc;

            while (insideBoard(targetRow, targetCol)) {
                const target = position[targetRow][targetCol];

                if (target && getColor(target) === color) break;

                if (!target || target.toLowerCase() !== "k") {
                    moves.push({ row: targetRow, col: targetCol });
                }

                if (target) break;

                targetRow += dr;
                targetCol += dc;
            }
        });
    }

    if (type === "r" || type === "q") {
        slide([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    }

    if (type === "b" || type === "q") {
        slide([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    }

    if (type === "n") {
        [
            [2, 1], [2, -1], [-2, 1], [-2, -1],
            [1, 2], [1, -2], [-1, 2], [-1, -2]
        ].forEach(([dr, dc]) => add(row + dr, col + dc));
    }

    if (type === "k") {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                add(row + dr, col + dc);
            }
        }
    }

    if (type === "p") {
        const direction = color === "white" ? -1 : 1;
        const startRow = color === "white" ? 6 : 1;
        const oneStep = row + direction;

        if (insideBoard(oneStep, col) && !position[oneStep][col]) {
            moves.push({ row: oneStep, col });

            const twoStep = row + direction * 2;

            if (
                row === startRow &&
                insideBoard(twoStep, col) &&
                !position[twoStep][col]
            ) {
                moves.push({ row: twoStep, col });
            }
        }

        for (const offset of [-1, 1]) {
            const targetRow = row + direction;
            const targetCol = col + offset;

            if (!insideBoard(targetRow, targetCol)) continue;

            const target = position[targetRow][targetCol];

            if (
                target &&
                getColor(target) !== color &&
                target.toLowerCase() !== "k"
            ) {
                moves.push({ row: targetRow, col: targetCol });
            }

            if (
                enPassantTarget &&
                enPassantTarget.row === targetRow &&
                enPassantTarget.col === targetCol &&
                !target
            ) {
                moves.push({
                    row: targetRow,
                    col: targetCol,
                    special: "enpassant"
                });
            }
        }
    }

    return moves;
}

/* APPLY A MOVE TO A TEMPORARY BOARD */

function applyMoveToPosition(position, fromRow, fromCol, move) {
    const next = cloneBoard(position);
    const piece = next[fromRow][fromCol];

    next[move.row][move.col] = piece;
    next[fromRow][fromCol] = null;

    if (move.special === "enpassant") {
        const capturedPawnRow = piece === "P" ? move.row + 1 : move.row - 1;
        next[capturedPawnRow][move.col] = null;
    }

    if (move.special === "castle") {
        const rookFromCol = move.col === 6 ? 7 : 0;
        const rookToCol = move.col === 6 ? 5 : 3;

        next[fromRow][rookToCol] = next[fromRow][rookFromCol];
        next[fromRow][rookFromCol] = null;
    }

    if (piece === "P" && move.row === 0) next[move.row][move.col] = "Q";
    if (piece === "p" && move.row === 7) next[move.row][move.col] = "q";

    return next;
}

/* CASTLING */

function getCastlingMoves(row, col, color) {
    const moves = [];

    const homeRow = color === "white" ? 7 : 0;
    const king = color === "white" ? "K" : "k";
    const rook = color === "white" ? "R" : "r";
    const enemy = oppositeColor(color);

    if (
        row !== homeRow ||
        col !== 4 ||
        board[row][col] !== king ||
        isKingInCheck(color)
    ) {
        return moves;
    }

    const kingSideRight = color === "white"
        ? castlingRights.whiteKingSide
        : castlingRights.blackKingSide;

    if (
        kingSideRight &&
        board[homeRow][5] === null &&
        board[homeRow][6] === null &&
        board[homeRow][7] === rook &&
        !isSquareAttacked(homeRow, 5, enemy) &&
        !isSquareAttacked(homeRow, 6, enemy)
    ) {
        moves.push({ row: homeRow, col: 6, special: "castle" });
    }

    const queenSideRight = color === "white"
        ? castlingRights.whiteQueenSide
        : castlingRights.blackQueenSide;

    if (
        queenSideRight &&
        board[homeRow][1] === null &&
        board[homeRow][2] === null &&
        board[homeRow][3] === null &&
        board[homeRow][0] === rook &&
        !isSquareAttacked(homeRow, 3, enemy) &&
        !isSquareAttacked(homeRow, 2, enemy)
    ) {
        moves.push({ row: homeRow, col: 2, special: "castle" });
    }

    return moves;
}

/* LEGAL MOVES */

function getLegalMoves(row, col) {
    const piece = board[row][col];

    if (!piece) return [];

    const color = getColor(piece);

    if (color !== currentTurn) return [];

    let moves = getPseudoMoves(row, col);

    if (piece.toLowerCase() === "k") {
        moves = moves.concat(getCastlingMoves(row, col, color));
    }

    return moves.filter(move => {
        const next = applyMoveToPosition(board, row, col, move);
        return !isKingInCheck(color, next);
    });
}

function hasAnyLegalMoves(color) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = board[row][col];

            if (!piece || getColor(piece) !== color) continue;

            if (getLegalMovesForColor(row, col, color).length > 0) {
                return true;
            }
        }
    }

    return false;
}

function getLegalMovesForColor(row, col, color) {
    const piece = board[row][col];

    if (!piece || getColor(piece) !== color) return [];

    const originalTurn = currentTurn;
    currentTurn = color;

    const moves = getLegalMoves(row, col);

    currentTurn = originalTurn;

    return moves;
}

/* GAME STATUS */

function getGameState() {
    const inCheck = isKingInCheck(currentTurn);
    const hasMoves = hasAnyLegalMoves(currentTurn);

    if (!hasMoves && inCheck) {
        return {
            type: "checkmate",
            text: `CHECKMATE · ${currentTurn === "white" ? "BLACK" : "WHITE"} WINS`
        };
    }

    if (!hasMoves && !inCheck) {
        return { type: "stalemate", text: "STALEMATE · DRAW" };
    }

    if (inCheck) {
        return {
            type: "check",
            text: `${currentTurn.toUpperCase()} IN CHECK`
        };
    }

    return {
        type: "normal",
        text: `${currentTurn.toUpperCase()} TO MOVE`
    };
}

function updateGameStatus() {
    const lesson = lessons[currentLesson];

    if (lesson.mode === "coordinates" || lesson.mode === "identify") {
        boardStatus.textContent = lesson.status;
        return;
    }

    const state = getGameState();
    boardStatus.textContent = lesson.mode === "static" ? lesson.status : state.text;

    if (
        state.type === "checkmate" ||
        state.type === "stalemate" ||
        lesson.mode === "static"
    ) {
        gameOver = true;
    }
}

/* GAME RESULT MESSAGE */

function showGameResult(type) {
    const frame = document.querySelector(".chessboard-frame");

    if (!frame || frame.querySelector(".game-result-overlay")) return;

    const isMate = type === "checkmate";
    const sideWithoutMoves = currentTurn === "white" ? "White" : "Black";

    const overlay = document.createElement("div");
    overlay.className = "promotion-overlay game-result-overlay";

    const panel = document.createElement("div");
    panel.className = "promotion-panel game-result-panel";

    const heading = document.createElement("div");
    heading.className = "promotion-heading";
    heading.textContent = isMate ? "THE GAME IS OVER" : "THE GAME IS DRAWN";

    const title = document.createElement("h3");
    title.textContent = isMate ? "Checkmate" : "Stalemate";

    const description = document.createElement("p");
    description.textContent = isMate
        ? "The king is in check and no legal move can save it. The game has ended."
        : `${sideWithoutMoves} has no legal moves, but their king is not in check. The game is a draw.`;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "game-result-dismiss";
    button.textContent = "Study the position";

    button.addEventListener("click", () => {
        overlay.classList.remove("is-visible");

        setTimeout(() => overlay.remove(), 250);
    });

    panel.append(heading, title, description, button);
    overlay.appendChild(panel);
    frame.appendChild(overlay);

    requestAnimationFrame(() => {
        overlay.classList.add("is-visible");
    });
}

/* ANIMATION HELPERS */

/* PROMOTION CHOOSER */

function cancelPromotion() {
    if (!promotionResolver) return;

    const resolver = promotionResolver;
    promotionResolver = null;

    document.querySelector(".promotion-overlay")?.remove();

    promotionPending = false;
    resolver(null);
}

function choosePromotion(color) {
    return new Promise(resolve => {
        promotionPending = true;
        promotionResolver = resolve;

        const overlay = document.createElement("div");
        overlay.className = "promotion-overlay";

        const panel = document.createElement("div");
        panel.className = "promotion-panel";

        const heading = document.createElement("div");
        heading.className = "promotion-heading";
        heading.textContent = "A NEW BEGINNING";

        const title = document.createElement("h3");
        title.textContent = "Choose your piece";

        const description = document.createElement("p");
        description.textContent = "Your pawn has reached the final rank.";

        const choices = document.createElement("div");
        choices.className = "promotion-choices";

        const availablePieces = ["Q", "R", "B", "N"];

        const finish = choice => {
            if (!promotionResolver) return;

            const resolver = promotionResolver;

            promotionResolver = null;
            promotionPending = false;

            overlay.remove();

            resolver(color === "white" ? choice : choice.toLowerCase());
        };

        availablePieces.forEach(type => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "promotion-choice";
            button.setAttribute("aria-label", `Promote to ${getPieceName(type)}`);

            const symbol = document.createElement("span");
            symbol.className = color === "white"
                ? "promotion-piece white-piece"
                : "promotion-piece black-piece";

            const piece = color === "white" ? type : type.toLowerCase();
            symbol.textContent = symbols[piece];

            const name = document.createElement("span");
            name.className = "promotion-piece-name";
            name.textContent = getPieceName(type);

            button.append(symbol, name);
            button.addEventListener("click", () => finish(type));

            choices.appendChild(button);
        });

        panel.append(heading, title, description, choices);
        overlay.appendChild(panel);

        document.querySelector(".chessboard-frame").appendChild(overlay);

        requestAnimationFrame(() => overlay.classList.add("is-visible"));

        choices.querySelector("button")?.focus();
    });
}

/* BOARD RENDERING */


/* 3D BOARD RENDERING */

function renderBoard(action = null) {
    if (!learn3D) return;

    const checkedKing = isKingInCheck(currentTurn)
        ? findKing(currentTurn)
        : null;

    const checkedKingSquare = checkedKing
        ? positionToSquare(checkedKing.row, checkedKing.col)
        : null;

    const lesson = lessons[currentLesson];

    learn3D.render({
        board,
        selectedSquare,
        possibleMoves,
        lastMove,
        checkedKingSquare,
        focusSquare: lesson.focus || null
    }, action);
}


/* SELECTION */

function selectPiece(row, col) {
    const square = positionToSquare(row, col);
    const piece = board[row][col];

    if (!piece) return;
    playChessSound("select");

    selectedSquare = square;

    if (lessons[currentLesson].mode === "identify") {
        possibleMoves = [];

        boardInstruction.textContent =
            `${getColor(piece).toUpperCase()} ${getPieceName(piece)}`;

        if (square === "e1" && piece === "K") {
            completeObjective();
        }

        renderBoard();
        return;
    }

    possibleMoves = getLegalMoves(row, col);

    boardInstruction.textContent =
        `${getPieceName(piece)} selected · Choose a highlighted square`;

    if (currentLesson === 3 && square === "f3" && piece === "N") {
        completeObjective();
    }

    if (possibleMoves.length === 0) {
        boardInstruction.textContent = isKingInCheck(currentTurn)
            ? "Your king is in check. Find a legal way to escape."
            : "This piece has no legal moves.";
    }

    renderBoard();
}

/* UPDATE CASTLING RIGHTS */

function updateCastlingRights(piece, fromRow, fromCol, capturedPiece, toRow, toCol) {
    if (piece === "K") {
        castlingRights.whiteKingSide = false;
        castlingRights.whiteQueenSide = false;
    }

    if (piece === "k") {
        castlingRights.blackKingSide = false;
        castlingRights.blackQueenSide = false;
    }

    if (piece === "R" && fromRow === 7 && fromCol === 0) {
        castlingRights.whiteQueenSide = false;
    }

    if (piece === "R" && fromRow === 7 && fromCol === 7) {
        castlingRights.whiteKingSide = false;
    }

    if (piece === "r" && fromRow === 0 && fromCol === 0) {
        castlingRights.blackQueenSide = false;
    }

    if (piece === "r" && fromRow === 0 && fromCol === 7) {
        castlingRights.blackKingSide = false;
    }

    if (capturedPiece === "R" && toRow === 7 && toCol === 0) {
        castlingRights.whiteQueenSide = false;
    }

    if (capturedPiece === "R" && toRow === 7 && toCol === 7) {
        castlingRights.whiteKingSide = false;
    }

    if (capturedPiece === "r" && toRow === 0 && toCol === 0) {
        castlingRights.blackQueenSide = false;
    }

    if (capturedPiece === "r" && toRow === 0 && toCol === 7) {
        castlingRights.blackKingSide = false;
    }
}

/* MAKE A MOVE */

async function makeMove(move) {
    if (promotionPending) return;

    const start = squareToPosition(selectedSquare);
    const piece = board[start.row][start.col];

    const fromSquare = selectedSquare;
    const targetSquare = positionToSquare(move.row, move.col);

    const color = getColor(piece);

    /* EN PASSANT CAPTURE SQUARE */

    const enPassantCapturedRow =
        color === "white" ? move.row + 1 : move.row - 1;

    const capturedPiece = move.special === "enpassant"
        ? board[enPassantCapturedRow][move.col]
        : board[move.row][move.col];

    const isPromotion =
        piece.toLowerCase() === "p" &&
        (move.row === 0 || move.row === 7);

    const completesMoveObjective =
        checkMoveObjective(fromSquare, targetSquare, move);

    let promotionPiece = null;

    if (isPromotion) {
        promotionPiece = await choosePromotion(color);
        if (!promotionPiece) return;
    }

    /* EXACT 3D ANIMATION DATA */

    const animationAction = {
        from: fromSquare,
        to: targetSquare,

        capturedSquare: move.special === "enpassant"
            ? positionToSquare(
                color === "white" ? move.row + 1 : move.row - 1,
                move.col
            )
            : capturedPiece
                ? targetSquare
                : null,

        promotionPiece: isPromotion ? promotionPiece : null,

        rookFrom: null,
        rookTo: null
    };

    if (move.special === "castle") {
        const rookFromCol = move.col === 6 ? 7 : 0;
        const rookToCol = move.col === 6 ? 5 : 3;

        animationAction.rookFrom = positionToSquare(
            start.row,
            rookFromCol
        );

        animationAction.rookTo = positionToSquare(
            start.row,
            rookToCol
        );
    }



    updateCastlingRights(
        piece,
        start.row,
        start.col,
        capturedPiece,
        move.row,
        move.col
    );


    /* MOVE THE MAIN PIECE */

    /* MOVE THE MAIN PIECE */

    /* PROMOTE THE PAWN IF NECESSARY */
    board[move.row][move.col] = isPromotion
        ? promotionPiece
        : piece;

    board[start.row][start.col] = null;

    /* REMOVE THE EN PASSANT CAPTURED PAWN */

    if (move.special === "enpassant") {
        board[enPassantCapturedRow][move.col] = null;
    }

    /* MOVE THE ROOK DURING CASTLING */

    if (move.special === "castle") {
        const rookFromCol = move.col === 6 ? 7 : 0;
        const rookToCol = move.col === 6 ? 5 : 3;

        const rook = board[start.row][rookFromCol];

        board[start.row][rookToCol] = rook;
        board[start.row][rookFromCol] = null;
    }


    enPassantTarget = null;

    if (
        piece.toLowerCase() === "p" &&
        Math.abs(move.row - start.row) === 2
    ) {
        enPassantTarget = {
            row: (move.row + start.row) / 2,
            col: move.col
        };
    }

    lastMove = [fromSquare, targetSquare];

    if (move.special === "castle") {
        lastMove.push(
            animationAction.rookFrom,
            animationAction.rookTo
        );
    }

    selectedSquare = null;
    possibleMoves = [];

    currentTurn = oppositeColor(currentTurn);

    updateGameStatus();

    const state = getGameState();
    /* PLAY THE CORRECT MOVE SOUND */

    if (state.type === "checkmate") {
        playChessSound("checkmate");
    }
    else if (state.type === "stalemate") {
        playChessSound("draw");
    }
    else if (isPromotion) {
        playChessSound("promotion");
    }
    else if (move.special === "castle") {
        playChessSound("castle");
    }
    else if (move.special === "enpassant") {
        playChessSound("enpassant");
    }
    else if (capturedPiece) {
        playChessSound("capture");
    }
    else if (state.type === "check") {
        playChessSound("check");
    }
    else {
        playChessSound("move");
    }

    if (state.type === "checkmate") {
        boardInstruction.textContent = state.text;
    } else if (state.type === "stalemate") {
        boardInstruction.textContent = "No legal moves remain. The game is a draw.";
    } else if (state.type === "check") {
        boardInstruction.textContent =
            `${currentTurn.toUpperCase()} is in check. Find a legal response.`;
    } else if (move.special === "castle") {
        boardInstruction.textContent =
            "Castling complete. The king and rook moved together.";
    } else if (move.special === "enpassant") {
        boardInstruction.textContent =
            "En passant complete. The passing pawn has been captured.";
    } else if (isPromotion) {
        boardInstruction.textContent =
            `Promotion complete. Your pawn is now a ${getPieceName(promotionPiece)}.`;
    } else if (capturedPiece) {
        boardInstruction.textContent =
            `${getPieceName(piece)} captured the ${getPieceName(capturedPiece)} on ${targetSquare}.`;
    } else {
        boardInstruction.textContent =
            `${getPieceName(piece)} moved to ${targetSquare}.`;
    }

    if (completesMoveObjective && (!isPromotion || promotionPiece)) {
        completeObjective();
    }

    renderBoard(animationAction);



    if (state.type === "checkmate" || state.type === "stalemate") {
        showGameResult(state.type);
    }
}

/* CLICK HANDLING */

function handleSquareClick(row, col) {
    if (promotionPending) return;

    const coordinate = positionToSquare(row, col);
    const lesson = lessons[currentLesson];

    if (lesson.mode === "coordinates") {
        boardInstruction.textContent =
            `${coordinate.toUpperCase()} · File ${coordinate[0].toUpperCase()} · Rank ${coordinate[1]}`;

        if (coordinate === "a1") {
            completeObjective();
        }

        return;
    }

    if (lesson.mode === "static" || gameOver) return;

    if (selectedSquare) {
        const move = possibleMoves.find(item =>
            item.row === row && item.col === col
        );

        if (move) {
            makeMove(move);
            return;
        }

        if (selectedSquare === coordinate) {
            selectedSquare = null;
            possibleMoves = [];

            boardInstruction.textContent = "Select a piece.";

            renderBoard();
            return;
        }
    }

    const piece = board[row][col];

    if (!piece) {
        selectedSquare = null;
        possibleMoves = [];

        boardInstruction.textContent = "Select a piece.";

        renderBoard();
        return;
    }

    if (lesson.mode === "identify") {
        selectPiece(row, col);
        return;
    }

    if (getColor(piece) !== currentTurn) {
        boardInstruction.textContent =
            `${currentTurn.toUpperCase()} to move. Select one of your own pieces.`;

        return;
    }

    selectPiece(row, col);
}

/* LESSON NAVIGATION */

function renderNavigation() {
    navigationElement.innerHTML = "";

    lessons.forEach((lesson, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "lesson-nav-item";

        if (index === currentLesson) {
            button.classList.add("active");
        }

        button.innerHTML = `
            <span class="nav-number">${String(index + 1).padStart(2, "0")}</span>
            <span class="nav-title">${lesson.short}</span>
        `;

        button.addEventListener("click", () => loadLesson(index));

        navigationElement.appendChild(button);
    });
}

/* LOAD LESSON */

function loadLesson(index) {
    cancelPromotion();

    document.querySelector(".game-result-overlay")?.remove();

    currentLesson = Math.max(0, Math.min(index, lessons.length - 1));

    const lesson = lessons[currentLesson];

    objectiveComplete = false;

    board = parseFEN(lesson.fen);

    selectedSquare = null;
    possibleMoves = [];
    lastMove = [];

    currentTurn = lesson.mode === "static" ? "black" : "white";

    enPassantTarget = null;
    gameOver = false;

    castlingRights = {
        whiteKingSide: false,
        whiteQueenSide: false,
        blackKingSide: false,
        blackQueenSide: false
    };

    if (lesson.fen === standardPosition) {
        castlingRights = {
            whiteKingSide: true,
            whiteQueenSide: true,
            blackKingSide: true,
            blackQueenSide: true
        };
    }

    if (lesson.mode === "castle") {
        castlingRights.whiteKingSide = true;
    }

    if (lesson.mode === "enpassant") {
        enPassantTarget = squareToPosition("d6");
    }

    lessonNumber.textContent =
        `LESSON ${String(currentLesson + 1).padStart(2, "0")}`;

    lessonTitle.textContent = lesson.title;
    lessonDescription.textContent = lesson.description;

    lessonDetails.innerHTML = "";

    lesson.details.forEach(detail => {
        const item = document.createElement("div");

        item.className = "detail-item";
        item.innerHTML = `
            <span class="detail-marker"></span>
            <span class="detail-text"></span>
        `;

        item.querySelector(".detail-text").textContent = detail;

        lessonDetails.appendChild(item);
    });

    const hintCopy = lessonHint.querySelector(".hint-copy");

    if (hintCopy) {
        hintCopy.textContent = lesson.hint;
    } else {
        const hintText = lessonHint.querySelector("span:last-child");

        if (hintText) {
            hintText.classList.add("hint-copy");
            hintText.textContent = lesson.hint;
        }
    }

    renderObjective(lesson);

    lessonCount.textContent =
        `${String(currentLesson + 1).padStart(2, "0")} / ${lessons.length}`;

    progressFill.style.width =
        `${((currentLesson + 1) / lessons.length) * 100}%`;

    boardCaption.textContent = lesson.caption;

    boardInstruction.textContent =
        lesson.mode === "coordinates"
            ? "Select a square"
            : lesson.mode === "static"
                ? "Study the position"
                : "Select a piece";

    previousButton.disabled = currentLesson === 0;

    nextButton.innerHTML =
        currentLesson === lessons.length - 1
            ? `Start again <span>↻</span>`
            : `Next lesson <span>→</span>`;

    updateGameStatus();

    renderNavigation();
    renderBoard();

    if (lesson.mode === "static") {
        const state = getGameState();

        if (state.type === "checkmate" || state.type === "stalemate") {
            showGameResult(state.type);
        }
    }
}

/* BUTTONS */

previousButton.addEventListener("click", () => {
    loadLesson(currentLesson - 1);
});

nextButton.addEventListener("click", () => {
    if (currentLesson === lessons.length - 1) {
        loadLesson(0);
    } else {
        loadLesson(currentLesson + 1);
    }
});

resetButton.addEventListener("click", () => {
    loadLesson(currentLesson);
});

/* START */

learn3D = createLearn3D(learn3DElement, {
    onSquareClick(square) {
        const { row, col } = squareToPosition(square);
        handleSquareClick(row, col);
    }
});

createSoundControl();

loadLesson(0);