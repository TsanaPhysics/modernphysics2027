// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.particles = [];
        this.hitPoints = []; // Stores accumulation on screen

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e1a);

        // Angled perspective view
        this.camera = new THREE.PerspectiveCamera(55, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 22, 18);
        this.camera.lookAt(0, 0, 5);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.target.set(0, 0, 5);
        }
    }

    createApparatus() {
        // Material
        const wallMat = new THREE.MeshBasicMaterial({ color: 0x444444 });

        // Slit Barrier (at z = 0)
        // We need 3 pieces to make 2 slits
        // Size scaling: Let's scale up physics 20um -> 2 units for visual clarity?
        // Let's use a "VisScale" factor.
        this.visScale = 100000; // 20um * 1e5 = 2.0 units

        const slitD = this.physics.slitDistance * this.visScale;
        const slitW = this.physics.slitWidth * this.visScale;
        const height = 5;
        const thick = 0.5;

        // Left Barrier
        const leftB = new THREE.Mesh(new THREE.BoxGeometry(10, height, thick), wallMat);
        leftB.position.set(-(5 + slitD / 2 + slitW), 0, 0);
        this.scene.add(leftB);

        // Center Barrier
        const centerB = new THREE.Mesh(new THREE.BoxGeometry(slitD - slitW, height, thick), wallMat);
        centerB.position.set(0, 0, 0); // Centers
        this.scene.add(centerB);

        // Right Barrier
        const rightB = new THREE.Mesh(new THREE.BoxGeometry(10, height, thick), wallMat);
        rightB.position.set(5 + slitD / 2 + slitW, 0, 0);
        this.scene.add(rightB);

        // Source (Gun) at z = -20
        const gunGeo = new THREE.BoxGeometry(2, 2, 4);
        const gunMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
        this.gun = new THREE.Mesh(gunGeo, gunMat);
        this.gun.position.set(0, 0, -20);
        this.scene.add(this.gun);

        // Detector Screen at z = 20 (scaled 1m is too far, cheat for vis)
        this.screenDist = 20;
        const screenGeo = new THREE.PlaneGeometry(30, 10);
        const screenMat = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide });
        this.detector = new THREE.Mesh(screenGeo, screenMat);
        this.detector.position.set(0, 0, this.screenDist);
        this.scene.add(this.detector);

        // Accumulation Texture/Canvas on screen?
        // For now, simpler: place small glowing dots where particles hit
        this.hitsGroup = new THREE.Group();
        this.scene.add(this.hitsGroup);

        // Wave Visualization Group
        this.waveGroup = new THREE.Group();
        this.scene.add(this.waveGroup);
    }

    clearHits() {
        this.hitsGroup.clear();
        this.waveGroup.clear();
        this.particles = [];
    }

    spawnParticles() {
        if (this.physics.mode !== 'particle') return;

        // Spawn classically
        // Either goes through slit 1 or 2 (Simplistic Monte Carlo)
        // Or hits wall

        const slitD = this.physics.slitDistance * this.visScale;
        const slitW = this.physics.slitWidth * this.visScale;

        // Randomly aim at general direction of slits from source
        // Let's just spawn "successful" particles to save compute
        const geometry = new THREE.SphereGeometry(0.2, 8, 8);
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const p = new THREE.Mesh(geometry, material);

        // Start at source
        p.position.set(0, 0, -18);

        // Pick a slit (Left or Right)
        const goLeft = Math.random() > 0.5;
        const slitX = goLeft ? -slitD / 2 : slitD / 2;
        // Jitter within slit width
        const jitter = (Math.random() - 0.5) * slitW;
        const targetX = slitX + jitter;

        // Velocity vector towards slit
        const speed = 0.5;
        const targetPos = new THREE.Vector3(targetX, 0, 0);
        const vel = targetPos.clone().sub(p.position).normalize().multiplyScalar(speed);

        // Add some random spread AFTER slit (Diffraction-ish classical spread??)
        // Classical particles go straight? Let's add slight divergence

        this.particles.push({ mesh: p, vel: vel, state: 'source_to_slit' });
        this.scene.add(p);
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.add(p.vel);

            // Pass through slit logic (z > 0)
            if (p.state === 'source_to_slit' && p.mesh.position.z >= 0) {
                p.state = 'slit_to_screen';
                // Slight spread
                p.vel.x += (Math.random() - 0.5) * 0.05;
            }

            // Hit Screen
            if (p.mesh.position.z >= this.screenDist) {
                this.recordHit(p.mesh.position.x);
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
        }
    }

    spawnWaves() {
        if (this.physics.mode !== 'wave') return;
        // Visualize expanding rings from slits
        // Create rings periodically
        if (Math.random() < 0.05) {
            this.createWaveFront();
        }
    }

    createWaveFront() {
        const slitD = this.physics.slitDistance * this.visScale;

        // Two semi-circles emerging from z=0
        const geometry = new THREE.RingGeometry(0.5, 0.7, 32, 1, 0, Math.PI); // Half ring
        const material = new THREE.MeshBasicMaterial({
            color: this.physics.getColorHex(this.physics.wavelength * 1e9),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.5
        });

        const w1 = new THREE.Mesh(geometry, material);
        w1.position.set(-slitD / 2, 0, 0);
        w1.rotation.x = -Math.PI / 2; // Lie flat

        const w2 = new THREE.Mesh(geometry, material);
        w2.position.set(slitD / 2, 0, 0);
        w2.rotation.x = -Math.PI / 2;

        this.waveGroup.add(w1);
        this.waveGroup.add(w2);

        // Animate
        const expand = () => {
            if (w1.scale.x > 30) { // Off screen
                this.waveGroup.remove(w1);
                this.waveGroup.remove(w2);
                return;
            }
            w1.scale.addScalar(0.2);
            w2.scale.addScalar(0.2);
            w1.material.opacity -= 0.005;
            w2.material.opacity -= 0.005;
            requestAnimationFrame(expand);
        }
        expand();
    }

    recordHit(x) {
        // Place a permanent dot on screen
        const dotGeo = new THREE.CircleGeometry(0.2, 8);
        const dotMat = new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.8 });
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.set(x, 0, this.screenDist - 0.1);
        this.hitsGroup.add(dot);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();

        if (this.physics.mode === 'particle') {
            this.spawnParticles();
            this.updateParticles();
        } else {
            this.spawnWaves();
            // Also draw the theoretical intensity curve on the screen?
            // Could be cool to project it.
        }

        this.renderer.render(this.scene, this.camera);
    }

    onWindowResize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }
}
