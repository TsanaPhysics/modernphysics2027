// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.galaxies = [];

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x020205);
        this.scene.fog = new THREE.FogExp2(0x020205, 0.015);

        this.camera = new THREE.PerspectiveCamera(55, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 15, 45);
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
    }

    createApparatus() {
        // Create "Galaxies" -> Sprites or Points
        const count = 500;
        this.galaxies = [];

        // Spiral Galaxy Texture (procedural check?)
        // Let's use simple blurry dots for now
        const canvas = document.createElement('canvas');
        canvas.width = 32; canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'white');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        const tex = new THREE.CanvasTexture(canvas);

        const material = new THREE.SpriteMaterial({
            map: tex,
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });

        for (let i = 0; i < count; i++) {
            const sprite = new THREE.Sprite(material.clone());

            // Random position in sphere
            const r = 10 + Math.random() * 40; // Avoid center (observer)
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);

            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);

            sprite.position.set(x, y, z);

            // Store initial "Comoving Coordinates"
            sprite.userData = {
                x0: x, y0: y, z0: z,
                baseColor: 0xffffff,
                distance0: r
            };

            // Random sizes
            const size = 0.5 + Math.random() * 1.5;
            sprite.scale.set(size, size, 1);

            this.scene.add(sprite);
            this.galaxies.push(sprite);
        }
    }

    updateUniverse() {
        const a = this.physics.scaleFactor;

        this.galaxies.forEach(g => {
            const d = g.userData;
            // Proper distance = scale * comoving
            g.position.set(d.x0 * a, d.y0 * a, d.z0 * a);

            // Redshift calculation
            // Current distance
            const dist = Math.sqrt(g.position.x ** 2 + g.position.y ** 2 + g.position.z ** 2);
            // In our scaleless model, let's say 1 unit = 100 Mpc?
            const mpc = dist * 100;
            const z = this.physics.getRedshift(mpc);

            // Update Color
            const newColor = this.physics.getRedshiftedColor(d.baseColor, z);
            g.material.color.setHex(newColor);

            // Faintness due to distance (Inverse Square Law)?
            // brightness ~ 1/d^2
            // d0 is ~25 (avg). current d can be 50.
            const brightness = 1.0 / (a * a);
            g.material.opacity = 0.8 * Math.max(0.2, brightness);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        this.updateUniverse();

        // Slow rotation
        this.scene.rotation.y += 0.0005;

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
