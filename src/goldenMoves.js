import "./goldenMoves.css";
import { createLearn3D } from "./learn3d.js";
import {
    createInitialPosition,
    clonePosition,
    squareToPosition,
    getLegalMoves,
    applyMove,
    isKingInCheck
} from "./goldenChessEngine.js";

/* =========================================
   ELEMENTS
========================================= */

const boardContainer = document.getElementById("golden-board");
const navigation = document.getElementById("golden-navigation");

const progressCurrent = document.getElementById("progress-current");
const progressFill = document.getElementById("progress-fill");

const lessonNumber = document.getElementById("lesson-number");
const lessonCategory = document.getElementById("lesson-category");
const lessonTitle = document.getElementById("lesson-title");
const lessonDescription = document.getElementById("lesson-description");
const lessonMove = document.getElementById("lesson-move");
const lessonDetails = document.getElementById("lesson-details");
const lessonHint = document.getElementById("lesson-hint");
const lessonObjective = document.getElementById("lesson-objective");

const boardStatus = document.getElementById("board-status");

const previousButton = document.getElementById("previous-button");
const nextButton = document.getElementById("next-button");
const resetButton = document.getElementById("reset-button");
const closingRestartButton = document.getElementById(
    "closing-restart-button"
);

/* =========================================
   INITIAL CHESS POSITION
========================================= */

const INITIAL_BOARD = [
    ["r", "n", "b", "q", "k", "b", "n", "r"],
    ["p", "p", "p", "p", "p", "p", "p", "p"],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ["P", "P", "P", "P", "P", "P", "P", "P"],
    ["R", "N", "B", "Q", "K", "B", "N", "R"]
];


/* =========================================
   THE EIGHT GOLDEN MOVES
========================================= */

