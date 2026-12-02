
import "./explore.css";
import { createExplore3D } from "./explore3d.js";

const boardContainer = document.getElementById("explore-board");

const loadingScreen = document.getElementById("scene-loading");

const selectedName = document.getElementById("selected-piece-name");

const selectedDescription = document.getElementById("selected-piece-description");

const restoreButton = document.getElementById("show-all-pieces");

const instruction = document.getElementById("board-instruction");

let disposeExperience = null;

/* PIECE DESCRIPTIONS */

const pieceDescriptions = {
    King:
        "The king is the most important piece. It moves one square in any direction and captures opposing pieces on adjacent squares. It must never move into check.",

    Queen:
        "The queen moves any number of squares horizontally, vertically or diagonally. It captures opposing pieces along those same lines.",

    Rook:
        "The rook moves any number of squares horizontally or vertically. It captures opposing pieces along its rank or file.",

    Bishop:
        "The bishop moves any number of squares diagonally and captures along those same diagonals. Each bishop stays on one colour of square.",

    Knight:
        "The knight moves in an L-shape: two squares in one direction and one to the side. It can jump over other pieces and captures on its destination square.",

    Pawn:
        "The pawn moves forward one square, or two from its starting square if the path is clear. It captures one square diagonally forward."
};

/* UPDATE INTERFACE */

function updateInterface(selection) {
    if (!selection) {
        selectedName.textContent = "SELECT A PIECE";

        selectedDescription.textContent = "";
        selectedDescription.hidden = true;

        restoreButton.hidden = true;
        instruction.classList.remove("is-hidden");

        return;
    }

    selectedName.textContent = selection.color + " " + selection.name;

    selectedDescription.textContent =
        pieceDescriptions[selection.name] || "";

    selectedDescription.hidden = false;

    restoreButton.hidden = false;

    instruction.classList.add("is-hidden");
}

/* INITIALIZE 3D EXPERIENCE */

if (boardContainer) {
    try {
        disposeExperience = createExplore3D(boardContainer, {
            loading: loadingScreen,
            onSelect: updateInterface
        });

        restoreButton.addEventListener("click", () => {
            disposeExperience?.restorePieces();
        });

    } catch (error) {
        console.error("CHESSORA: Explore board initialization failed.", error);

        loadingScreen.innerHTML = `
            <span class="loading-symbol">♞</span>
            <span>Unable to load the board. Please refresh the page.</span>
        `;
    }
}

/* CLEANUP */

window.addEventListener("pagehide", () => {
    if (disposeExperience) {
        disposeExperience();
        disposeExperience = null;
    }
}, { once: true });
