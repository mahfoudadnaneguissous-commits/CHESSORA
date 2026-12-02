
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import gsap from "gsap";

export function createExplore3D(container, options = {}) {
    const scene = new THREE.Scene();
    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    const isMobile = window.matchMedia("(max-width: 650px)").matches;

    camera.position.set(
        isMobile ? 0 : 0.5,
        isMobile ? 11.5 : 10.5,
        isMobile ? 15.5 : 13
    );

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    /* LIGHTING */

    scene.add(new THREE.AmbientLight(0xd9c9a9, 1.35));

    const keyLight = new THREE.DirectionalLight(0xffe5b7, 3);
    keyLight.position.set(-5, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(768, 768);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -9;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xc49a58, 30, 20);
    rimLight.position.set(5, 5, -5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xe9e0ca, 15, 18);
    fillLight.position.set(-6, 3, -3);
    scene.add(fillLight);

    const selectionLight = new THREE.PointLight(0x00dfff, 0, 8);
    scene.add(selectionLight);

    /* MATERIALS */

    const materials = {
        boardDark: new THREE.MeshStandardMaterial({
            color: 0x29251e,
            roughness: 0.34,
            metalness: 0.35
        }),

        boardLight: new THREE.MeshStandardMaterial({
            color: 0xc5b18b,
            roughness: 0.48,
            metalness: 0.12
        }),

        boardEdge: new THREE.MeshStandardMaterial({
            color: 0x6f5737,
            roughness: 0.3,
            metalness: 0.65
        }),

        white: new THREE.MeshStandardMaterial({
            color: 0xe8dfca,
            roughness: 0.27,
            metalness: 0.12
        }),

        black: new THREE.MeshStandardMaterial({
            color: 0x242522,
            roughness: 0.25,
            metalness: 0.5
        }),

        gold: new THREE.MeshStandardMaterial({
            color: 0xb18a4e,
            roughness: 0.25,
            metalness: 0.75
        })
    };

    /* GROUPS */

    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const piecesGroup = new THREE.Group();
    boardGroup.add(piecesGroup);

    const effectGroup = new THREE.Group();
    boardGroup.add(effectGroup);

    /* BOARD BASE */

    const base = new THREE.Mesh(
        new THREE.BoxGeometry(8.35, 0.32, 8.35),
        materials.boardEdge
    );

    base.position.y = -0.19;
    base.receiveShadow = true;
    base.castShadow = true;
    boardGroup.add(base);

    const innerBase = new THREE.Mesh(
        new THREE.BoxGeometry(8.08, 0.12, 8.08),
        materials.boardDark
    );

    innerBase.position.y = -0.015;
    boardGroup.add(innerBase);

    /* SQUARES */

    const squareGeometry = new THREE.BoxGeometry(1, 0.12, 1);
    const squares = [];

    for (let rank = 0; rank < 8; rank++) {
        for (let file = 0; file < 8; file++) {
            const isLight = (rank + file) % 2 === 0;

            const square = new THREE.Mesh(
                squareGeometry,
                isLight ? materials.boardLight : materials.boardDark
            );

            square.position.set(file - 3.5, 0.075, 3.5 - rank);
            square.receiveShadow = true;
            square.userData.boardSquare = true;
            square.userData.file = file;
            square.userData.rank = rank;

            boardGroup.add(square);
            squares.push(square);
        }
    }

    /* GOLD FRAME */

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(8.42, 0.045, 8.42),
        materials.gold
    );

    frame.position.y = -0.35;
    boardGroup.add(frame);

    /* COORDINATES */

    function createLabel(text, x, z) {
        const canvas = document.createElement("canvas");
        canvas.width = 128;
        canvas.height = 128;

        const context = canvas.getContext("2d");
        context.clearRect(0, 0, 128, 128);
        context.fillStyle = "#d0b47d";
        context.font = "42px Georgia";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(text, 64, 64);

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });

        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(0.35, 0.35),
            material
        );

        plane.rotation.x = -Math.PI / 2;
        plane.position.set(x, -0.345, z);
        boardGroup.add(plane);
    }

    const letters = "abcdefgh";

    for (let i = 0; i < 8; i++) {
        createLabel(letters[i], i - 3.5, 4.12);
        createLabel(letters[i], i - 3.5, -4.12);
        createLabel(String(8 - i), -4.12, 3.5 - i);
        createLabel(String(8 - i), 4.12, 3.5 - i);
    }

    /* PIECE HELPERS */

    function addMesh(group, geometry, material, x, y, z) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
    }

    function addLathe(group, material, points) {
        const geometry = new THREE.LatheGeometry(
            points.map(([radius, height]) =>
                new THREE.Vector2(radius, height)
            ),
            32
        );

        return addMesh(group, geometry, material, 0, 0.14, 0);
    }

    function addPieceBase(group) {
        addMesh(
            group,
            new THREE.CylinderGeometry(0.3, 0.34, 0.13, 32),
            materials.gold,
            0,
            0.2,
            0
        );
    }

    /* PAWN */

    function makePawn(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addMesh(
            group,
            new THREE.CylinderGeometry(0.15, 0.25, 0.42, 32),
            material,
            0,
            0.46,
            0
        );

        const collar = addMesh(
            group,
            new THREE.TorusGeometry(0.19, 0.045, 12, 32),
            material,
            0,
            0.68,
            0
        );

        collar.rotation.x = Math.PI / 2;

        addMesh(
            group,
            new THREE.SphereGeometry(0.19, 32, 24),
            material,
            0,
            0.86,
            0
        );

        return group;
    }

    /* ROOK */

    function makeRook(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addLathe(group, material, [
            [0.31, 0],
            [0.34, 0.1],
            [0.23, 0.2],
            [0.2, 0.4],
            [0.27, 0.48],
            [0.27, 0.55],
            [0.23, 0.62],
            [0.23, 0.9],
            [0.3, 0.96],
            [0.3, 1.08],
            [0.25, 1.12],
            [0, 1.12]
        ]);

        const top = addMesh(
            group,
            new THREE.CylinderGeometry(0.31, 0.31, 0.12, 4),
            material,
            0,
            1.38,
            0
        );

        top.rotation.y = Math.PI / 4;

        return group;
    }

    /* KNIGHT */

    function makeKnight(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addLathe(group, material, [
            [0.31, 0],
            [0.34, 0.1],
            [0.23, 0.2],
            [0.2, 0.42],
            [0.26, 0.52],
            [0.22, 0.62]
        ]);

        const neck = addMesh(
            group,
            new THREE.BoxGeometry(0.32, 0.75, 0.3),
            material,
            0,
            1.05,
            0
        );

        neck.rotation.z = -0.22;

        const head = addMesh(
            group,
            new THREE.SphereGeometry(0.22, 24, 20),
            material,
            0,
            1.48,
            0
        );

        head.scale.set(0.8, 1.3, 1);

        const ear = addMesh(
            group,
            new THREE.ConeGeometry(0.11, 0.35, 4),
            material,
            0,
            1.78,
            0
        );

        ear.rotation.z = -0.2;

        return group;
    }

    /* BISHOP */

    function makeBishop(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addLathe(group, material, [
            [0.31, 0],
            [0.34, 0.1],
            [0.23, 0.2],
            [0.18, 0.42],
            [0.14, 0.7],
            [0.2, 0.82],
            [0.25, 0.94],
            [0.2, 1.04],
            [0.12, 1.16],
            [0.08, 1.25],
            [0, 1.25]
        ]);

        addMesh(
            group,
            new THREE.SphereGeometry(0.11, 24, 20),
            materials.gold,
            0,
            1.5,
            0
        );

        return group;
    }

    /* QUEEN */

    function makeQueen(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addLathe(group, material, [
            [0.31, 0],
            [0.34, 0.1],
            [0.25, 0.2],
            [0.2, 0.4],
            [0.14, 0.65],
            [0.19, 0.76],
            [0.27, 0.84],
            [0.21, 0.91],
            [0.12, 1.02],
            [0.1, 1.12],
            [0.07, 1.18],
            [0, 1.18]
        ]);

        addMesh(
            group,
            new THREE.SphereGeometry(0.11, 24, 20),
            materials.gold,
            0,
            1.47,
            0
        );

        return group;
    }

    /* KING */

    function makeKing(material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addLathe(group, material, [
            [0.31, 0],
            [0.34, 0.1],
            [0.24, 0.2],
            [0.19, 0.43],
            [0.13, 0.68],
            [0.18, 0.79],
            [0.26, 0.87],
            [0.2, 0.95],
            [0.12, 1.04],
            [0.09, 1.16],
            [0.12, 1.22],
            [0, 1.22]
        ]);

        addMesh(
            group,
            new THREE.BoxGeometry(0.055, 0.32, 0.055),
            materials.gold,
            0,
            1.62,
            0
        );

        addMesh(
            group,
            new THREE.BoxGeometry(0.22, 0.055, 0.055),
            materials.gold,
            0,
            1.65,
            0
        );

        return group;
    }

    /* PIECE COLLECTION */

    const pieces = [];

    const constructors = {
        pawn: makePawn,
        rook: makeRook,
        knight: makeKnight,
        bishop: makeBishop,
        queen: makeQueen,
        king: makeKing
    };

    function addPiece(type, color, file, rank) {
        const material = color === "White"
            ? materials.white
            : materials.black;

        const group = constructors[type](material);

        group.position.set(file - 3.5, 0, 3.5 - rank);

        group.userData.pieceData = {
            type,
            color,
            file,
            rank
        };

        piecesGroup.add(group);
        pieces.push(group);
        return group;
    }

    /* INITIAL CHESS POSITION */

    const backRank = [
        "rook",
        "knight",
        "bishop",
        "queen",
        "king",
        "bishop",
        "knight",
        "rook"
    ];

    for (let file = 0; file < 8; file++) {
        addPiece(backRank[file], "White", file, 0);
        addPiece("pawn", "White", file, 1);
        addPiece("pawn", "Black", file, 6);
        addPiece(backRank[file], "Black", file, 7);
    }

    /* BOARD POSITIONING */

    function positionBoard() {
        const width = container.clientWidth;

        if (width <= 650) {
            boardGroup.position.x = 0;
            boardGroup.scale.setScalar(0.76);
        } else if (width <= 1050) {
            boardGroup.position.x = 0;
            boardGroup.scale.setScalar(0.88);
        } else {
            boardGroup.position.x = 0;
            boardGroup.scale.setScalar(0.92);
        }
    }

    positionBoard();

    /* CAMERA CONTROLS */

    const orbit = new OrbitControls(camera, renderer.domElement);

    orbit.enableDamping = true;
    orbit.dampingFactor = 0.055;
    orbit.enablePan = false;
    orbit.minDistance = 8;
    orbit.maxDistance = 19;
    orbit.minPolarAngle = 0.35;
    orbit.maxPolarAngle = Math.PI / 2.05;
    orbit.target.set(0, 0, 0);
    orbit.update();

    /* PIECE MOVEMENT CALCULATIONS */

    function insideBoard(file, rank) {
        return (
            file >= 0 &&
            file < 8 &&
            rank >= 0 &&
            rank < 8
        );
    }

    function calculateMoves(piece) {
        const { type, color, file, rank } = piece.userData.pieceData;
        const moves = [];

        function add(fileOffset, rankOffset, capture = false) {
            const targetFile = file + fileOffset;
            const targetRank = rank + rankOffset;

            if (!insideBoard(targetFile, targetRank)) return;

            moves.push({
                file: targetFile,
                rank: targetRank,
                capture
            });
        }

        function slide(directions) {
            directions.forEach(([df, dr]) => {
                for (let distance = 1; distance < 8; distance++) {
                    const targetFile = file + df * distance;
                    const targetRank = rank + dr * distance;

                    if (!insideBoard(targetFile, targetRank)) break;
                    add(df * distance, dr * distance);
                }
            });
        }

        if (type === "king") {
            for (let df = -1; df <= 1; df++) {
                for (let dr = -1; dr <= 1; dr++) {
                    if (df === 0 && dr === 0) continue;
                    add(df, dr);
                }
            }
        }

        if (type === "queen") {
            slide([
                [0, 1],
                [0, -1],
                [1, 0],
                [-1, 0],
                [1, 1],
                [1, -1],
                [-1, 1],
                [-1, -1]
            ]);
        }

        if (type === "rook") {
            slide([
                [0, 1],
                [0, -1],
                [1, 0],
                [-1, 0]
            ]);
        }

        if (type === "bishop") {
            slide([
                [1, 1],
                [1, -1],
                [-1, 1],
                [-1, -1]
            ]);
        }

        if (type === "knight") {
            [
                [1, 2],
                [2, 1],
                [-1, 2],
                [-2, 1],
                [1, -2],
                [2, -1],
                [-1, -2],
                [-2, -1]
            ].forEach(([df, dr]) => add(df, dr));
        }

        if (type === "pawn") {
            const direction = color === "White" ? 1 : -1;

            add(0, direction);

            if (
                (color === "White" && rank === 1) ||
                (color === "Black" && rank === 6)
            ) {
                add(0, direction * 2);
            }

            add(-1, direction, true);
            add(1, direction, true);
        }

        return moves;
    }

    /* ELECTRIC AUDIO */

    let audioContext = null;
    let electricityNoiseBuffer = null;

    function getAudioContext() {
        if (!audioContext) {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) return null;

            audioContext = new AudioContextClass();

            const bufferLength = Math.floor(audioContext.sampleRate * 0.35);

            electricityNoiseBuffer = audioContext.createBuffer(
                1,
                bufferLength,
                audioContext.sampleRate
            );

            const channel = electricityNoiseBuffer.getChannelData(0);

            for (let i = 0; i < bufferLength; i++) {
                channel[i] =
                    (Math.random() * 2 - 1) * (1 - i / bufferLength);
            }
        }

        if (audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }

        return audioContext;
    }

    function playElectricActivation() {
        const context = getAudioContext();
        if (!context) return;

        const now = context.currentTime;

        const tone = context.createOscillator();
        const toneGain = context.createGain();
        const filter = context.createBiquadFilter();

        tone.type = "sawtooth";
        tone.frequency.setValueAtTime(150, now);
        tone.frequency.exponentialRampToValueAtTime(720, now + 0.12);
        tone.frequency.exponentialRampToValueAtTime(390, now + 0.28);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1500, now);
        filter.frequency.exponentialRampToValueAtTime(700, now + 0.3);

        toneGain.gain.setValueAtTime(0.0001, now);
        toneGain.gain.exponentialRampToValueAtTime(0.075, now + 0.035);
        toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);

        tone.connect(filter);
        filter.connect(toneGain);
        toneGain.connect(context.destination);

        tone.start(now);
        tone.stop(now + 0.34);

        const low = context.createOscillator();
        const lowGain = context.createGain();

        low.type = "sine";
        low.frequency.setValueAtTime(95, now);
        low.frequency.exponentialRampToValueAtTime(48, now + 0.22);

        lowGain.gain.setValueAtTime(0.0001, now);
        lowGain.gain.exponentialRampToValueAtTime(0.045, now + 0.025);
        lowGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

        low.connect(lowGain);
        lowGain.connect(context.destination);

        low.start(now);
        low.stop(now + 0.26);
    }

    // Small electrical crackle for every fiber as it appears.
    function playFiberCrackle(delay = 0) {
        const context = getAudioContext();

        if (!context || !electricityNoiseBuffer) return;

        const startAt = context.currentTime + delay;

        const source = context.createBufferSource();
        const highPass = context.createBiquadFilter();
        const bandPass = context.createBiquadFilter();
        const gain = context.createGain();

        source.buffer = electricityNoiseBuffer;

        highPass.type = "highpass";
        highPass.frequency.setValueAtTime(
            1800 + Math.random() * 900,
            startAt
        );

        bandPass.type = "bandpass";
        bandPass.frequency.setValueAtTime(
            4200 + Math.random() * 2200,
            startAt
        );
        bandPass.Q.value = 0.7;

        const volume = 0.012 + Math.random() * 0.009;
        const duration = 0.045 + Math.random() * 0.035;

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(
            volume,
            startAt + 0.006
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            startAt + duration
        );

        source.connect(highPass);
        highPass.connect(bandPass);
        bandPass.connect(gain);
        gain.connect(context.destination);

        source.start(startAt);
        source.stop(startAt + duration + 0.01);
    }

    function playPowerDown() {
        const context = getAudioContext();
        if (!context) return;

        const now = context.currentTime;

        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(420, now);
        oscillator.frequency.exponentialRampToValueAtTime(125, now + 0.2);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(now);
        oscillator.stop(now + 0.24);
    }

    /* LIGHTNING AND MOVE INDICATORS */

    const activeEffects = [];
    let fiberSoundIndex = 0;

    function createLightning(start, end) {
        playFiberCrackle(fiberSoundIndex * 0.055);
        fiberSoundIndex++;

        const points = [];
        const segments = 11;

        for (let i = 0; i <= segments; i++) {
            const progress = i / segments;

            const point = new THREE.Vector3().lerpVectors(
                start,
                end,
                progress
            );

            if (i !== 0 && i !== segments) {
                const variation = (Math.random() - 0.5) * 0.18;

                point.x += variation;
                point.z += variation * 0.7;
                point.y += Math.sin(progress * Math.PI) * 0.24;
            }

            points.push(point);
        }

        const geometry = new THREE.BufferGeometry().setFromPoints(points);

        const glowMaterial = new THREE.LineBasicMaterial({
            color: 0x00bfff,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const coreMaterial = new THREE.LineBasicMaterial({
            color: 0x8ff7ff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const glowLine = new THREE.Line(geometry, glowMaterial);
        const coreLine = new THREE.Line(geometry, coreMaterial);

        effectGroup.add(glowLine);
        effectGroup.add(coreLine);

        activeEffects.push({
            glowLine,
            glowMaterial,
            coreLine,
            coreMaterial,
            phase: Math.random() * Math.PI * 2
        });
    }

    function createMoveMarker(move) {
        const x = move.file - 3.5;
        const z = 3.5 - move.rank;
        const isCapture = move.capture;

        // Dark overlay: remains visible on both light and dark board squares.
        const tileMaterial = new THREE.MeshBasicMaterial({
            color: isCapture ? 0x71320c : 0x004b68,
            transparent: true,
            opacity: 0.78,
            blending: THREE.NormalBlending,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        const tile = new THREE.Mesh(
            new THREE.PlaneGeometry(0.94, 0.94),
            tileMaterial
        );

        tile.rotation.x = -Math.PI / 2;
        tile.position.set(x, 0.145, z);
        effectGroup.add(tile);

        // Bright outline around each destination square.
        const borderGeometry = new THREE.EdgesGeometry(
            new THREE.PlaneGeometry(0.94, 0.94)
        );

        const borderMaterial = new THREE.LineBasicMaterial({
            color: isCapture ? 0xffb04a : 0x45f5ff,
            transparent: true,
            opacity: 1,
            depthWrite: false
        });

        const border = new THREE.LineSegments(
            borderGeometry,
            borderMaterial
        );

        border.rotation.x = -Math.PI / 2;
        border.position.set(x, 0.17, z);
        effectGroup.add(border);

        // Outer luminous ring.
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: isCapture ? 0xffa12b : 0x00eaff,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.25, 0.035, 10, 40),
            ringMaterial
        );

        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, 0.205, z);
        effectGroup.add(ring);

        // Smaller inner ring.
        const innerRingMaterial = new THREE.MeshBasicMaterial({
            color: isCapture ? 0xffd08a : 0xb7ffff,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const innerRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.105, 0.012, 8, 32),
            innerRingMaterial
        );

        innerRing.rotation.x = Math.PI / 2;
        innerRing.position.set(x, 0.21, z);
        effectGroup.add(innerRing);

        const start = new THREE.Vector3(
            selectedPiece.position.x,
            1.3,
            selectedPiece.position.z
        );

        const end = new THREE.Vector3(x, 0.22, z);
        createLightning(start, end);

        activeEffects.push({
            tile,
            tileMaterial,
            border,
            borderMaterial,
            ring,
            ringMaterial,
            innerRing,
            innerRingMaterial,
            phase: Math.random() * Math.PI * 2
        });
    }

    function clearEffects() {
        while (effectGroup.children.length > 0) {
            const object = effectGroup.children[0];
            effectGroup.remove(object);

            if (object.geometry) {
                object.geometry.dispose();
            }

            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(material => material.dispose());
                } else {
                    object.material.dispose();
                }
            }
        }

        activeEffects.length = 0;
    }

    /* SELECTION */

    let selectedPiece = null;

    function restorePieces() {
        const hadSelection = selectedPiece !== null;
        selectedPiece = null;

        if (hadSelection) playPowerDown();

        pieces.forEach(piece => {
            piece.visible = true;
        });

        clearEffects();

        gsap.to(selectionLight, {
            intensity: 0,
            duration: 0.3
        });

        options.onSelect?.(null);
    }

    function selectPiece(piece) {
        if (selectedPiece === piece) {
            restorePieces();
            return;
        }

        selectedPiece = piece;
        fiberSoundIndex = 0;
        playElectricActivation();

        pieces.forEach(otherPiece => {
            otherPiece.visible = otherPiece === piece;
        });

        clearEffects();

        const data = piece.userData.pieceData;
        const moves = calculateMoves(piece);

        const lightPosition = new THREE.Vector3(
            piece.position.x,
            2,
            piece.position.z
        );

        selectionLight.position.copy(lightPosition);

        gsap.to(selectionLight, {
            intensity: 28,
            duration: 0.5
        });

        moves.forEach(move => {
            createMoveMarker(move);
        });

        gsap.fromTo(
            piece.scale,
            {
                x: 0.94,
                y: 0.94,
                z: 0.94
            },
            {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.45,
                ease: "back.out(2)"
            }
        );

        options.onSelect?.({
            name: data.type.charAt(0).toUpperCase() + data.type.slice(1),
            color: data.color
        });
    }

    /* RAYCASTING */

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function handlePointer(event) {
        const rect = renderer.domElement.getBoundingClientRect();

        pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const intersections = raycaster.intersectObjects(
            piecesGroup.children.filter(piece => piece.visible),
            true
        );

        if (!intersections.length) return;

        let object = intersections[0].object;

        while (object && !object.userData.pieceData) {
            object = object.parent;
        }

        if (!object || !object.userData.pieceData) return;

        selectPiece(object);
    }

    renderer.domElement.addEventListener("click", handlePointer);

    /* INITIAL BOARD ENTRANCE */

    const finalScale = boardGroup.scale.x;
    boardGroup.scale.setScalar(finalScale * 0.94);

    gsap.to(boardGroup.scale, {
        x: finalScale,
        y: finalScale,
        z: finalScale,
        duration: 1.8,
        ease: "power3.out",
        delay: 0.2
    });

    /* RESIZE */

    const resizeObserver = new ResizeObserver(() => {
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight;

        if (!newWidth || !newHeight) return;

        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(newWidth, newHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

        positionBoard();
        orbit.update();
    });

    resizeObserver.observe(container);

    /* ANIMATION */

    const clock = new THREE.Clock();
    let animationFrame;

    function animate() {
        animationFrame = requestAnimationFrame(animate);

        const time = clock.getElapsedTime();
        orbit.update();

        activeEffects.forEach(effect => {
            const pulse = 0.82 + Math.sin(time * 3 + effect.phase) * 0.14;
            const ringPulse = 1 + Math.sin(time * 2.5 + effect.phase) * 0.07;

            if (effect.glowMaterial) {
                effect.glowMaterial.opacity = pulse * 0.78;
            }

            if (effect.coreMaterial) {
                effect.coreMaterial.opacity =
                    0.82 + Math.sin(time * 4 + effect.phase) * 0.16;
            }

            if (effect.tileMaterial) {
                effect.tileMaterial.opacity =
                    0.76 + Math.sin(time * 2.5 + effect.phase) * 0.06;
            }

            if (effect.borderMaterial) {
                effect.borderMaterial.opacity = pulse;
            }

            if (effect.ringMaterial) {
                effect.ringMaterial.opacity = pulse;
                effect.ring.scale.setScalar(ringPulse);
            }

            if (effect.innerRingMaterial) {
                effect.innerRingMaterial.opacity =
                    0.78 + Math.sin(time * 3.5 + effect.phase) * 0.16;

                effect.innerRing.scale.setScalar(
                    1 + Math.sin(time * 3.5 + effect.phase) * 0.05
                );
            }
        });

        renderer.render(scene, camera);
    }

    animate();

    /* LOADING */

    requestAnimationFrame(() => {
        window.setTimeout(() => {
            options.loading?.classList.add("hidden");
        }, 500);
    });

    /* CLEANUP */

    function dispose() {
        cancelAnimationFrame(animationFrame);
        resizeObserver.disconnect();
        orbit.dispose();

        renderer.domElement.removeEventListener("click", handlePointer);

        clearEffects();

        gsap.killTweensOf(boardGroup.scale);
        gsap.killTweensOf(selectionLight);

        scene.traverse(object => {
            if (object.geometry) {
                object.geometry.dispose();
            }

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

        if (audioContext && audioContext.state !== "closed") {
            audioContext.close().catch(() => {});
        }

        if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
        }
    }

    dispose.restorePieces = restorePieces;
    return dispose;
}