const LESSONS = [
    {
        number: "01",
        category: "CENTRE CONTROL",
        title: "Claim the centre.",
        description:
            "The centre is the heart of the chessboard. " +
            "Begin by occupying it with a central pawn.",

        san: "1. e4",

        move: {
            from: "e2",
            to: "e4"
        },
        blackMove: { from: "e7", to: "e5" },

        details: [
            "Occupy a central square with your pawn.",
            "Control important squares such as d5 and f5.",
            "Open lines for your queen and bishop."
        ],

        hint:
            "A strong opening begins by fighting for the central squares.",

        objective:
            "Understand why controlling the centre gives your pieces more freedom."
    },

    {
        number: "02",
        category: "PIECE DEVELOPMENT",
        title: "Develop your knights.",
        description:
            "Your knights should enter the game early. " +
            "Bring one toward the centre instead of leaving it on its starting square.",

        san: "2. Nf3",

        move: {
            from: "g1",
            to: "f3"
        },
        blackMove: { from: "b8", to: "c6" },

        details: [
            "Develop a minor piece toward the centre.",
            "The knight attacks central squares.",
            "It also helps prepare for kingside castling."
        ],

        hint:
            "A developed knight is usually more useful than a knight waiting on the back rank.",

        objective:
            "Recognise how developing a knight improves your control of the board."
    },

    {
        number: "03",
        category: "PIECE DEVELOPMENT",
        title: "Bring out your bishops.",
        description:
            "Once the central pawn has moved, your bishop can leave its starting square. " +
            "Choose an active diagonal.",

        san: "3. Bc4",

        move: {
            from: "f1",
            to: "c4"
        },
        blackMove: { from: "f8", to: "c5" },

        details: [
            "Develop your bishop to an active diagonal.",
            "Look toward the opponent's kingside.",
            "Avoid leaving your minor pieces inactive."
        ],

        hint:
            "The bishop on c4 looks toward f7, a square that is often important in the opening.",

        objective:
            "See how a bishop becomes more active when its path is opened."
    },

    {
        number: "04",
        category: "PAWN STRUCTURE",
        title: "Support your centre.",
        description:
            "A central pawn can become a target. Supporting it helps maintain your space " +
            "and gives your position a more solid structure.",

        san: "4. d3",

        move: {
            from: "d2",
            to: "d3"
        },
        blackMove: { from: "g8", to: "f6" },

        details: [
            "Support your pawn on e4.",
            "Build a stable central pawn structure.",
            "Make room for your light-squared bishop."
        ],

        hint:
            "The centre is not only about occupying squares. It is also about keeping control of them.",

        objective:
            "Understand how pawns can support one another and protect central space."
    },

    {
        number: "05",
        category: "KING SAFETY",
        title: "Castle your king.",
        description:
            "The king is safer away from the centre. Castling moves your king toward the corner " +
            "and brings your rook closer to the game.",

        san: "5. O-O",

        move: {
            from: "e1",
            to: "g1",
            special: "castle",
            rookFrom: "h1",
            rookTo: "f1"
        },
        blackMove: { from: "e8", to: "g8", special: "castle",
            rookFrom: "h8", rookTo: "f8" },


        details: [
            "Move your king two squares toward the rook.",
            "The rook moves to the square beside the king.",
            "Castling helps protect your king."
        ],

        hint:
            "Before castling, make sure the required squares are clear and the king does not cross an attacked square.",

        objective:
            "Recognise the purpose of castling and how it changes the king's position."
    },

    {
        number: "06",
        category: "ROOK ACTIVITY",
        title: "Activate your rook.",
        description:
            "After castling, your rook is ready to become more active. " +
            "Bring it toward the centre and support your central pawn.",

        san: "6. Re1",

        move: {
            from: "f1",
            to: "e1"
        },
        blackMove: { from: "d7", to: "d6" },

        details: [
            "Move the rook away from the corner.",
            "Place it behind your central e-pawn.",
            "Prepare to use the e-file as the position develops."
        ],

        hint:
            "Rooks become especially powerful when files open and give them room to operate.",

        objective:
            "Understand why rooks should be activated after the king is safe."
    },

    {
        number: "07",
        category: "FULL DEVELOPMENT",
        title: "Develop your second knight.",
        description:
            "Your other knight should also join the game. " +
            "Bring it toward the centre to increase your control of important squares.",

        san: "7. Nc3",

        move: {
            from: "b1",
            to: "c3"
        },
        blackMove: { from: "a7", to: "a6" },

        details: [
            "Develop the remaining knight.",
            "Increase control over central squares.",
            "Bring more pieces into the game before launching an attack."
        ],

        hint:
            "A coordinated army is usually stronger than one advanced piece acting alone.",

        objective:
            "Recognise the value of completing your minor-piece development."
    },

    {
        number: "08",
        category: "KING SAFETY",
        title: "Create some breathing room.",
        description:
            "A small pawn move can improve your king's safety. " +
            "Moving the h-pawn creates an escape square on h2 for your castled king.",

        san: "8. h3",

        move: {
            from: "h2",
            to: "h3"
        },
        blackMove: { from: "h7", to: "h6" },

        details: [
            "Create a possible escape square for your king.",
            "Reduce some back-rank concerns.",
            "Remember that pawn moves can also create weaknesses."
        ],

        hint:
            "Useful pawn moves should have a purpose. Do not move pawns simply because you can.",

        objective:
            "Understand the idea of creating luft while avoiding unnecessary pawn weaknesses."
    }
];



/* =========================================
   GAME STATE
========================================= */

let position = createInitialPosition();

let currentIndex = 0;
let completedCount = 0;

let playerColor = null;
let selectedSquare = null;
let selectedMoves = [];

let lastMove = [];
let focusSquare = null;

let board3D = null;
let boardReady = false;
let isBusy = false;
let journeyComplete = false;
let hintRevealed = false;

let lessonStarts = [];

const FILES = "abcdefgh";

/* =========================================
   OPTIONAL NEW PAGE ELEMENTS
========================================= */

const sideSelection = document.getElementById("side-selection");
const learningExperience = document.getElementById("learning-experience");

