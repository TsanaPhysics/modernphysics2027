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
        this.scene.background = new THREE.Color(0x050508);
        this.createStarfield();

        this.camera = new THREE.PerspectiveCamera(55, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 4, 12);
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
        light.position.set(5, 8, 8);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    }

    createStarfield() {
        const starGeo = new THREE.BufferGeometry();
        const count = 3000;
        const posArray = new Float32Array(count * 3);
        const colArray = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            posArray[i * 3] = (Math.random() - 0.5) * 120;
            posArray[i * 3 + 1] = (Math.random() - 0.5) * 80;
            posArray[i * 3 + 2] = (Math.random() - 0.5) * 80;

            colArray[i * 3] = 0.6 + Math.random() * 0.4;
            colArray[i * 3 + 1] = 0.8;
            colArray[i * 3 + 2] = 1.0;
        }

        starGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        starGeo.setAttribute('color', new THREE.BufferAttribute(colArray, 3));
        const starMat = new THREE.PointsMaterial({ size: 0.18, vertexColors: true, transparent: true, opacity: 0.85 });
        this.stars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.stars);
    }

    createApparatus() {
        this.shipGroup = new THREE.Group();

        // Sleek Relativistic Starship Fuselage
        const bodyGeo = new THREE.ConeGeometry(0.9, 4.5, 32);
        bodyGeo.rotateZ(-Math.PI / 2); // Facing +X direction
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            metalness: 0.85,
            roughness: 0.18
        });
        this.shipBody = new THREE.Mesh(bodyGeo, bodyMat);
        this.shipGroup.add(this.shipBody);

        // Wings
        const wingGeo = new THREE.BoxGeometry(1.6, 0.08, 4.0);
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.8, roughness: 0.2 });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.set(-0.8, 0, 0);
        this.shipGroup.add(wings);

        // Cockpit canopy glass
        const canopyGeo = new THREE.SphereGeometry(0.5, 24, 24);
        canopyGeo.scale(1.8, 0.6, 0.8);
        const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, transparent: true, opacity: 0.8 });
        const canopy = new THREE.Mesh(canopyGeo, canopyMat);
        canopy.position.set(0.4, 0.5, 0);
        this.shipGroup.add(canopy);

        // Engine Ion Glow
        const engGeo = new THREE.CylinderGeometry(0.4, 0.7, 0.8, 16);
        engGeo.rotateZ(Math.PI / 2);
        this.engMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
        this.engine = new THREE.Mesh(engGeo, this.engMat);
        this.engine.position.set(-2.4, 0, 0);
        this.shipGroup.add(this.engine);

        this.scene.add(this.shipGroup);
    }

    updateVis() {
        const contraction = this.physics.getContractionFactor();
        this.shipGroup.scale.set(contraction, 1, 1);

        // Relativistic Doppler color shift of engine
        const beta = this.physics.velocityPercent;
        if (beta > 0.7) {
            this.engMat.color.setHex(0xa855f7); // Violet shifted
        } else {
            this.engMat.color.setHex(0x38bdf8); // Cyan
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();

        const dt = 0.016;
        this.physics.updateTime(dt);

        // Speed warp star motion
        const speed = Math.max(0.05, this.physics.velocityPercent * 3.5);
        const positions = this.stars.geometry.attributes.position.array;
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] -= speed;
            if (positions[i] < -60) {
                positions[i] = 60;
            }
        }
        this.stars.geometry.attributes.position.needsUpdate = true;

        this.updateVis();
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
