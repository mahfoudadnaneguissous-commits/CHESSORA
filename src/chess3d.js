
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import gsap from "gsap";

export function createChess3D(container, controls = {}) {
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        35,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    const isMobile = window.matchMedia("(max-width: 760px)").matches;

    camera.position.set(
        isMobile ? 0 : 1.5,
        10.5,
        isMobile ? 14 : 12.5
    );

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xd9c9a9, 1.35));

    const keyLight = new THREE.DirectionalLight(0xffe5b7, 3);
    keyLight.position.set(-5, 10, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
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

    // Materials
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

    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const pieceGroup = new THREE.Group();
    boardGroup.add(pieceGroup);

    // Board base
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

    // Board squares
    const squareGeometry = new THREE.BoxGeometry(1, 0.12, 1);

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const isLight = (row + col) % 2 === 0;

            const square = new THREE.Mesh(
                squareGeometry,
                isLight ? materials.boardLight : materials.boardDark
            );

            square.position.set(col - 3.5, 0.075, row - 3.5);
            square.receiveShadow = true;
            boardGroup.add(square);
        }
    }

    // Gold frame
    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(8.42, 0.045, 8.42),
        materials.gold
    );

    frame.position.y = -0.35;
    boardGroup.add(frame);

    // Coordinate labels
    const letters = "abcdefgh";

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

    for (let i = 0; i < 8; i++) {
        createLabel(letters[i], i - 3.5, 4.12);
        createLabel(letters[i], i - 3.5, -4.12);
        createLabel(String(i + 1), -4.12, i - 3.5);
        createLabel(String(i + 1), 4.12, i - 3.5);
    }

    // Shared piece helpers
    function addMesh(group, geometry, material, x, y, z) {
        const mesh = new THREE.Mesh(geometry, material);

        mesh.position.set(x, y, z);
        mesh.castShadow = true;

        // Pieces still cast shadows, but don't calculate
        // shadows falling onto their own surfaces.
        mesh.receiveShadow = false;

        group.add(mesh);
        return mesh;
    }

    function addLathe(group, material, points, x, z) {
        const geometry = new THREE.LatheGeometry(
            points.map(([radius, height]) => new THREE.Vector2(radius, height)),
            32
        );

        const mesh = addMesh(group, geometry, material, x, 0.14, z);
        return mesh;
    }

    function addPieceBase(group) {
        addMesh(
            group,
            new THREE.CylinderGeometry(0.3, 0.34, 0.13, 32),
            materials.gold,
            0, 0.2, 0
        );
    }

    // Pawn
    function makePawn(x, z, material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addMesh(
            group,
            new THREE.CylinderGeometry(0.15, 0.25, 0.42, 32),
            material,
            0, 0.46, 0
        );

        const collar = addMesh(
            group,
            new THREE.TorusGeometry(0.17, 0.035, 10, 32),
            materials.gold,
            0, 0.65, 0
        );

        collar.rotation.x = Math.PI / 2;

        addMesh(
            group,
            new THREE.SphereGeometry(0.16, 24, 20),
            material,
            0, 0.82, 0
        );

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // Rook
    function makeRook(x, z, material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addMesh(
            group,
            new THREE.CylinderGeometry(0.23, 0.29, 0.55, 32),
            material,
            0, 0.53, 0
        );

        addMesh(
            group,
            new THREE.CylinderGeometry(0.29, 0.23, 0.13, 32),
            materials.gold,
            0, 0.87, 0
        );

        addMesh(
            group,
            new THREE.BoxGeometry(0.53, 0.16, 0.53),
            material,
            0, 1.01, 0
        );

        const positions = [
            [-0.19, -0.19],
            [0.19, -0.19],
            [-0.19, 0.19],
            [0.19, 0.19]
        ];

        positions.forEach(([px, pz]) => {
            addMesh(
                group,
                new THREE.BoxGeometry(0.13, 0.15, 0.13),
                material,
                px, 1.15, pz
            );
        });

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // Knight
    function makeKnight(x, z, material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addMesh(
            group,
            new THREE.CylinderGeometry(0.2, 0.27, 0.45, 32),
            material,
            0, 0.5, 0
        );

        const neck = addMesh(
            group,
            new THREE.CylinderGeometry(0.13, 0.2, 0.45, 24),
            material,
            0, 0.84, 0
        );

        neck.rotation.z = -0.22;

        const head = addMesh(
            group,
            new THREE.ConeGeometry(0.19, 0.48, 4),
            material,
            0, 1.12, 0
        );

        head.rotation.z = -0.2;

        const mane = addMesh(
            group,
            new THREE.ConeGeometry(0.12, 0.42, 5),
            materials.gold,
            -0.13, 1.04, 0
        );

        mane.rotation.z = -0.2;

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // Bishop
    function makeBishop(x, z, material) {
        const group = new THREE.Group();
        addPieceBase(group);

        addMesh(
            group,
            new THREE.CylinderGeometry(0.18, 0.28, 0.55, 32),
            material,
            0, 0.53, 0
        );

        const upper = addMesh(
            group,
            new THREE.SphereGeometry(0.2, 24, 24),
            material,
            0, 0.93, 0
        );

        upper.scale.set(0.8, 1.35, 0.8);

        addMesh(
            group,
            new THREE.ConeGeometry(0.13, 0.34, 24),
            materials.gold,
            0, 1.2, 0
        );

        addMesh(
            group,
            new THREE.SphereGeometry(0.055, 16, 16),
            material,
            0, 1.39, 0
        );

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // Queen
    function makeQueen(x, z, material) {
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
        ], 0, 0);

        addMesh(
            group,
            new THREE.SphereGeometry(0.11, 24, 20),
            materials.gold,
            0, 1.47, 0
        );

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // King
    function makeKing(x, z, material) {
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
        ], 0, 0);

        addMesh(
            group,
            new THREE.BoxGeometry(0.055, 0.32, 0.055),
            materials.gold,
            0, 1.62, 0
        );

        addMesh(
            group,
            new THREE.BoxGeometry(0.22, 0.055, 0.055),
            materials.gold,
            0, 1.65, 0
        );

        group.position.set(x, 0, z);
        pieceGroup.add(group);
        return group;
    }

    // Initial positions
    const whiteBackRank = [
        makeRook(-3.5, 3.5, materials.white),
        makeKnight(-2.5, 3.5, materials.white),
        makeBishop(-1.5, 3.5, materials.white),
        makeQueen(-0.5, 3.5, materials.white),
        makeKing(0.5, 3.5, materials.white),
        makeBishop(1.5, 3.5, materials.white),
        makeKnight(2.5, 3.5, materials.white),
        makeRook(3.5, 3.5, materials.white)
    ];

    const blackBackRank = [
        makeRook(-3.5, -3.5, materials.black),
        makeKnight(-2.5, -3.5, materials.black),
        makeBishop(-1.5, -3.5, materials.black),
        makeQueen(-0.5, -3.5, materials.black),
        makeKing(0.5, -3.5, materials.black),
        makeBishop(1.5, -3.5, materials.black),
        makeKnight(2.5, -3.5, materials.black),
        makeRook(3.5, -3.5, materials.black)
    ];

    for (let col = 0; col < 8; col++) {
        makePawn(col - 3.5, 2.5, materials.white);
        makePawn(col - 3.5, -2.5, materials.black);
    }

    // Board positioning
    function positionBoard() {
        const width = container.clientWidth;

        if (width <= 760) {
            boardGroup.position.x = 0;
            boardGroup.scale.setScalar(0.76);
        } else if (width <= 1050) {
            boardGroup.position.x = 0.7;
            boardGroup.scale.setScalar(0.88);
        } else {
            boardGroup.position.x = 1.35;
            boardGroup.scale.setScalar(0.84);
        }
    }

    positionBoard();

    // Camera controls
    const orbit = new OrbitControls(camera, renderer.domElement);

    orbit.enableDamping = true;
    orbit.dampingFactor = 0.055;
    orbit.enablePan = false;
    orbit.minDistance = 8;
    orbit.maxDistance = 19;
    orbit.minPolarAngle = 0.35;
    orbit.maxPolarAngle = Math.PI / 2.05;
    orbit.target.set(boardGroup.position.x, 0, 0);
    orbit.update();

    const initialCameraPosition = camera.position.clone();
    const initialTarget = orbit.target.clone();

    controls.zoomIn?.addEventListener("click", () => {
        const direction = camera.position.clone().sub(orbit.target);
        direction.multiplyScalar(0.88);
        camera.position.copy(orbit.target).add(direction);
        camera.position.clampLength(orbit.minDistance, orbit.maxDistance);
        orbit.update();
    });

    controls.zoomOut?.addEventListener("click", () => {
        const direction = camera.position.clone().sub(orbit.target);
        direction.multiplyScalar(1.12);
        camera.position.copy(orbit.target).add(direction);
        camera.position.clampLength(orbit.minDistance, orbit.maxDistance);
        orbit.update();
    });

    controls.reset?.addEventListener("click", () => {
        gsap.to(camera.position, {
            x: initialCameraPosition.x,
            y: initialCameraPosition.y,
            z: initialCameraPosition.z,
            duration: 0.8,
            ease: "power2.inOut",
            onUpdate: () => orbit.update()
        });

        gsap.to(orbit.target, {
            x: initialTarget.x,
            y: initialTarget.y,
            z: initialTarget.z,
            duration: 0.8,
            ease: "power2.inOut",
            onUpdate: () => orbit.update()
        });
    });

    // Gentle board entrance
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

    // Resize handling
    const resizeObserver = new ResizeObserver(() => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

        positionBoard();
        orbit.target.x = boardGroup.position.x;
        orbit.update();
    });

    resizeObserver.observe(container);

    // Render loop
    let animationFrame;

    let hasRendered = false;

    function animate() {
        animationFrame = requestAnimationFrame(animate);

        orbit.update();
        renderer.render(scene, camera);

        // Hide loading screen immediately after the first render
        if (!hasRendered) {
            hasRendered = true;

            requestAnimationFrame(() => {
                controls.loading?.classList.add("hidden");
            });
        }
    }

    animate();


    // Cleanup
    return function dispose() {
        cancelAnimationFrame(animationFrame);
        resizeObserver.disconnect();
        orbit.dispose();

        scene.traverse((object) => {
            if (object.geometry) {
                object.geometry.dispose();
            }

            if (object.material) {
                const materials = Array.isArray(object.material)
                    ? object.material
                    : [object.material];

                materials.forEach((material) => {
                    if (material.map) material.map.dispose();
                    material.dispose();
                });
            }
        });

        renderer.dispose();

        if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
        }
    };
}
