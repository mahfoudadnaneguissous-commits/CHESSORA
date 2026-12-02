
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import gsap from "gsap";

const FILES = "abcdefgh";

const PIECE_NAMES = {
    K: "King", Q: "Queen", R: "Rook",
    B: "Bishop", N: "Knight", P: "Pawn",
    k: "King", q: "Queen", r: "Rook",
    b: "Bishop", n: "Knight", p: "Pawn"
};

export function createLearn3D(container, options = {}) {
    if (!container) {
        throw new Error("CHESSORA Learn 3D: container not found.");
    }

    const { onSquareClick = () => {} } = options;

    /* SCENE */

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#11120f");

    const camera = new THREE.PerspectiveCamera(
        38,
        1,
        0.1,
        100
    );

    camera.position.set(0, 9.5, 11.5);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    renderer.domElement.className = "learn-3d-canvas";
    renderer.domElement.setAttribute(
        "aria-label",
        "Interactive three-dimensional chessboard"
    );

    container.appendChild(renderer.domElement);

    /* CAMERA CONTROLS */

    const controls = new OrbitControls(camera, renderer.domElement);

    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 8;
    controls.maxDistance = 17;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = 1.32;
    controls.target.set(0, 0, 0);
    controls.update();

    /* LIGHTING */

    scene.add(new THREE.AmbientLight("#ffffff", 1.15));

    const mainLight = new THREE.DirectionalLight("#fff0d4", 3.1);
    mainLight.position.set(-5, 10, 7);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.left = -8;
    mainLight.shadow.camera.right = 8;
    mainLight.shadow.camera.top = 8;
    mainLight.shadow.camera.bottom = -8;
    mainLight.shadow.bias = -0.0004;
    scene.add(mainLight);

    const fillLight = new THREE.PointLight("#d8b77d", 1.5, 20);
    fillLight.position.set(5, 5, -5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight("#7d9cb0", 0.65, 18);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    /* MATERIALS */

    const materials = {
        lightSquare: new THREE.MeshStandardMaterial({
            color: "#d7c6a4",
            roughness: 0.68
        }),

        darkSquare: new THREE.MeshStandardMaterial({
            color: "#554437",
            roughness: 0.72
        }),

        frame: new THREE.MeshStandardMaterial({
            color: "#a9874e",
            metalness: 0.72,
            roughness: 0.3
        }),

        frameDark: new THREE.MeshStandardMaterial({
            color: "#30251b",
            roughness: 0.5
        }),

        whitePiece: new THREE.MeshStandardMaterial({
            color: "#eee5d3",
            roughness: 0.27,
            metalness: 0.12
        }),

        blackPiece: new THREE.MeshStandardMaterial({
            color: "#292a29",
            roughness: 0.24,
            metalness: 0.35
        }),

        gold: new THREE.MeshStandardMaterial({
            color: "#c5a064",
            metalness: 0.75,
            roughness: 0.25
        }),

        selected: new THREE.MeshBasicMaterial({
            color: "#e4bd70",
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide,
            depthWrite: false
        }),

        lastMove: new THREE.MeshBasicMaterial({
            color: "#d6ad64",
            transparent: true,
            opacity: 0.19,
            side: THREE.DoubleSide,
            depthWrite: false
        }),

        legalMove: new THREE.MeshBasicMaterial({
            color: "#d9bd83",
            transparent: true,
            opacity: 0.65,
            side: THREE.DoubleSide,
            depthWrite: false
        }),

        capture: new THREE.MeshBasicMaterial({
            color: "#c77a5d",
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide,
            depthWrite: false
        }),

        check: new THREE.MeshBasicMaterial({
            color: "#d94d43",
            transparent: true,
            opacity: 0.42,
            side: THREE.DoubleSide,
            depthWrite: false
        }),

        focus: new THREE.MeshBasicMaterial({
            color: "#e8c477",
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide,
            depthWrite: false
        })
    };

    /* BOARD GROUPS */

    const boardGroup = new THREE.Group();
    const pieceGroup = new THREE.Group();
    const highlightGroup = new THREE.Group();
    const coordinateGroup = new THREE.Group();

    scene.add(boardGroup);
    scene.add(pieceGroup);
    scene.add(highlightGroup);
    scene.add(coordinateGroup);

    const squareMeshes = new Map();
    const pieceMeshes = new Map();

    /* COORDINATES */

    function squareToPosition(square) {
        return {
            row: 8 - Number(square[1]),
            col: FILES.indexOf(square[0])
        };
    }

    function positionToSquare(row, col) {
        return FILES[col] + (8 - row);
    }

    function boardPosition(row, col) {
        return {
            x: col - 3.5,
            z: row - 3.5
        };
    }

    /* BOARD BASE */

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(8.55, 0.34, 8.55),
        materials.frameDark
    );

    base.position.y = -0.23;
    base.receiveShadow = true;
    base.castShadow = true;
    boardGroup.add(base);

    const goldBorder = new THREE.Mesh(
        new THREE.BoxGeometry(8.42, 0.12, 8.42),
        materials.frame
    );

    goldBorder.position.y = -0.055;
    boardGroup.add(goldBorder);

    const boardSurface = new THREE.Mesh(
        new THREE.BoxGeometry(8.12, 0.12, 8.12),
        materials.frameDark
    );

    boardSurface.position.y = 0.015;
    boardGroup.add(boardSurface);

    /* 64 SQUARES */

    const squareGeometry = new THREE.BoxGeometry(1, 0.09, 1);

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const coordinate = positionToSquare(row, col);
            const position = boardPosition(row, col);

            const square = new THREE.Mesh(
                squareGeometry,
                (row + col) % 2 === 0
                    ? materials.lightSquare
                    : materials.darkSquare
            );

            square.position.set(position.x, 0.105, position.z);
            square.receiveShadow = true;
            square.castShadow = false;
            square.userData.square = coordinate;

            boardGroup.add(square);
            squareMeshes.set(coordinate, square);
        }
    }

    /* COORDINATE TEXTURES */

    function createTextTexture(text) {
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;

        const context = canvas.getContext("2d");

        context.clearRect(0, 0, 128, 128);
        context.fillStyle = "#d6bd91";
        context.font = "bold 58px Georgia";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(text, 64, 66);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        return texture;
    }

    function addCoordinate(text, x, z, rotation = 0) {
        const texture = createTextTexture(text);

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const label = new THREE.Mesh(
            new THREE.PlaneGeometry(0.35, 0.35),
            material
        );

        label.rotation.x = -Math.PI / 2;
        label.rotation.z = rotation;
        label.position.set(x, 0.115, z);

        coordinateGroup.add(label);
    }

    for (let col = 0; col < 8; col++) {
        const file = FILES[col];

        addCoordinate(file, col - 3.5, 4.13);
        addCoordinate(file, col - 3.5, -4.13, Math.PI);
    }

    for (let row = 0; row < 8; row++) {
        const rank = String(8 - row);

        addCoordinate(rank, -4.13, row - 3.5, -Math.PI / 2);
        addCoordinate(rank, 4.13, row - 3.5, Math.PI / 2);
    }

    /* 3D PIECE GEOMETRY */

    function createLathe(points, material, parent, y = 0) {
        const geometry = new THREE.LatheGeometry(
            points.map(([x, py]) => new THREE.Vector2(x, py)),
            32
        );

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.y = y;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        parent.add(mesh);
        return mesh;
    }

    function addCylinder(parent, radiusTop, radiusBottom, height, material, y) {
        const mesh = new THREE.Mesh(
            new THREE.CylinderGeometry(
                radiusTop,
                radiusBottom,
                height,
                32
            ),
            material
        );

        mesh.position.y = y;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        parent.add(mesh);

        return mesh;
    }

    function addSphere(parent, radius, material, x, y, z, scale = 1) {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 24, 16),
            material
        );

        mesh.position.set(x, y, z);
        mesh.scale.setScalar(scale);
        mesh.castShadow = true;
        parent.add(mesh);

        return mesh;
    }

    function createPiece(piece) {
        const group = new THREE.Group();

        const isWhite = piece === piece.toUpperCase();
        const type = piece.toLowerCase();

        const body = isWhite
            ? materials.whitePiece
            : materials.blackPiece;

        const accent = materials.gold;

        /* Common base */

        addCylinder(group, 0.34, 0.39, 0.12, body, 0.12);
        addCylinder(group, 0.28, 0.32, 0.08, accent, 0.22);
        addCylinder(group, 0.25, 0.27, 0.08, body, 0.29);

        if (type === "p") {
            createLathe([
                [0.24, 0],
                [0.22, 0.12],
                [0.16, 0.28],
                [0.12, 0.43],
                [0.15, 0.49],
                [0.12, 0.54],
                [0, 0.56]
            ], body, group, 0.31);

            addSphere(group, 0.15, body, 0, 0.99, 0);
        }

        if (type === "r") {
            createLathe([
                [0.24, 0],
                [0.21, 0.13],
                [0.17, 0.28],
                [0.17, 0.63],
                [0.24, 0.69],
                [0.24, 0.76],
                [0, 0.76]
            ], body, group, 0.31);

            addCylinder(group, 0.25, 0.25, 0.09, accent, 1.02);

            const top = new THREE.Mesh(
                new THREE.BoxGeometry(0.49, 0.16, 0.49),
                body
            );

            top.position.y = 1.14;
            top.castShadow = true;
            group.add(top);

            for (let x = -1; x <= 1; x++) {
                for (let z = -1; z <= 1; z++) {
                    if (Math.abs(x) + Math.abs(z) !== 1) continue;

                    const notch = new THREE.Mesh(
                        new THREE.BoxGeometry(0.13, 0.12, 0.13),
                        body
                    );

                    notch.position.set(x * 0.16, 1.27, z * 0.16);
                    group.add(notch);
                }
            }
        }

        if (type === "b") {
            createLathe([
                [0.23, 0],
                [0.2, 0.13],
                [0.15, 0.3],
                [0.11, 0.52],
                [0.17, 0.65],
                [0.12, 0.73],
                [0, 0.73]
            ], body, group, 0.31);

            addSphere(group, 0.15, body, 0, 1.12, 0);
            addCylinder(group, 0.045, 0.045, 0.2, accent, 1.27);
            addSphere(group, 0.045, accent, 0, 1.38, 0);
        }

        if (type === "n") {
            createLathe([
                [0.23, 0],
                [0.2, 0.13],
                [0.15, 0.31],
                [0.11, 0.49],
                [0.16, 0.57],
                [0, 0.57]
            ], body, group, 0.31);

            const neck = new THREE.Mesh(
                new THREE.ConeGeometry(0.2, 0.58, 5),
                body
            );

            neck.position.set(0, 1.13, -0.015);
            neck.rotation.z = -0.25;
            neck.castShadow = true;
            group.add(neck);

            const head = new THREE.Mesh(
                new THREE.SphereGeometry(0.19, 5, 5),
                body
            );

            head.position.set(0, 1.39, -0.02);
            head.scale.set(0.85, 1.1, 0.75);
            head.castShadow = true;
            group.add(head);

            const muzzle = new THREE.Mesh(
                new THREE.ConeGeometry(0.105, 0.28, 5),
                body
            );

            muzzle.position.set(0, 1.34, 0.15);
            muzzle.rotation.x = Math.PI / 2.3;
            group.add(muzzle);

            addSphere(group, 0.025, accent, 0.105, 1.43, 0.12);
        }

        if (type === "q") {
            createLathe([
                [0.24, 0],
                [0.21, 0.14],
                [0.14, 0.34],
                [0.12, 0.59],
                [0.2, 0.72],
                [0.15, 0.79],
                [0, 0.79]
            ], body, group, 0.31);

            addCylinder(group, 0.2, 0.2, 0.08, accent, 1.11);

            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;

                addSphere(
                    group,
                    0.075,
                    accent,
                    Math.cos(angle) * 0.2,
                    1.29,
                    Math.sin(angle) * 0.2
                );
            }

            addSphere(group, 0.11, accent, 0, 1.35, 0);
        }

        if (type === "k") {
            createLathe([
                [0.24, 0],
                [0.21, 0.14],
                [0.14, 0.36],
                [0.12, 0.66],
                [0.2, 0.76],
                [0.15, 0.83],
                [0, 0.83]
            ], body, group, 0.31);

            addCylinder(group, 0.2, 0.2, 0.09, accent, 1.16);

            addCylinder(group, 0.055, 0.055, 0.42, body, 1.4);

            const cross = new THREE.Mesh(
                new THREE.BoxGeometry(0.34, 0.075, 0.075),
                accent
            );

            cross.position.y = 1.47;
            cross.castShadow = true;
            group.add(cross);
        }

        group.traverse(object => {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });

        return group;
    }

    /* HIGHLIGHTS */

    function clearHighlights() {
        while (highlightGroup.children.length) {
            const object = highlightGroup.children[0];
            highlightGroup.remove(object);
        }
    }

    function addHighlight(square, material, shape = "square") {
        const { row, col } = squareToPosition(square);
        const position = boardPosition(row, col);

        let geometry;

        if (shape === "ring") {
            geometry = new THREE.RingGeometry(0.28, 0.39, 40);
        } else if (shape === "capture") {
            geometry = new THREE.RingGeometry(0.36, 0.46, 40);
        } else {
            geometry = new THREE.PlaneGeometry(0.98, 0.98);
        }

        const mesh = new THREE.Mesh(geometry, material);

        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(position.x, 0.17, position.z);

        highlightGroup.add(mesh);
    }

    function renderHighlights(state) {
        clearHighlights();

        const {
            selectedSquare,
            possibleMoves = [],
            lastMove = [],
            checkedKingSquare,
            focusSquare
        } = state;

        lastMove.forEach(square => {
            addHighlight(square, materials.lastMove);
        });

        if (focusSquare && !selectedSquare) {
            addHighlight(focusSquare, materials.focus);
        }

        if (checkedKingSquare) {
            addHighlight(checkedKingSquare, materials.check);
        }

        if (selectedSquare) {
            addHighlight(selectedSquare, materials.selected);

            possibleMoves.forEach(move => {
                const target = positionToSquare(move.row, move.col);

                const targetPiece = state.board?.[move.row]?.[move.col];

                addHighlight(
                    target,
                    targetPiece ? materials.capture : materials.legalMove,
                    targetPiece ? "capture" : "ring"
                );
            });
        }
    }


    /* =========================================
       PIECE SYNCHRONIZATION & MOVE ANIMATIONS
    ========================================= */

    function animatePieceMovement(mesh, destination) {
        gsap.killTweensOf(mesh.position);
        gsap.killTweensOf(mesh.scale);

        gsap.to(mesh.position, {
            x: destination.x,
            y: 0.17,
            z: destination.z,
            duration: 0.48,
            ease: "power2.out"
        });
    }

    function animateCapturedPiece(mesh) {
        if (!mesh) return;

        gsap.killTweensOf(mesh.position);
        gsap.killTweensOf(mesh.scale);

        gsap.to(mesh.scale, {
            x: 0.05,
            y: 0.05,
            z: 0.05,
            duration: 0.24,
            ease: "power2.in",
            onComplete: () => disposePiece(mesh)
        });
    }

    function animatePromotedPiece(mesh) {
        mesh.scale.set(0.05, 0.05, 0.05);

        gsap.to(mesh.scale, {
            x: 1,
            y: 1,
            z: 1,
            duration: 0.42,
            ease: "back.out(1.7)"
        });

        mesh.rotation.y = -0.35;

        gsap.to(mesh.rotation, {
            y: 0,
            duration: 0.48,
            ease: "power2.out"
        });
    }

    function createPieceAt(piece, square) {
        const mesh = createPiece(piece);
        const { row, col } = squareToPosition(square);
        const position = boardPosition(row, col);

        mesh.position.set(position.x, 0.17, position.z);
        mesh.userData.piece = piece;

        pieceGroup.add(mesh);

        return mesh;
    }

    function disposePiece(mesh) {
        if (!mesh) return;

        gsap.killTweensOf(mesh.position);
        gsap.killTweensOf(mesh.scale);
        gsap.killTweensOf(mesh.rotation);

        pieceGroup.remove(mesh);

        mesh.traverse(object => {
            if (object.geometry) {
                object.geometry.dispose();
            }
        });
    }

    /*
        action contains the exact move performed
        by the original chess engine.

        {
            from,
            to,
            piece,
            capturedSquare,
            promotionPiece,
            rookFrom,
            rookTo
        }
    */

    function syncPieces(position, action = null) {
        const oldMeshes = new Map(pieceMeshes);
        const nextPieces = new Map();
        const assignedMeshes = new Set();

        /* REMOVE A CAPTURED PIECE FIRST */

        if (action?.capturedSquare) {
            const capturedMesh = oldMeshes.get(action.capturedSquare);

            if (capturedMesh) {
                oldMeshes.delete(action.capturedSquare);
                animateCapturedPiece(capturedMesh);
            }
        }

        /* MOVE THE MAIN PIECE */

        if (action?.from && action?.to) {
            const movingMesh = oldMeshes.get(action.from);

            if (movingMesh) {
                oldMeshes.delete(action.from);

                if (action.promotionPiece) {
                    animateCapturedPiece(movingMesh);

                    const promotedMesh = createPieceAt(
                        action.promotionPiece,
                        action.to
                    );

                    animatePromotedPiece(promotedMesh);

                    nextPieces.set(action.to, promotedMesh);
                    assignedMeshes.add(promotedMesh);
                } else {
                    const destination = boardPosition(
                        squareToPosition(action.to).row,
                        squareToPosition(action.to).col
                    );

                    animatePieceMovement(movingMesh, destination);

                    nextPieces.set(action.to, movingMesh);
                    assignedMeshes.add(movingMesh);
                }
            }
        }

        /* MOVE THE ROOK DURING CASTLING */

        if (action?.rookFrom && action?.rookTo) {
            const rookMesh = oldMeshes.get(action.rookFrom);

            if (rookMesh) {
                oldMeshes.delete(action.rookFrom);

                const rookPosition = squareToPosition(action.rookTo);
                const destination = boardPosition(
                    rookPosition.row,
                    rookPosition.col
                );

                animatePieceMovement(rookMesh, destination);

                nextPieces.set(action.rookTo, rookMesh);
                assignedMeshes.add(rookMesh);
            }
        }

        /* RECONCILE EVERY SQUARE WITH THE REAL BOARD */

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = position[row][col];

                if (!piece) continue;

                const square = positionToSquare(row, col);

                /* A piece already moved to this square */

                if (nextPieces.has(square)) {
                    continue;
                }

                /* Keep an existing piece if it still matches */

                const existingMesh = oldMeshes.get(square);

                if (
                    existingMesh &&
                    existingMesh.userData.piece === piece &&
                    !assignedMeshes.has(existingMesh)
                ) {
                    nextPieces.set(square, existingMesh);
                    assignedMeshes.add(existingMesh);
                    oldMeshes.delete(square);

                    continue;
                }

                /* Create any piece that does not have a matching mesh */

                const newMesh = createPieceAt(piece, square);

                nextPieces.set(square, newMesh);
                assignedMeshes.add(newMesh);

                if (action?.promotionPiece && square === action.to) {
                    animatePromotedPiece(newMesh);
                }
            }
        }

        /* REMOVE PIECES THAT NO LONGER EXIST */

        oldMeshes.forEach(mesh => {
            if (!assignedMeshes.has(mesh)) {
                animateCapturedPiece(mesh);
            }
        });

        pieceMeshes.clear();

        nextPieces.forEach((mesh, square) => {
            pieceMeshes.set(square, mesh);
        });
    }

    /* RENDER API */

    function render(state, action = null) {
        if (!state?.board) return;

        syncPieces(state.board, action);
        renderHighlights(state);
    }


    /* CLICK DETECTION */

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let pointerStart = null;

    function onPointerDown(event) {
        pointerStart = {
            x: event.clientX,
            y: event.clientY
        };
    }

    function onPointerUp(event) {
        if (!pointerStart) return;

        const distance = Math.hypot(
            event.clientX - pointerStart.x,
            event.clientY - pointerStart.y
        );

        pointerStart = null;

        if (distance > 6) return;

        const rect = renderer.domElement.getBoundingClientRect();

        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const intersections = raycaster.intersectObjects(
            [...squareMeshes.values()],
            false
        );

        if (!intersections.length) return;

        const square = intersections[0].object.userData.square;

        if (square) onSquareClick(square);
    }

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    /* RESIZE */

    function resize() {
        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height, false);
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    /* ANIMATION LOOP */

    let animationFrame = null;
    let disposed = false;

    function animate() {
        if (disposed) return;

        animationFrame = requestAnimationFrame(animate);

        controls.update();
        renderer.render(scene, camera);
    }

    animate();

    /* CLEANUP */

    function dispose() {
        disposed = true;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
        }

        resizeObserver.disconnect();

        renderer.domElement.removeEventListener(
            "pointerdown",
            onPointerDown
        );

        renderer.domElement.removeEventListener(
            "pointerup",
            onPointerUp
        );

        controls.dispose();
        gsap.killTweensOf([...pieceMeshes.values()]);

        scene.traverse(object => {
            if (object.geometry) object.geometry.dispose();

            if (object.material) {
                const list = Array.isArray(object.material)
                    ? object.material
                    : [object.material];

                list.forEach(material => {
                    if (material.map) material.map.dispose();
                    material.dispose();
                });
            }
        });

        renderer.dispose();
        renderer.domElement.remove();
    }

    return {
        render,
        dispose,
        camera,
        controls
    };
}
