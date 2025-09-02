class Elephant3DSimulator {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = {
            moveForward: false,
            moveBackward: false,
            moveLeft: false,
            moveRight: false
        };
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.elephants = [];
        this.foundElephants = 0;
        this.totalElephants = 8;
        
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        
        this.init();
    }
    
    async init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLighting();
        this.createRoom();
        this.createFurniture();
        this.spawnElephants();
        this.setupControls();
        this.setupEventListeners();
        
        // Hide loading screen after setup
        setTimeout(() => {
            document.getElementById('loadingScreen').style.display = 'none';
        }, 1500);
        
        this.animate();
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2c2c2c);
        this.scene.fog = new THREE.Fog(0x2c2c2c, 50, 100);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 5, 0);
        this.camera.rotation.order = 'YXZ'; // Fix gimbal lock issues
    }
    
    setupRenderer() {
        const canvas = document.getElementById('gameCanvas');
        this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Main overhead light
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(0, 20, 0);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.camera.left = -25;
        mainLight.shadow.camera.right = 25;
        mainLight.shadow.camera.top = 25;
        mainLight.shadow.camera.bottom = -25;
        this.scene.add(mainLight);
        
        // Corner lamp light
        const lampLight = new THREE.PointLight(0xffaa44, 0.6, 30);
        lampLight.position.set(-15, 8, -15);
        lampLight.castShadow = true;
        this.scene.add(lampLight);
        
        // Another corner light
        const lamp2 = new THREE.PointLight(0xffaa44, 0.4, 25);
        lamp2.position.set(15, 6, 15);
        this.scene.add(lamp2);
    }
    
    createRoom() {
        const roomSize = 50;
        const wallHeight = 15;
        
        // Floor
        const floorGeometry = new THREE.PlaneGeometry(roomSize, roomSize);
        const floorMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x8B4513,
            transparent: true,
            opacity: 0.9
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        
        // Ceiling
        const ceilingGeometry = new THREE.PlaneGeometry(roomSize, roomSize);
        const ceilingMaterial = new THREE.MeshLambertMaterial({ color: 0xf0f0f0 });
        const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = wallHeight;
        this.scene.add(ceiling);
        
        // Walls
        const wallMaterial = new THREE.MeshLambertMaterial({ color: 0xd2b48c });
        
        // North wall
        const northWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomSize, wallHeight),
            wallMaterial
        );
        northWall.position.set(0, wallHeight/2, -roomSize/2);
        this.scene.add(northWall);
        
        // South wall
        const southWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomSize, wallHeight),
            wallMaterial
        );
        southWall.position.set(0, wallHeight/2, roomSize/2);
        southWall.rotation.y = Math.PI;
        this.scene.add(southWall);
        
        // East wall
        const eastWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomSize, wallHeight),
            wallMaterial
        );
        eastWall.position.set(roomSize/2, wallHeight/2, 0);
        eastWall.rotation.y = -Math.PI/2;
        this.scene.add(eastWall);
        
        // West wall
        const westWall = new THREE.Mesh(
            new THREE.PlaneGeometry(roomSize, wallHeight),
            wallMaterial
        );
        westWall.position.set(-roomSize/2, wallHeight/2, 0);
        westWall.rotation.y = Math.PI/2;
        this.scene.add(westWall);
    }
    
    createFurniture() {
        // Large sofa
        this.createSofa(-10, 0, -15);
        
        // Coffee table
        this.createTable(0, 0, -8);
        
        // Bookshelf
        this.createBookshelf(20, 0, -10);
        
        // Desk
        this.createDesk(15, 0, 15);
        
        // Armchair
        this.createArmchair(-18, 0, 10);
        
        // Plants
        this.createPlant(-20, 0, -20);
        this.createPlant(18, 0, -18);
        
        // Floor lamp
        this.createFloorLamp(-15, 0, -15);
    }
    
    createSofa(x, y, z) {
        const sofaGroup = new THREE.Group();
        
        // Main body
        const bodyGeometry = new THREE.BoxGeometry(8, 2, 3);
        const sofaMaterial = new THREE.MeshLambertMaterial({ color: 0x8B0000 });
        const body = new THREE.Mesh(bodyGeometry, sofaMaterial);
        body.position.y = 1;
        body.castShadow = true;
        body.receiveShadow = true;
        sofaGroup.add(body);
        
        // Back rest
        const backGeometry = new THREE.BoxGeometry(8, 3, 0.5);
        const back = new THREE.Mesh(backGeometry, sofaMaterial);
        back.position.set(0, 2.5, -1.25);
        back.castShadow = true;
        sofaGroup.add(back);
        
        // Arms
        const armGeometry = new THREE.BoxGeometry(0.5, 2, 3);
        const leftArm = new THREE.Mesh(armGeometry, sofaMaterial);
        leftArm.position.set(-3.75, 2, 0);
        leftArm.castShadow = true;
        sofaGroup.add(leftArm);
        
        const rightArm = new THREE.Mesh(armGeometry, sofaMaterial);
        rightArm.position.set(3.75, 2, 0);
        rightArm.castShadow = true;
        sofaGroup.add(rightArm);
        
        sofaGroup.position.set(x, y, z);
        this.scene.add(sofaGroup);
    }
    
    createTable(x, y, z) {
        const tableGroup = new THREE.Group();
        
        // Table top
        const topGeometry = new THREE.BoxGeometry(6, 0.2, 3);
        const tableMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const top = new THREE.Mesh(topGeometry, tableMaterial);
        top.position.y = 2;
        top.castShadow = true;
        top.receiveShadow = true;
        tableGroup.add(top);
        
        // Legs
        const legGeometry = new THREE.BoxGeometry(0.2, 2, 0.2);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        
        const positions = [[-2.8, 1, -1.3], [2.8, 1, -1.3], [-2.8, 1, 1.3], [2.8, 1, 1.3]];
        positions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(pos[0], pos[1], pos[2]);
            leg.castShadow = true;
            tableGroup.add(leg);
        });
        
        tableGroup.position.set(x, y, z);
        this.scene.add(tableGroup);
    }
    
    createBookshelf(x, y, z) {
        const shelfGroup = new THREE.Group();
        
        // Main structure
        const mainGeometry = new THREE.BoxGeometry(1, 8, 4);
        const shelfMaterial = new THREE.MeshLambertMaterial({ color: 0x4A4A4A });
        const main = new THREE.Mesh(mainGeometry, shelfMaterial);
        main.position.y = 4;
        main.castShadow = true;
        main.receiveShadow = true;
        shelfGroup.add(main);
        
        shelfGroup.position.set(x, y, z);
        this.scene.add(shelfGroup);
    }
    
    createDesk(x, y, z) {
        const deskGroup = new THREE.Group();
        
        const deskGeometry = new THREE.BoxGeometry(4, 0.2, 2);
        const deskMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const desk = new THREE.Mesh(deskGeometry, deskMaterial);
        desk.position.y = 3;
        desk.castShadow = true;
        desk.receiveShadow = true;
        deskGroup.add(desk);
        
        deskGroup.position.set(x, y, z);
        this.scene.add(deskGroup);
    }
    
    createArmchair(x, y, z) {
        const chairGroup = new THREE.Group();
        
        const seatGeometry = new THREE.BoxGeometry(3, 1.5, 3);
        const chairMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const seat = new THREE.Mesh(seatGeometry, chairMaterial);
        seat.position.y = 1.5;
        seat.castShadow = true;
        seat.receiveShadow = true;
        chairGroup.add(seat);
        
        chairGroup.position.set(x, y, z);
        this.scene.add(chairGroup);
    }
    
    createPlant(x, y, z) {
        const plantGroup = new THREE.Group();
        
        // Pot
        const potGeometry = new THREE.CylinderGeometry(1, 1.2, 1.5, 8);
        const potMaterial = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
        const pot = new THREE.Mesh(potGeometry, potMaterial);
        pot.position.y = 0.75;
        pot.castShadow = true;
        plantGroup.add(pot);
        
        // Plant
        const plantGeometry = new THREE.SphereGeometry(1.5, 8, 6);
        const plantMaterial = new THREE.MeshLambertMaterial({ color: 0x228B22 });
        const plant = new THREE.Mesh(plantGeometry, plantMaterial);
        plant.position.y = 3;
        plant.castShadow = true;
        plantGroup.add(plant);
        
        plantGroup.position.set(x, y, z);
        this.scene.add(plantGroup);
    }
    
    createFloorLamp(x, y, z) {
        const lampGroup = new THREE.Group();
        
        // Pole
        const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 7, 8);
        const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.y = 3.5;
        pole.castShadow = true;
        lampGroup.add(pole);
        
        // Lampshade
        const shadeGeometry = new THREE.ConeGeometry(2, 3, 8, 1, true);
        const shadeMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xfffacd,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const shade = new THREE.Mesh(shadeGeometry, shadeMaterial);
        shade.position.y = 6;
        lampGroup.add(shade);
        
        lampGroup.position.set(x, y, z);
        this.scene.add(lampGroup);
    }
    
    spawnElephants() {
        const elephantPositions = [
            { x: -12, y: 0.5, z: -17, scale: 0.8 },  // Behind sofa
            { x: 19, y: 4, z: -12, scale: 0.6 },     // On bookshelf
            { x: -22, y: 0.2, z: -22, scale: 0.7 }, // Behind plant
            { x: 16, y: 3.2, z: 17, scale: 0.5 },   // On desk
            { x: 2, y: 0.1, z: -6, scale: 0.4 },    // Under table
            { x: -20, y: 1.8, z: 8, scale: 0.6 },   // On armchair
            { x: -22, y: 0.1, z: 0, scale: 0.3 },   // Corner shadow
            { x: 22, y: 0.1, z: 22, scale: 0.5 }    // Far corner
        ];
        
        elephantPositions.forEach((pos, index) => {
            this.createElephant(pos.x, pos.y, pos.z, pos.scale, index);
        });
    }
    
    createElephant(x, y, z, scale, id) {
        const elephantGroup = new THREE.Group();
        
        // Make elephants clearly visible with bright gray color
        const elephantMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xA0A0A0, // Light gray - clearly visible
            transparent: false,
            opacity: 1
        });
        
        // Body - make it more elephant-like
        const bodyGeometry = new THREE.SphereGeometry(1, 12, 8);
        const body = new THREE.Mesh(bodyGeometry, elephantMaterial);
        body.scale.set(1.4, 1, 1.2); // More elephant body proportions
        body.castShadow = true;
        elephantGroup.add(body);
        
        // Head - bigger and more prominent
        const headGeometry = new THREE.SphereGeometry(0.9, 12, 8);
        const head = new THREE.Mesh(headGeometry, elephantMaterial);
        head.position.set(0, 0.4, 1.8);
        head.scale.set(0.8, 0.9, 1.1);
        head.castShadow = true;
        elephantGroup.add(head);
        
        // Trunk - more curved and visible
        const trunkCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.2, 2.5),
            new THREE.Vector3(0, -0.3, 2.8),
            new THREE.Vector3(0, -0.8, 3.2),
            new THREE.Vector3(0, -1.2, 3.0)
        ]);
        const trunkGeometry = new THREE.TubeGeometry(trunkCurve, 20, 0.25, 8, false);
        const trunk = new THREE.Mesh(trunkGeometry, elephantMaterial);
        trunk.castShadow = true;
        elephantGroup.add(trunk);
        
        // Ears - much larger and more elephant-like
        const earGeometry = new THREE.SphereGeometry(0.8, 8, 6);
        const leftEar = new THREE.Mesh(earGeometry, elephantMaterial);
        leftEar.position.set(-0.8, 0.6, 1.4);
        leftEar.scale.set(0.2, 1.2, 0.8);
        leftEar.rotation.z = 0.3;
        leftEar.castShadow = true;
        elephantGroup.add(leftEar);
        
        const rightEar = new THREE.Mesh(earGeometry, elephantMaterial);
        rightEar.position.set(0.8, 0.6, 1.4);
        rightEar.scale.set(0.2, 1.2, 0.8);
        rightEar.rotation.z = -0.3;
        rightEar.castShadow = true;
        elephantGroup.add(rightEar);
        
        // Legs - thicker and more stable
        const legGeometry = new THREE.CylinderGeometry(0.35, 0.4, 1.4, 8);
        const positions = [[-0.6, -1.2, 0.6], [0.6, -1.2, 0.6], [-0.6, -1.2, -0.4], [0.6, -1.2, -0.4]];
        positions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, elephantMaterial);
            leg.position.set(pos[0], pos[1], pos[2]);
            leg.castShadow = true;
            elephantGroup.add(leg);
        });
        
        // Tail
        const tailGeometry = new THREE.CylinderGeometry(0.05, 0.1, 1, 6);
        const tail = new THREE.Mesh(tailGeometry, elephantMaterial);
        tail.position.set(0, 0, -1.5);
        tail.rotation.x = Math.PI / 6;
        elephantGroup.add(tail);
        
        // Eyes - make them visible
        const eyeGeometry = new THREE.SphereGeometry(0.1, 6, 6);
        const eyeMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.3, 0.6, 2.5);
        elephantGroup.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.3, 0.6, 2.5);
        elephantGroup.add(rightEye);
        
        // Add a subtle glow effect to make them more noticeable
        const glowGeometry = new THREE.SphereGeometry(1.8, 16, 12);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        elephantGroup.add(glow);
        
        elephantGroup.scale.setScalar(scale);
        elephantGroup.position.set(x, y, z);
        elephantGroup.userData = { id: id, found: false };
        
        // Make elephant clickable
        elephantGroup.children.forEach(child => {
            child.userData = { elephantId: id, isElephant: true };
        });
        
        this.elephants.push(elephantGroup);
        this.scene.add(elephantGroup);
    }
    
    setupControls() {
        // Pointer lock for mouse look
        const canvas = this.renderer.domElement;
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.PI_2 = Math.PI / 2;
        
        canvas.addEventListener('click', () => {
            canvas.requestPointerLock();
        });
        
        document.addEventListener('pointerlockchange', () => {
            // Handle pointer lock changes if needed
        });
        
        document.addEventListener('mousemove', (event) => {
            if (document.pointerLockElement === canvas) {
                const sensitivity = 0.002;
                
                this.euler.setFromQuaternion(this.camera.quaternion);
                
                this.euler.y -= event.movementX * sensitivity;
                this.euler.x -= event.movementY * sensitivity;
                
                // Clamp pitch to prevent flipping
                this.euler.x = Math.max(-this.PI_2, Math.min(this.PI_2, this.euler.x));
                
                this.camera.quaternion.setFromEuler(this.euler);
            }
        });
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.controls.moveForward = true;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.controls.moveLeft = true;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.controls.moveBackward = true;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.controls.moveRight = true;
                    break;
            }
        });
        
        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.controls.moveForward = false;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.controls.moveLeft = false;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.controls.moveBackward = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.controls.moveRight = false;
                    break;
            }
        });
        
        // Mouse click for elephant detection
        document.addEventListener('click', (event) => {
            this.checkElephantClick(event);
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    checkElephantClick(event) {
        // Convert mouse coordinates to normalized device coordinates
        this.mouse.x = 0; // Center of screen for crosshair
        this.mouse.y = 0;
        
        // Set raycaster from camera center (crosshair position)
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // Check for intersections with all objects
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        
        for (let intersect of intersects) {
            if (intersect.object.userData.isElephant && !intersect.object.userData.found) {
                const elephantId = intersect.object.userData.elephantId;
                this.foundElephant(elephantId);
                break;
            }
        }
    }
    
    foundElephant(elephantId) {
        const elephant = this.elephants[elephantId];
        if (elephant.userData.found) return;
        
        elephant.userData.found = true;
        this.foundElephants++;
        
        // Change elephant appearance when found
        elephant.children.forEach(child => {
            if (child.material) {
                child.material = new THREE.MeshLambertMaterial({ 
                    color: 0xFFD700,
                    transparent: false,
                    opacity: 1
                });
                child.userData.found = true;
            }
        });
        
        // Add found animation
        const originalScale = elephant.scale.clone();
        elephant.scale.multiplyScalar(1.2);
        setTimeout(() => {
            elephant.scale.copy(originalScale);
        }, 500);
        
        this.updateScore();
        
        if (this.foundElephants >= this.totalElephants) {
            setTimeout(() => {
                this.showVictory();
            }, 1000);
        }
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.foundElephants;
    }
    
    showVictory() {
        // Exit pointer lock and show cursor when victory modal appears
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
        document.getElementById('victoryModal').style.display = 'flex';
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.handleMovement();
        this.renderer.render(this.scene, this.camera);
    }
    
    handleMovement() {
        const speed = 0.3;
        
        this.velocity.x = 0;
        this.velocity.z = 0;
        
        this.direction.set(0, 0, -1);
        this.direction.applyQuaternion(this.camera.quaternion);
        
        if (this.controls.moveForward) {
            this.velocity.add(this.direction.multiplyScalar(speed));
        }
        if (this.controls.moveBackward) {
            this.velocity.add(this.direction.multiplyScalar(-speed));
        }
        
        // Strafe movement
        this.direction.set(-1, 0, 0);
        this.direction.applyQuaternion(this.camera.quaternion);
        
        if (this.controls.moveLeft) {
            this.velocity.add(this.direction.multiplyScalar(speed));
        }
        if (this.controls.moveRight) {
            this.velocity.add(this.direction.multiplyScalar(-speed));
        }
        
        // Boundary checking
        const boundary = 22;
        const newX = this.camera.position.x + this.velocity.x;
        const newZ = this.camera.position.z + this.velocity.z;
        
        if (Math.abs(newX) < boundary) {
            this.camera.position.x = newX;
        }
        if (Math.abs(newZ) < boundary) {
            this.camera.position.z = newZ;
        }
    }
}

// Utility functions
function goHome() {
    window.location.href = 'index.html';
}

function restartGame() {
    location.reload();
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new Elephant3DSimulator();
});