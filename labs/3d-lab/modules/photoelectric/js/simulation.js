// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class Simulation {
    constructor(containerId, physicsEngine) {
        this.container = document.getElementById(containerId);
        this.physics = physicsEngine;
        this.particles = [];
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.initScene();
        this.createApparatus();
        this.animate();

        window.addEventListener('resize', () => this.onWindowResize(), false);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0e1a);
        this.scene.fog = new THREE.FogExp2(0x0a0e1a, 0.015);

        this.camera = new THREE.PerspectiveCamera(55, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 10, 22);
        this.camera.lookAt(0, 2, 0);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.target.set(0, 2, 0);
        }

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(10, 20, 15);
        this.scene.add(dirLight);

        this.lampLight = new THREE.PointLight(0x38bdf8, 2, 30);
        this.lampLight.position.set(-8, 8, 4);
        this.scene.add(this.lampLight);
    }

    createApparatus() {
        // Heavy Lab Bench Platform
        const geometry = new THREE.BoxGeometry(32, 1.2, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.25,
            metalness: 0.85
        });
        const platform = new THREE.Mesh(geometry, material);
        platform.position.y = -1;
        this.scene.add(platform);

        // Optical Bench Rails
        const railGeo = new THREE.BoxGeometry(26, 0.4, 2.5);
        const railMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.15 });
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(0, -0.2, 0);
        this.scene.add(rail);

        // Evacuated Quartz Tube Bulb (Millikan Phototube)
        const bulbGeo = new THREE.CylinderGeometry(3.5, 3.5, 14, 32);
        bulbGeo.rotateZ(Math.PI / 2);
        const bulbMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3,
            roughness: 0.05,
            metalness: 0.1,
            transmission: 0.92,
            ior: 1.54
        });
        this.bulb = new THREE.Mesh(bulbGeo, bulbMat);
        this.bulb.position.set(0, 2, 0);
        this.scene.add(this.bulb);

        // Metal Plate (Emitter Cathode)
        this.emitterGeo = new THREE.CylinderGeometry(2, 2, 0.35, 32);
        this.emitterGeo.rotateZ(Math.PI / 2);
        this.emitterMat = new THREE.MeshStandardMaterial({
            color: this.physics.currentMetal.color,
            metalness: 0.9,
            roughness: 0.15
        });
        this.emitter = new THREE.Mesh(this.emitterGeo, this.emitterMat);
        this.emitter.position.set(-5, 2, 0);
        this.scene.add(this.emitter);

        // Collector Plate (Anode)
        const collectorGeo = new THREE.CylinderGeometry(1.8, 1.8, 0.3, 32);
        collectorGeo.rotateZ(Math.PI / 2);
        const collectorMat = new THREE.MeshStandardMaterial({
            color: 0xd97706, // Brass electrode
            metalness: 0.85,
            roughness: 0.2
        });
        this.collector = new THREE.Mesh(collectorGeo, collectorMat);
        this.collector.position.set(5, 2, 0);
        this.scene.add(this.collector);

        // Monochromator Arc Lamp Source
        const lampGroup = new THREE.Group();
        const lampBodyGeo = new THREE.CylinderGeometry(1.4, 1.4, 4.0, 24);
        const lampBodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.2 });
        const lampBody = new THREE.Mesh(lampBodyGeo, lampBodyMat);
        lampGroup.add(lampBody);

        const snoutGeo = new THREE.CylinderGeometry(0.5, 0.8, 2.0, 24);
        snoutGeo.rotateZ(-Math.PI / 2);
        const snoutMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.2 });
        const snout = new THREE.Mesh(snoutGeo, snoutMat);
        snout.position.x = 1.5;
        lampGroup.add(snout);

        lampGroup.position.set(-10, 6, 2);
        lampGroup.lookAt(-5, 2, 0);
        this.scene.add(lampGroup);
        this.lampGroup = lampGroup;

        // Volumetric Incident Light Beam
        const beamGeo = new THREE.CylinderGeometry(0.3, 1.5, 9, 32, 1, true);
        this.beamMat = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.beam = new THREE.Mesh(beamGeo, this.beamMat);
        this.beam.position.copy(this.lampGroup.position);
        this.beam.lookAt(-5, 2, 0);
        this.beam.translateZ(4.5);
        this.beam.rotateX(Math.PI / 2);
        this.scene.add(this.beam);
    }

    updateMaterial() {
        if (this.emitterMat && this.physics.currentMetal) {
            this.emitterMat.color.setHex(this.physics.currentMetal.color);
        }
    }

    updateLight() {
        const freq = this.physics.lightFrequency;
        const minF = 3.0e14;
        const maxF = 8.5e14;
        const norm = Math.max(0, Math.min(1, (freq - minF) / (maxF - minF)));

        const hue = (1.0 - norm) * 0.75; // Red (0) to Violet (0.75)
        const color = new THREE.Color().setHSL(hue, 1.0, 0.55);

        this.beamMat.color = color;
        this.lampLight.color = color;
        this.beamMat.opacity = Math.min(0.6, 0.15 + (this.physics.lightIntensity / 100) * 0.4);
    }

    spawnParticles() {
        if (Math.random() < (this.physics.lightIntensity / 100) * 0.6) {
            this.spawnPhoton();
        }

        const ke = this.physics.getKineticEnergy();
        if (ke > 0) {
            const emissionChance = (this.physics.lightIntensity / 100) * 0.5;
            if (Math.random() < emissionChance) {
                this.spawnElectron(ke);
            }
        }
    }

    spawnPhoton() {
        const geo = new THREE.SphereGeometry(0.12, 8, 8);
        const mat = new THREE.MeshBasicMaterial({ color: this.beamMat.color });
        const photon = new THREE.Mesh(geo, mat);

        photon.position.copy(this.lampGroup.position);
        const target = new THREE.Vector3(-5 + (Math.random()-0.5)*1.2, 2 + (Math.random()-0.5)*1.2, (Math.random()-0.5)*1.2);
        const dir = new THREE.Vector3().subVectors(target, photon.position).normalize();

        this.particles.push({ mesh: photon, vel: dir.multiplyScalar(0.4), type: 'photon', life: 120 });
        this.scene.add(photon);
    }

    spawnElectron(ke) {
        const velMag = Math.min(0.35, 0.08 + Math.sqrt(ke) * 0.09);
        const geo = new THREE.SphereGeometry(0.14, 8, 8);
        const mat = new THREE.MeshBasicMaterial({ color: 0x34d399 }); // Emerald electron
        const electron = new THREE.Mesh(geo, mat);

        electron.position.set(-5 + 0.2, 2 + (Math.random()-0.5)*1.5, (Math.random()-0.5)*1.5);
        const target = new THREE.Vector3(5, 2 + (Math.random()-0.5)*1.5, (Math.random()-0.5)*1.5);
        const dir = new THREE.Vector3().subVectors(target, electron.position).normalize();

        this.particles.push({ mesh: electron, vel: dir.multiplyScalar(velMag), type: 'electron', life: 180 });
        this.scene.add(electron);
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.add(p.vel);
            p.life--;

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
                continue;
            }

            if (p.type === 'electron' && p.mesh.position.x > 4.8) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
            if (p.type === 'photon' && p.mesh.position.x > -5.2) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
            }
        }
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (this.controls) this.controls.update();

        this.updateLight();
        this.spawnParticles();
        this.updateParticles();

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