const chooseWhiteButton = document.getElementById("choose-white");
const chooseBlackButton = document.getElementById("choose-black");

const hintButton = document.getElementById("hint-button");
const resetPositionButton = document.getElementById("reset-position-button");

const progressSteps = document.getElementById("progress-steps");
const completionSection = document.getElementById("completion-section");
const boardPlayerLabel =
    document.getElementById("board-player-label");

const lessonInstruction =
    document.getElementById("lesson-instruction");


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

function playNoise(duration, volume = 0.035) {
    if (!soundEnabled) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const length = Math.ceil(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = 1100;

    const start = ctx.currentTime;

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

function playChessSound(type) {
    if (!soundEnabled) return;

    switch (type) {
        case "select":
            playTone(720, 0.055, {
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

        case "castle":
            playTone(160, 0.12, {
                type: "triangle",
                volume: 0.065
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
        case "objective":
            playTone(660, 0.22, { volume: 0.065 });
            playTone(880, 0.28, {
                volume: 0.07,
                delay: 0.12
            });
            playTone(1180, 0.4, {
                volume: 0.055,
                delay: 0.25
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
                volume: 0.09
            });
            playTone(247, 0.48, {
                type: "triangle",
                volume: 0.085,
                delay: 0.22
            });
            playTone(165, 0.8, {
                volume: 0.075,
                delay: 0.48,
                endFrequency: 82
            });
            break;

        case "draw":
            playTone(440, 0.35, { volume: 0.055 });
            playTone(392, 0.5, {
                volume: 0.05,
                delay: 0.2
            });
            break;
    }
}

/* SOUND BUTTON */

function createSoundControl() {
    const frame =
        boardContainer.closest(".golden-board-frame") ||
        boardContainer.closest(".golden-board-area") ||
        boardContainer.parentElement;

    if (!frame || document.getElementById("golden-sound-toggle")) {
        return;
    }

    if (getComputedStyle(frame).position === "static") {
        frame.style.position = "relative";
    }

    const button = document.createElement("button");

    button.type = "button";
    button.id = "golden-sound-toggle";
    button.className = "golden-sound-toggle";

    Object.assign(button.style, {
        position: "absolute",
        top: "14px",
        right: "14px",
        zIndex: "20",
        padding: "9px 14px",
        border: "1px solid rgba(196, 160, 90, 0.55)",
        borderRadius: "4px",
        background: "#191a16",
        color: "#e8dfca",
        fontFamily: "inherit",
        fontSize: "12px",
        letterSpacing: "1px",
        cursor: "pointer"
    });

    function updateButton() {
        button.innerHTML = soundEnabled
            ? "♫ &nbsp; Sound on"
            : "♪ &nbsp; Sound off";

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
            // Sound still works without local storage.
        }

        updateButton();

        if (soundEnabled) {
            playChessSound("select");
        }
    });

    updateButton();
    frame.appendChild(button);
}

/* =========================================
   MOVE HELPERS
========================================= */

function getMovePiece(move) {
    const { row, col } = squareToPosition(move.from);
    return position.board[row][col];
}

function getPieceColor(piece) {
    if (!piece) return null;

    return piece === piece.toUpperCase()
        ? "white"
        : "black";
}

function findMatchingLegalMove(currentPosition, target) {
    if (!target) return null;

    return getLegalMoves(currentPosition, target.from).find(move => {
        return (
            move.to === target.to &&
            (move.special || null) === (target.special || null)
        );
    }) || null;
}

function getAllLegalMoves(currentPosition, color) {
    const moves = [];

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = currentPosition.board[row][col];

            if (!piece || getPieceColor(piece) !== color) {
                continue;
            }

            const square = `${FILES[col]}${8 - row}`;

            moves.push(
                ...getLegalMoves(currentPosition, square)
            );
        }
    }

    return moves;
}

function getKingSquare(color, boardPosition = position) {
    const king = color === "white" ? "K" : "k";

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            if (boardPosition.board[row][col] === king) {
                return `${FILES[col]}${8 - row}`;
            }
        }
    }

    return null;
}

