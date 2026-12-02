// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.electron = null;
        this.photon = null;
        this.isAnimating = false;

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x070a14);

        this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 18, 18);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.maxDistance = 60;
            this.controls.minDistance = 3;
        }

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
        this.scene.add(ambientLight);

        // Core glow for nucleus
        const pointLight = new THREE.PointLight(0xf43f5e, 3, 60);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
    }

    createApparatus() {
        // Nucleus (Proton)
        const nucleusGeo = new THREE.SphereGeometry(1.0, 32, 32);
        const nucleusMat = new THREE.MeshStandardMaterial({
            color: 0xf43f5e,
            emissive: 0xe11d48,
            emissiveIntensity: 0.8,
            roughness: 0.2
        });
        this.nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
        this.scene.add(this.nucleus);

        // Orbits (n=1 to n=6)
        this.orbitMeshes = [];
        for (let n = 1; n <= 6; n++) {
            const radius = 2.2 * n; // Scaling for clear visibility
            const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
            const points = curve.getPoints(80);
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            geometry.rotateX(Math.PI / 2);

            const material = new THREE.LineBasicMaterial({
                color: n === this.physics.initialOrbit ? 0x38bdf8 : 0x334155,
                transparent: true,
                opacity: n === this.physics.initialOrbit ? 0.9 : 0.35,
                linewidth: 2
            });

            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
            this.orbitMeshes.push(line);
        }

        // Electron
        const electronGeo = new THREE.SphereGeometry(0.35, 24, 24);
        const electronMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.9,
            roughness: 0.1
        });
        this.electron = new THREE.Mesh(electronGeo, electronMat);

        const initR = 2.2 * this.physics.initialOrbit;
        this.electron.position.set(initR, 0, 0);
        this.scene.add(this.electron);
    }

    updateOrbitFocus() {
        this.orbitMeshes.forEach((mesh, index) => {
            const n = index + 1;
            if (n === this.physics.initialOrbit) {
                mesh.material.color.setHex(0x38bdf8);
                mesh.material.opacity = 0.9;
            } else if (n === this.physics.finalOrbit) {
                mesh.material.color.setHex(0xa855f7);
                mesh.material.opacity = 0.9;
            } else {
                mesh.material.color.setHex(0x334155);
                mesh.material.opacity = 0.35;
            }
        });
    }

    updateElectronPosition(n) {
        if (!this.electron) return;
        this.isAnimating = false;
        const r = 2.2 * (n || this.physics.initialOrbit || 1);
        const angle = Math.atan2(this.electron.position.z, this.electron.position.x) || 0;
        this.electron.position.set(r * Math.cos(angle), 0, r * Math.sin(angle));
        this.updateOrbitFocus();
    }

    triggerTransition() {
        const fromN = this.physics.initialOrbit;
        const toN = this.physics.finalOrbit;
        if (fromN === toN) return;
        this.transition(fromN, toN);
    }

    transition(fromN, toN) {
        this.isAnimating = true;
        const startR = 2.2 * fromN;
        const endR = 2.2 * toN;

        let progress = 0;
        const duration = 60; // frames (~1s)

        const startAngle = Math.atan2(this.electron.position.z, this.electron.position.x);

        const animateTransition = () => {
            progress++;
            const t = progress / duration;
            const easeT = 0.5 - 0.5 * Math.cos(t * Math.PI);

            const currentR = startR + (endR - startR) * easeT;
            const currentAngle = startAngle + t * Math.PI * 3;

            this.electron.position.x = currentR * Math.cos(currentAngle);
            this.electron.position.z = currentR * Math.sin(currentAngle);

            if (progress < duration) {
                requestAnimationFrame(animateTransition);
            } else {
                this.isAnimating = false;
                this.updateOrbitFocus();
                if (fromN > toN) {
                    this.emitPhoton(this.electron.position);
                }
            }
        };

        animateTransition();
    }

    emitPhoton(startPos) {
        const geometry = new THREE.SphereGeometry(0.3, 16, 16);
        const wavelength = this.physics.getWavelength();
        const color = this.physics.getColorFromWavelength(wavelength);

        const material = new THREE.MeshBasicMaterial({ color: color });
        const photon = new THREE.Mesh(geometry, material);
        photon.position.copy(startPos);
        this.scene.add(photon);

        // Outward radiation trajectory
        const direction = startPos.clone().normalize();
        const speed = 0.25;
        let pLife = 90;

        const animatePhoton = () => {
            if (pLife <= 0) {
                this.scene.remove(photon);
                return;
            }
            photon.position.add(direction.clone().multiplyScalar(speed));
            pLife--;
            requestAnimationFrame(animatePhoton);
        };
        animatePhoton();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();

        // Idle orbital rotation
        if (!this.isAnimating) {
            const time = performance.now() * 0.001;
            const currentR = Math.sqrt(this.electron.position.x ** 2 + this.electron.position.z ** 2) || 2.2;
            const speed = 3.5 / currentR;

            const angle = time * speed;
            this.electron.position.x = currentR * Math.cos(angle);
            this.electron.position.z = currentR * Math.sin(angle);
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
