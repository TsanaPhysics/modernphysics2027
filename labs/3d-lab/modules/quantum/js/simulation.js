// Access globally loaded Three.js and OrbitControls
const THREE = window.THREE;
const OrbitControls = (window.THREE && window.THREE.OrbitControls) ? window.THREE.OrbitControls : null;

export class QuantumSimulation {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        // Physical parameters
        this.N = 400; // Grid points
        this.dx = 0.5;
        this.dt = 0.08;
        this.psiReal = new Float32Array(this.N);
        this.psiImag = new Float32Array(this.N);
        this.V = new Float32Array(this.N);

        this.energy = 5.0; // eV
        this.barrierHeight = 7.0; // eV
        this.barrierWidth = 20; // grid points (~2 nm)
        this.barrierPos = 200; // centered in grid

        this.initThree();
        this.initWavePacket();

        window.addEventListener('resize', () => this.resize());
    }

    initThree() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x080c16);
        this.scene.fog = new THREE.FogExp2(0x080c16, 0.015);

        this.camera = new THREE.PerspectiveCamera(50, this.width / this.height, 0.1, 1000);
        this.camera.position.set(0, 15, 35);
        this.camera.lookAt(0, 0, 0);

        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        if (OrbitControls) {
            this.controls = new OrbitControls(this.camera, this.canvas);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
        }

        // Lighting
        const ambient = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambient);

        const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
        dirLight.position.set(10, 20, 15);
        this.scene.add(dirLight);

        // Ground reference grid
        const grid = new THREE.GridHelper(50, 25, 0x1e293b, 0x0f172a);
        grid.position.y = -3;
        this.scene.add(grid);

        // Potential Barrier 3D Mesh
        const barGeo = new THREE.BoxGeometry(4.0, 8.0, 4.0);
        this.barMat = new THREE.MeshPhysicalMaterial({
            color: 0xf43f5e,
            transparent: true,
            opacity: 0.45,
            roughness: 0.1,
            metalness: 0.2,
            transmission: 0.8
        });
        this.barrierMesh = new THREE.Mesh(barGeo, this.barMat);
        this.barrierMesh.position.set(0, 1, 0);
        this.scene.add(this.barrierMesh);

        // 3D Complex Wavefunction Helix (Curve / Line)
        const curvePoints = [];
        for (let i = 0; i < this.N; i++) {
            curvePoints.push(new THREE.Vector3((i - this.N/2) * 0.12, 0, 0));
        }
        this.waveGeo = new THREE.BufferGeometry().setFromPoints(curvePoints);
        this.waveMat = new THREE.LineBasicMaterial({
            color: 0x38bdf8,
            linewidth: 2,
            transparent: true,
            opacity: 0.95
        });
        this.waveLine = new THREE.Line(this.waveGeo, this.waveMat);
        this.scene.add(this.waveLine);

        // Probability Density Mesh Ribbon
        const ribbonGeo = new THREE.PlaneGeometry(this.N * 0.12, 1.0, this.N - 1, 1);
        ribbonGeo.rotateX(-Math.PI / 2);
        this.ribbonMat = new THREE.MeshBasicMaterial({
            color: 0xa855f7,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        this.ribbonMesh = new THREE.Mesh(ribbonGeo, this.ribbonMat);
        this.ribbonMesh.position.y = -2.9;
        this.scene.add(this.ribbonMesh);
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.width, this.height);
    }

    initWavePacket() {
        const x0 = 70;
        const sigma = 18;
        const k0 = Math.sqrt(2 * Math.max(0.1, this.energy)) * 0.9;

        for (let i = 0; i < this.N; i++) {
            this.psiReal[i] = 0;
            this.psiImag[i] = 0;
            this.V[i] = 0;
        }

        // Set Potential Barrier in grid
        const halfW = Math.round(this.barrierWidth / 2);
        for (let i = this.barrierPos - halfW; i <= this.barrierPos + halfW; i++) {
            if (i >= 0 && i < this.N) {
                this.V[i] = this.barrierHeight;
            }
        }

        // Gaussian packet
        for (let i = 0; i < this.N; i++) {
            const envelope = Math.exp(-Math.pow(i - x0, 2) / (2 * Math.pow(sigma, 2)));
            this.psiReal[i] = envelope * Math.cos(k0 * (i - x0));
            this.psiImag[i] = envelope * Math.sin(k0 * (i - x0));
        }

        // Update 3D Barrier visual size
        if (this.barrierMesh) {
            const widthWorld = (this.barrierWidth * 0.12) || 2.4;
            const heightWorld = Math.min(12, Math.max(2, this.barrierHeight * 0.8));
            this.barrierMesh.scale.set(widthWorld / 4.0, heightWorld / 8.0, 1.0);
            this.barrierMesh.position.y = heightWorld / 2 - 3;
        }
    }

    updateParams(E, V, L) {
        this.energy = E;
        this.barrierHeight = V;
        this.barrierWidth = Math.round(L * 10);
        this.initWavePacket();
    }

    step() {
        // Crank-Nicolson / Split-step approximation on 1D grid
        // 1. Update real part from imag
        for (let i = 1; i < this.N - 1; i++) {
            const d2Imag = (this.psiImag[i+1] - 2*this.psiImag[i] + this.psiImag[i-1]) / (this.dx * this.dx);
            this.psiReal[i] += (-0.5 * d2Imag + this.V[i] * this.psiImag[i]) * this.dt;
        }

        // 2. Update imag part from real
        for (let i = 1; i < this.N - 1; i++) {
            const d2Real = (this.psiReal[i+1] - 2*this.psiReal[i] + this.psiReal[i-1]) / (this.dx * this.dx);
            this.psiImag[i] -= (-0.5 * d2Real + this.V[i] * this.psiReal[i]) * this.dt;
        }

        // Absorbing boundary conditions
        for (let i = 0; i < 15; i++) {
            this.psiReal[i] *= 0.85;
            this.psiImag[i] *= 0.85;
            this.psiReal[this.N - 1 - i] *= 0.85;
            this.psiImag[this.N - 1 - i] *= 0.85;
        }

        // Calculate integrated probability on transmitted side (i > barrierPos + halfW)
        let transProb = 0;
        const halfW = Math.round(this.barrierWidth / 2);
        for (let i = this.barrierPos + halfW + 10; i < this.N; i++) {
            transProb += (this.psiReal[i]*this.psiReal[i] + this.psiImag[i]*this.psiImag[i]);
        }
        return transProb;
    }

    draw() {
        if (!this.waveGeo || !this.waveLine) return;

        const positions = this.waveGeo.attributes.position.array;
        const scaleAmp = 3.5;

        for (let i = 0; i < this.N; i++) {
            const x = (i - this.N / 2) * 0.12;
            const y = this.psiReal[i] * scaleAmp;
            const z = this.psiImag[i] * scaleAmp;

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;
        }

        this.waveGeo.attributes.position.needsUpdate = true;

        if (this.controls) this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}