function getCheckedKingSquare() {
    if (!isKingInCheck(position, position.turn)) {
        return null;
    }

    return getKingSquare(position.turn);
}

/* =========================================
   PREPARE THE EIGHT LESSON POSITIONS
========================================= */

/*
   Each lesson has a prepared starting position.

   This is important:
   The computer can choose different responses
   without changing the starting position of
   the next lesson.
*/

function buildLessonStarts() {
    lessonStarts = [];

    let setupPosition = createInitialPosition();

    LESSONS.forEach((lesson, index) => {
        lessonStarts.push(clonePosition(setupPosition));

        const whiteMove = findMatchingLegalMove(
            setupPosition,
            lesson.move
        );

        if (!whiteMove) {
            throw new Error(
                `Invalid White setup move in lesson ${lesson.number}.`
            );
        }

        setupPosition = applyMove(setupPosition, whiteMove);

        if (lesson.blackMove) {
            const blackMove = findMatchingLegalMove(
                setupPosition,
                lesson.blackMove
            );

            if (!blackMove) {
                throw new Error(
                    `Invalid Black setup move in lesson ${lesson.number}.`
                );
            }

            setupPosition = applyMove(setupPosition, blackMove);
        }
    });
}

/* =========================================
   CREATE PROGRESS NAVIGATION
========================================= */

function createNavigation() {
    if (!navigation) return;

    navigation.innerHTML = "";

    LESSONS.forEach((lesson, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "golden-nav-item";
        button.dataset.index = index;

        const number = document.createElement("span");
        number.className = "golden-nav-number";
        number.textContent = lesson.number;

        const title = document.createElement("span");
        title.className = "golden-nav-title";
        title.textContent = lesson.title;

        const status = document.createElement("span");
        status.className = "golden-nav-status";
        status.textContent = "○";

        button.append(number, title, status);

        button.addEventListener("click", () => {
            goToLesson(index);
        });

        navigation.appendChild(button);
    });

    updateNavigation();
}

/* =========================================
   NUMBERED PROGRESS BAR
========================================= */


function createProgressSteps() {
    if (!progressSteps) return;

    // Preserve the progress track and its fill element.
    const track = progressSteps.querySelector(
        ".golden-progress-track"
    );

    progressSteps.innerHTML = "";

    if (track) {
        progressSteps.appendChild(track);
    }

    LESSONS.forEach((lesson, index) => {
        const step = document.createElement("button");

        step.type = "button";
        step.className = "golden-progress-step";
        step.textContent = index + 1;

        step.setAttribute(
            "aria-label",
            `Lesson ${index + 1}`
        );

        step.addEventListener("click", () => {
            goToLesson(index);
        });

        progressSteps.appendChild(step);
    });

    updateProgressSteps();
}


function updateProgressSteps() {
    if (!progressSteps) return;

    const steps = progressSteps.querySelectorAll(
        ".golden-progress-step"
    );

    steps.forEach((step, index) => {
        step.classList.toggle("active", index === currentIndex);
        step.classList.toggle("completed", index < completedCount);

        step.disabled = index > completedCount;

        if (index < completedCount) {
            step.textContent = "✓";
        } else {
            step.textContent = index + 1;
        }
    });
}

/* =========================================
   UPDATE NAVIGATION
========================================= */

function updateNavigation() {
    if (!navigation) return;

    const buttons = navigation.querySelectorAll(
        ".golden-nav-item"
    );

    buttons.forEach((button, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < completedCount;
        const isLocked = index > completedCount;

        button.classList.toggle("active", isActive);
        button.classList.toggle("completed", isCompleted);
        button.classList.toggle("locked", isLocked);

        button.disabled = isLocked;

        const status = button.querySelector(
            ".golden-nav-status"
        );

        if (status) {
            status.textContent = isCompleted
                ? "✓"
                : isActive
                    ? "◆"
                    : "○";
        }
    });

    updateProgressSteps();
}

