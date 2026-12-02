// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.nucleiMeshes = [];
        this.isRunning = false;

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x050508);

        this.camera = new THREE.PerspectiveCamera(55, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 12, 18);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
        }

        const light = new THREE.PointLight(0xffffff, 2, 50);
        light.position.set(5, 12, 8);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    }

    createApparatus() {
        // Grid of 100 Nuclei (10x10)
        const geometry = new THREE.SphereGeometry(0.4, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x10b981, // Green (Stable/Unstable initial)
            emissive: 0x065f46
        });

        this.nucleiGroup = new THREE.Group();
        this.nucleiMeshes = [];

        // Grid layout centered
        const spacing = 1.5;
        const cols = 10;
        const rows = 10;

        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                const mesh = new THREE.Mesh(geometry, material.clone());
                mesh.position.set(
                    (j - cols / 2 + 0.5) * spacing,
                    0,
                    (i - rows / 2 + 0.5) * spacing
                );
                // Custom prop to track state
                mesh.userData = { decayed: false };
                this.nucleiGroup.add(mesh);
                this.nucleiMeshes.push(mesh);
            }
        }
        this.scene.add(this.nucleiGroup);
    }

    reset() {
        this.nucleiMeshes.forEach(mesh => {
            mesh.material.color.setHex(0x10b981); // Green
            mesh.material.emissive.setHex(0x065f46);
            mesh.userData.decayed = false;
        });
        this.isRunning = false;
    }

    start() {
        this.isRunning = true;
    }

    decayNucleus(index) {
        if (this.nucleiMeshes[index].userData.decayed) return;

        const mesh = this.nucleiMeshes[index];
        mesh.userData.decayed = true;
        mesh.material.color.setHex(0x374151); // Dark Grey (Stable Product)
        mesh.material.emissive.setHex(0x000000);

        // Flash efffect / Particle emission?
        this.emitParticle(mesh.position);
    }

    emitParticle(pos) {
        const geo = new THREE.SphereGeometry(0.1, 8, 8);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const p = new THREE.Mesh(geo, mat);
        p.position.copy(pos);
        this.scene.add(p);

        // Random direction
        const dir = new THREE.Vector3(
            Math.random() - 0.5, Math.random(), Math.random() - 0.5
        ).normalize();

        const animateP = () => {
            if (p.position.y > 10 || p.position.y < -5) {
                this.scene.remove(p);
                return;
            }
            p.position.add(dir.clone().multiplyScalar(0.2));
            requestAnimationFrame(animateP);
        };
        animateP();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();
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
