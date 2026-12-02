// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x080c16);
        this.scene.fog = new THREE.FogExp2(0x080c16, 0.02);

        this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 4, 10);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.maxDistance = 25;
            this.controls.minDistance = 2;
        }

        // Lighting
        const ambient = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambient);

        this.dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        this.dirLight.position.set(5, 10, 8);
        this.dirLight.castShadow = true;
        this.scene.add(this.dirLight);

        // Dynamic cavity light
        this.cavityLight = new THREE.PointLight(0xffaa00, 3, 20);
        this.cavityLight.position.set(0, 0, 0.5);
        this.scene.add(this.cavityLight);
    }

    createApparatus() {
        this.furnaceGroup = new THREE.Group();

        // 1. Heavy Base Stand
        const baseGeo = new THREE.CylinderGeometry(3.5, 3.8, 0.6, 32);
        const baseMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            metalness: 0.85,
            roughness: 0.25
        });
        const base = new THREE.Mesh(baseGeo, baseMat);
        base.position.y = -3;
        this.furnaceGroup.add(base);

        // Support Post
        const postGeo = new THREE.CylinderGeometry(0.5, 0.5, 3.0, 24);
        const post = new THREE.Mesh(postGeo, baseMat);
        post.position.y = -1.5;
        this.furnaceGroup.add(post);

        // 2. Lummer-Pringsheim Furnace Outer Body with Cooling Fins
        const outerBodyGeo = new THREE.CylinderGeometry(2.4, 2.4, 4.0, 32);
        outerBodyGeo.rotateZ(Math.PI / 2);
        const outerMat = new THREE.MeshStandardMaterial({
            color: 0x334155,
            metalness: 0.8,
            roughness: 0.3
        });
        const outerBody = new THREE.Mesh(outerBodyGeo, outerMat);
        this.furnaceGroup.add(outerBody);

        // Cooling Fins around furnace
        const finMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2 });
        for (let i = -1.6; i <= 1.6; i += 0.4) {
            const finGeo = new THREE.TorusGeometry(2.6, 0.08, 16, 32);
            finGeo.rotateY(Math.PI / 2);
            const fin = new THREE.Mesh(finGeo, finMat);
            fin.position.x = i;
            this.furnaceGroup.add(fin);
        }

        // 3. Blackbody Internal Cavity (Cutaway / Viewable Aperture)
        const innerGeo = new THREE.SphereGeometry(1.6, 32, 32);
        this.innerMat = new THREE.MeshStandardMaterial({
            color: 0xffaa00,
            emissive: 0xffaa00,
            emissiveIntensity: 1.2,
            roughness: 0.3
        });
        this.innerSphere = new THREE.Mesh(innerGeo, this.innerMat);
        this.mat = this.innerMat;
        this.furnaceGroup.add(this.innerSphere);

        // Front Aperture Snout (Lummer-Pringsheim collimating hole)
        const snoutGeo = new THREE.CylinderGeometry(0.7, 0.9, 1.2, 32);
        snoutGeo.rotateZ(-Math.PI / 2);
        const snoutMat = new THREE.MeshStandardMaterial({
            color: 0xd97706, // Polished brass
            metalness: 0.85,
            roughness: 0.2
        });
        const snout = new THREE.Mesh(snoutGeo, snoutMat);
        snout.position.x = 2.4;
        this.furnaceGroup.add(snout);

        // Emitted Volumetric Light Beam
        const beamGeo = new THREE.CylinderGeometry(0.4, 1.8, 6.0, 32);
        beamGeo.rotateZ(-Math.PI / 2);
        this.beamMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.35,
            blending: THREE.AdditiveBlending
        });
        this.beam = new THREE.Mesh(beamGeo, this.beamMat);
        this.beam.position.x = 5.8;
        this.furnaceGroup.add(this.beam);

        this.scene.add(this.furnaceGroup);
    }

    updateAppearance() {
        const colorHex = this.physics.getColorFromTemperature();
        const t = this.physics.temperature;

        // Dynamic emissive intensity scaling with Stefan-Boltzmann
        const normIntensity = Math.min(2.5, Math.max(0.4, (t / 4000)));

        this.innerMat.color.setHex(colorHex);
        this.innerMat.emissive.setHex(colorHex);
        this.innerMat.emissiveIntensity = normIntensity;

        this.cavityLight.color.setHex(colorHex);
        this.cavityLight.intensity = normIntensity * 2.5;

        this.beamMat.color.setHex(colorHex);
        this.beamMat.opacity = Math.min(0.65, 0.15 + normIntensity * 0.2);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();

        // Slow cinematic orbit when user is idle
        if (this.furnaceGroup) {
            this.furnaceGroup.rotation.y += 0.002;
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