/* =========================================
   UPDATE LESSON CONTENT
========================================= */

function updateLessonContent() {
    const lesson = LESSONS[currentIndex];

    lessonNumber.textContent = `LESSON ${lesson.number}`;
    lessonCategory.textContent = lesson.category;

    lessonTitle.textContent = lesson.title;
    lessonDescription.textContent = lesson.description;

    const targetMove = playerColor === "black"
        ? lesson.blackMove
        : lesson.move;

    lessonMove.textContent = playerColor === "black"
        ? `${lesson.number}. ... ${targetMove.from}–${targetMove.to}`
        : lesson.san;

    lessonObjective.textContent = lesson.objective;

    lessonDetails.innerHTML = "";

    lesson.details.forEach(detail => {
        const item = document.createElement("div");
        item.className = "golden-detail-item";

        const marker = document.createElement("span");
        marker.className = "golden-detail-marker";

        const text = document.createElement("p");
        text.textContent = detail;

        item.append(marker, text);
        lessonDetails.appendChild(item);
    });
    if (boardPlayerLabel) {
        boardPlayerLabel.textContent =
            `PLAYING AS ${playerColor.toUpperCase()}`;
    }

    if (lessonInstruction) {
        lessonInstruction.textContent =
            playerColor === "black"
                ? "Wait for White's opening, then make your move."
                : "Select a piece and make your move.";
    }

    /* HINT STARTS HIDDEN */

    lessonHint.textContent = lesson.hint;
    lessonHint.hidden = !hintRevealed;

    if (hintButton) {
        hintButton.textContent = hintRevealed
            ? "Hide hint"
            : "Reveal hint";
    }

    progressCurrent.textContent = lesson.number;

    progressFill.style.width =
        `${(completedCount / LESSONS.length) * 100}%`;

    previousButton.disabled = currentIndex === 0;
    nextButton.disabled = currentIndex >= completedCount;

    if (currentIndex === LESSONS.length - 1) {
        nextButton.innerHTML = `
            Finish journey
            <span>✦</span>
        `;
    } else {
        nextButton.innerHTML = `
            Next lesson
            <span>→</span>
        `;
    }

    boardStatus.textContent =
        `YOUR MOVE · ${playerColor.toUpperCase()}`;

    updateNavigation();
}

/* =========================================
   RENDER 3D BOARD
========================================= */

function renderBoard(action = null) {
    if (!boardReady || !board3D) return;

    const state = {
        board: position.board,
        lastMove,
        focusSquare,
        selectedSquare,
        possibleMoves: selectedMoves.map(move => move.to),
        checkedKingSquare: getCheckedKingSquare()
    };

    board3D.render(state, action);
}

/* =========================================
   APPLY AND ANIMATE A MOVE
========================================= */

function executeMove(move) {
    const piece = getMovePiece(move);

    const capturedSquare = move.special === "en-passant"
        ? `${move.to[0]}${move.from[1]}`
        : move.to;

    const capturedPiecePosition = squareToPosition(capturedSquare);
    const capturedPiece = position.board[
        capturedPiecePosition.row
        ][
        capturedPiecePosition.col
        ];

    const nextPosition = applyMove(position, move);

    position = nextPosition;

    selectedSquare = null;
    selectedMoves = [];

    lastMove = [move.from, move.to];

    if (move.rookFrom && move.rookTo) {
        lastMove.push(move.rookFrom, move.rookTo);
    }

    focusSquare = move.to;

    /* PLAY CHESS MOVE SOUND */

    if (move.special === "castle") {
        playChessSound("castle");
    }
    else if (move.special === "en-passant") {
        playChessSound("enpassant");
    }
    else if (move.special === "promotion") {
        playChessSound("promotion");
    }
    else if (capturedPiece) {
        playChessSound("capture");
    }
    else if (isKingInCheck(position, position.turn)) {
        playChessSound("check");
    }
    else {
        playChessSound("move");
    }


    const action = {
        from: move.from,
        to: move.to,
        piece,
        capturedSquare: capturedPiece ? capturedSquare : null,
        promotionPiece: move.special === "promotion"
            ? (getPieceColor(piece) === "white" ? "Q" : "q")
            : null,
        rookFrom: move.rookFrom || null,
        rookTo: move.rookTo || null
    };

    renderBoard(action);
}

/* =========================================
   COMPUTER MOVE EVALUATION
========================================= */

const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
};

function getCenterScore(square) {
    const { row, col } = squareToPosition(square);

    const distanceFromCenter =
        Math.abs(3.5 - row) + Math.abs(3.5 - col);

    return (7 - distanceFromCenter) * 5;
}

function evaluateComputerMove(move, computerColor) {
    const piece = getMovePiece(move);
    const nextPosition = applyMove(position, move);

    let score = 0;

    const destination = squareToPosition(move.to);
    const capturedPiece = position.board[
        destination.row
        ][
        destination.col
        ];

    /* CAPTURES */

    if (capturedPiece) {
        score += PIECE_VALUES[capturedPiece.toLowerCase()] * 1.2;
        score -= PIECE_VALUES[piece.toLowerCase()] * 0.08;
    }

    /* CENTRAL CONTROL */

    score += getCenterScore(move.to) * 0.7;

    /* DEVELOP MINOR PIECES */

    if (
        ["n", "b"].includes(piece.toLowerCase()) &&
        move.from[1] === (computerColor === "white" ? "1" : "8")
    ) {
        score += 35;
    }

    /* CASTLING */

    if (move.special === "castle") {
        score += 65;
    }

    /* PROMOTION */

    if (move.special === "promotion") {
        score += 800;
    }

    /* CHECK */

    if (isKingInCheck(nextPosition, nextPosition.turn)) {
        score += 45;
    }

    /* SMALL RANDOM VALUE FOR VARIATION */

    score += Math.random() * 28;

    return score;
}

function chooseComputerMove() {
    const computerColor = playerColor === "white"
        ? "black"
        : "white";

    const legalMoves = getAllLegalMoves(
        position,
        computerColor
    );

    if (!legalMoves.length) return null;

    const rankedMoves = legalMoves
        .map(move => ({
            move,
            score: evaluateComputerMove(move, computerColor)
        }))
        .sort((a, b) => b.score - a.score);

    /*
       Choose randomly from the best few moves.
       This gives the opponent variation without
       ignoring basic chess principles.
    */

    const candidateCount = Math.min(4, rankedMoves.length);
    const candidates = rankedMoves.slice(0, candidateCount);

    return candidates[
        Math.floor(Math.random() * candidates.length)
        ].move;
}

/* =========================================
   COMPUTER RESPONSE
========================================= */

function playComputerResponse() {
    boardStatus.textContent = "COMPUTER IS THINKING...";

    window.setTimeout(() => {
        try {
            const computerMove = chooseComputerMove();

            if (!computerMove) {
                isBusy = false;
                boardStatus.textContent = "NO LEGAL MOVES";
                return;
            }

            executeMove(computerMove);

            window.setTimeout(() => {
                completeChallenge();
            }, 550);

        } catch (error) {
            isBusy = false;

            console.error(
                "CHESSORA: computer move failed.",
                error
            );

            boardStatus.textContent = "COMPUTER MOVE ERROR";
        }
    }, 650);
}

/* =========================================
   START BLACK MODE: COMPUTER OPENS
========================================= */

function playOpeningMoveForBlack() {
    const lesson = LESSONS[currentIndex];

    isBusy = true;
    boardStatus.textContent = "COMPUTER IS OPENING...";

    window.setTimeout(() => {
        try {
            const openingMove = findMatchingLegalMove(
                position,
                lesson.move
            );

            if (!openingMove) {
                throw new Error(
                    `White opening move is illegal in lesson ${lesson.number}.`
                );
            }

            executeMove(openingMove);

            window.setTimeout(() => {
                isBusy = false;
                boardStatus.textContent = "YOUR MOVE · BLACK";
            }, 550);

        } catch (error) {
            isBusy = false;

            console.error(error);
            boardStatus.textContent = "OPENING MOVE ERROR";
        }
    }, 450);
}

/* =========================================
   COMPLETE A CHALLENGE
========================================= */

function completeChallenge() {
    completedCount = Math.max(
        completedCount,
        currentIndex + 1
    );
    playChessSound("objective");

    isBusy = false;

    hintRevealed = true;

    updateLessonContent();

    lessonHint.textContent =
        "Excellent! You found the right move. Take a moment to understand why it works.";

    lessonHint.hidden = false;

    if (hintButton) {
        hintButton.textContent = "Hide hint";
    }

    boardStatus.textContent =
        `✓ LESSON ${LESSONS[currentIndex].number} COMPLETE`;

    renderBoard();
}

/* =========================================
   HANDLE PLAYER MOVE
========================================= */

function isTargetMove(move) {
    const target = playerColor === "white"
        ? LESSONS[currentIndex].move
        : LESSONS[currentIndex].blackMove;

    if (!target) return false;

    return (
        move.from === target.from &&
        move.to === target.to &&
        (move.special || null) === (target.special || null)
    );
}

function tryPlayerMove(move) {
    if (isBusy || journeyComplete) return;

    const isCorrect = isTargetMove(move);

    try {
        executeMove(move);

        if (!isCorrect) {
            /*
               Exploration mode:
               Keep the player's turn after an
               incorrect legal move. No opponent
               response and no progress.
            */

            position.turn = playerColor;

            boardStatus.textContent = "KEEP EXPLORING";

            renderBoard();

            return;
        }

        isBusy = true;

        boardStatus.textContent = "✓ CORRECT MOVE";

        lessonHint.textContent =
            "Correct! Watch the computer's response.";

        lessonHint.hidden = false;

        renderBoard();

        window.setTimeout(() => {
            playComputerResponse();
        }, 450);

    } catch (error) {
        console.error(
            "CHESSORA: player move failed.",
            error
        );

        boardStatus.textContent = "MOVE ERROR";
    }
}

/* =========================================
   3D BOARD CLICK HANDLING
========================================= */

function handleBoardSquareClick(square) {
    if (isBusy || journeyComplete || !playerColor) return;

    if (position.turn !== playerColor) return;

    const { row, col } = squareToPosition(square);
    const piece = position.board[row][col];

    /* DESTINATION SELECTED */

    if (selectedSquare) {
        const chosenMove = selectedMoves.find(
            move => move.to === square
        );

        if (chosenMove) {
            tryPlayerMove(chosenMove);
            return;
        }
    }

    /* SELECT PLAYER PIECE */

    if (piece && getPieceColor(piece) === playerColor) {
        playChessSound("select");
        selectedSquare = square;

        selectedMoves = getLegalMoves(
            position,
            selectedSquare
        );

        boardStatus.textContent = "SELECT A DESTINATION";

        renderBoard();
        return;
    }

    /* CLEAR SELECTION */

    selectedSquare = null;
    selectedMoves = [];

    renderBoard();
}

/* =========================================
   LOAD A LESSON
========================================= */

function loadLesson(index) {
    currentIndex = index;

    position = clonePosition(lessonStarts[index]);

    selectedSquare = null;
    selectedMoves = [];

    lastMove = [];
    focusSquare = null;

    hintRevealed = false;

    updateLessonContent();
    renderBoard();

    if (playerColor === "black") {
        playOpeningMoveForBlack();
    } else {
        boardStatus.textContent = "YOUR MOVE · WHITE";
    }
}

/* =========================================
   RESET CURRENT POSITION
========================================= */

function resetCurrentPosition() {
    if (isBusy || !playerColor) return;

    loadLesson(currentIndex);
}

/* =========================================
   LESSON NAVIGATION
========================================= */

function goToLesson(index) {
    if (index < 0 || index >= LESSONS.length) return;
    if (index > completedCount) return;
    if (isBusy) return;

    journeyComplete = false;

    loadLesson(index);
}

function nextLesson() {
    if (isBusy) return;
    if (currentIndex >= completedCount) return;

    if (currentIndex === LESSONS.length - 1) {
        finishJourney();
        return;
    }

    goToLesson(currentIndex + 1);
}

function previousLesson() {
    if (isBusy) return;

    goToLesson(currentIndex - 1);
}

/* =========================================
   FINISH JOURNEY
========================================= */

function finishJourney() {
    if (completedCount !== LESSONS.length) return;

    journeyComplete = true;
    isBusy = false;

    if (learningExperience) {
        learningExperience.hidden = true;
    }

    if (completionSection) {
        completionSection.hidden = false;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* =========================================
   RESTART JOURNEY
========================================= */

function restartJourney() {
    if (isBusy) return;

    completedCount = 0;
    journeyComplete = false;
    hintRevealed = false;

    if (completionSection) {
        completionSection.hidden = true;
    }

    if (learningExperience) {
        learningExperience.hidden = false;
    }

    if (sideSelection) {
        sideSelection.hidden = true;
    }

    loadLesson(0);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

/* =========================================
   CHOOSE PLAYER COLOUR
========================================= */

function startJourney(color) {
    playerColor = color;

    completedCount = 0;
    journeyComplete = false;

    if (sideSelection) {
        sideSelection.hidden = true;
    }

    if (learningExperience) {
        learningExperience.hidden = false;
    }

    createNavigation();
    createProgressSteps();

    loadLesson(0);
}

/* =========================================
   HINT BUTTON
========================================= */

function toggleHint() {
    hintRevealed = !hintRevealed;

    lessonHint.hidden = !hintRevealed;

    if (hintButton) {
        hintButton.textContent = hintRevealed
            ? "Hide hint"
            : "Reveal hint";
    }
}

/* =========================================
   INITIALIZE 3D BOARD
========================================= */

function initializeBoard() {
    try {
        board3D = createLearn3D(boardContainer, {
            onSquareClick: handleBoardSquareClick
        });

        boardReady = true;

        const loading = boardContainer.querySelector(
            ".golden-board-loading"
        );

        if (loading) {
            loading.remove();
        }

        renderBoard();

    } catch (error) {
        console.error(
            "CHESSORA: 3D board initialization failed.",
            error
        );

        boardContainer.innerHTML = `
            <div class="golden-board-error">
                <span>♟</span>
                <p>The 3D board could not be initialized.</p>
                <small>Please check your browser's WebGL support.</small>
            </div>
        `;
    }
}

/* =========================================
   EVENT LISTENERS
========================================= */

previousButton.addEventListener("click", previousLesson);
nextButton.addEventListener("click", nextLesson);

resetButton.addEventListener("click", restartJourney);
closingRestartButton.addEventListener("click", restartJourney);

if (chooseWhiteButton) {
    chooseWhiteButton.addEventListener("click", () => {
        startJourney("white");
    });
}

if (chooseBlackButton) {
    chooseBlackButton.addEventListener("click", () => {
        startJourney("black");
    });
}

if (hintButton) {
    hintButton.addEventListener("click", toggleHint);
}

if (resetPositionButton) {
    resetPositionButton.addEventListener(
        "click",
        resetCurrentPosition
    );
}

/* =========================================
   CLEANUP
========================================= */

window.addEventListener("pagehide", () => {
    if (board3D) {
        board3D.dispose();
        board3D = null;
        boardReady = false;
    }
});

/* =========================================
   START
========================================= */

try {
    buildLessonStarts();
    createSoundControl();
    initializeBoard();
} catch (error) {
    console.error("CHESSORA: lesson setup failed.", error);

    boardStatus.textContent = "LESSON SETUP ERROR";
}
