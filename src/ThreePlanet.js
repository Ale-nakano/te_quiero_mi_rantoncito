import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class ThreePlanet {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
        this.camera.position.z = 560;
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimize performance
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enablePan = false;
        this.controls.zoomSpeed = 0.5;
        this.controls.minDistance = 300;
        this.controls.maxDistance = 1000;
        
        this.phrasesGroup = new THREE.Group();
        this.planetGroup = new THREE.Group();
        this.scene.add(this.planetGroup);
        this.scene.add(this.phrasesGroup);
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        const mainLight = new THREE.DirectionalLight(0xffddaa, 2);
        mainLight.position.set(-200, 100, 300);
        this.scene.add(mainLight);

        const fillLight = new THREE.DirectionalLight(0x4466ff, 1.5);
        fillLight.position.set(200, -100, -300);
        this.scene.add(fillLight);
        
        this.createPlanet();
        
        window.addEventListener('resize', this.onWindowResize.bind(this), false);
        
        this.animate = this.animate.bind(this);
        this.animate();
        
        this.renderer.domElement.style.opacity = '0'; // Hidden initially
        this.renderer.domElement.style.transition = 'opacity 2s ease';
    }
    
    createTextSprite(text) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 512;
        canvas.height = 128;
        
        context.font = 'bold 30px "Segoe UI", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
        context.fillStyle = '#FFEAA7'; // Bright gold/peach for the text
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Rich deep black shadow to create massive contrast against the bright aura
        context.shadowColor = 'rgba(0, 0, 0, 1)';
        context.shadowOffsetX = 3;
        context.shadowOffsetY = 3;
        context.shadowBlur = 8;
        
        // Stroke for extra unbeatability
        context.lineWidth = 1;
        context.strokeStyle = 'rgba(0, 0, 0, 0.4)';
        
        context.fillText(text, 256, 64);
        context.strokeText(text, 256, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture, depthWrite: false, transparent: true });
        const sprite = new THREE.Sprite(spriteMaterial);
        
        return sprite;
    }
    
    setPhrases(phrases) {
        while(this.phrasesGroup.children.length > 0){ 
            this.phrasesGroup.remove(this.phrasesGroup.children[0]); 
        }
        
        // Create a cleaner, less cluttered cloud of text
        const totalSprites = 34;
        
        for(let i=0; i<totalSprites; i++) {
            const text = phrases[Math.floor(Math.random() * phrases.length)];
            const sprite = this.createTextSprite(text);
            
            // Keep text orbit closer to the planet
            const minRadius = 130;
            const maxRadius = 260;
            const radius = minRadius + Math.random() * (maxRadius - minRadius);
            
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            sprite.position.x = radius * Math.sin(phi) * Math.cos(theta);
            sprite.position.y = radius * Math.sin(phi) * Math.sin(theta);
            sprite.position.z = radius * Math.cos(phi);
            
            // Random sizing for depth variation
            const size = 45 + Math.random() * 45;
            // Native canvas is 512x128 (4:1)
            sprite.scale.set(size * 4, size, 1);
            
            // Add slight opacity variance mimicking depth of field
            sprite.material.opacity = 0.4 + Math.random() * 0.6;
            
            this.phrasesGroup.add(sprite);
        }
        
        // Remove static tilt so it orbits freely
        this.phrasesGroup.rotation.x = 0;
    }
    
    createPlanet() {
        const surfaceCanvas = document.createElement('canvas');
        surfaceCanvas.width = 1024;
        surfaceCanvas.height = 512;
        const surfaceCtx = surfaceCanvas.getContext('2d');

        const baseGrad = surfaceCtx.createLinearGradient(0, 0, surfaceCanvas.width, surfaceCanvas.height);
        baseGrad.addColorStop(0, '#1e5a89');
        baseGrad.addColorStop(0.55, '#2d8ec0');
        baseGrad.addColorStop(1, '#0f3f66');
        surfaceCtx.fillStyle = baseGrad;
        surfaceCtx.fillRect(0, 0, surfaceCanvas.width, surfaceCanvas.height);

        for (let i = 0; i < 80; i++) {
            const x = Math.random() * surfaceCanvas.width;
            const y = Math.random() * surfaceCanvas.height;
            const r = 20 + Math.random() * 90;
            const land = surfaceCtx.createRadialGradient(x, y, r * 0.2, x, y, r);
            land.addColorStop(0, 'rgba(76, 204, 154, 0.65)');
            land.addColorStop(1, 'rgba(40, 130, 102, 0)');
            surfaceCtx.fillStyle = land;
            surfaceCtx.beginPath();
            surfaceCtx.arc(x, y, r, 0, Math.PI * 2);
            surfaceCtx.fill();
        }

        for (let i = 0; i < 120; i++) {
            surfaceCtx.fillStyle = `rgba(255, 255, 255, ${0.03 + Math.random() * 0.04})`;
            surfaceCtx.fillRect(Math.random() * surfaceCanvas.width, Math.random() * surfaceCanvas.height, 3 + Math.random() * 9, 2 + Math.random() * 3);
        }

        const surfaceTexture = new THREE.CanvasTexture(surfaceCanvas);
        surfaceTexture.wrapS = THREE.RepeatWrapping;
        surfaceTexture.wrapT = THREE.ClampToEdgeWrapping;
        surfaceTexture.needsUpdate = true;

        // 1. Semi translucent shell with textured surface.
        const geometry = new THREE.SphereGeometry(80, 48, 48);
        const material = new THREE.MeshPhysicalMaterial({
            map: surfaceTexture,
            color: 0x8fd8ff,
            roughness: 0.72,
            metalness: 0.15,
            transmission: 0.12,
            transparent: true,
            opacity: 0.88,
            clearcoat: 0.2,
            emissive: 0x0b2f55,
            emissiveIntensity: 0.18
        });
        this.planet = new THREE.Mesh(geometry, material);
        this.planetGroup.add(this.planet);

        const heartShape = new THREE.Shape();
        heartShape.moveTo(0, 14);
        heartShape.bezierCurveTo(0, 26, -20, 26, -20, 10);
        heartShape.bezierCurveTo(-20, -4, -6, -14, 0, -22);
        heartShape.bezierCurveTo(6, -14, 20, -4, 20, 10);
        heartShape.bezierCurveTo(20, 26, 0, 26, 0, 14);

        const heartGeometry = new THREE.ExtrudeGeometry(heartShape, {
            depth: 18,
            bevelEnabled: true,
            bevelSegments: 3,
            steps: 1,
            bevelSize: 1.8,
            bevelThickness: 2
        });
        heartGeometry.center();

        const heartMaterial = new THREE.MeshStandardMaterial({
            color: 0xff2f6d,
            emissive: 0xff003c,
            emissiveIntensity: 0.95,
            roughness: 0.35,
            metalness: 0.2
        });

        this.heart = new THREE.Mesh(heartGeometry, heartMaterial);
        this.heart.scale.set(1.45, 1.45, 1.45);
        this.heart.position.set(0, 0, 38);
        this.heart.rotation.y = Math.PI;
        this.planet.add(this.heart);
        
        // 2. Intense Flame Aura 
        const auraCanvas = document.createElement('canvas');
        auraCanvas.width = 1024;
        auraCanvas.height = 1024;
        const ctx = auraCanvas.getContext('2d');
        
        // Radial blazing aura
        const grad = ctx.createRadialGradient(512, 512, 50, 512, 512, 512);
        grad.addColorStop(0, 'rgba(255, 230, 180, 1)'); // Blazing white/yellow
        grad.addColorStop(0.15, 'rgba(255, 50, 0, 1)'); // Intense solid flame red
        grad.addColorStop(0.35, 'rgba(200, 20, 0, 0.9)'); // Deep red
        grad.addColorStop(0.65, 'rgba(80, 0, 50, 0.4)'); // Purple fringe
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 1024);
        
        const auraTexture = new THREE.CanvasTexture(auraCanvas);
        const auraMaterial = new THREE.SpriteMaterial({ 
            map: auraTexture, 
            transparent: true,
            blending: THREE.AdditiveBlending, // makes it glow aggressively
            depthWrite: false 
        });
        
        this.auraSprite = new THREE.Sprite(auraMaterial);
        this.auraSprite.scale.set(560, 560, 1);
        
        // Place it just barely behind the geometric center so it orbits with it but stays behind the black shell
        this.auraSprite.position.z = 0; 
        this.planetGroup.add(this.auraSprite);
    }
    
    show() {
        this.renderer.domElement.style.opacity = '1';
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(this.animate);
        
        // Slow continuous rotation
        if (this.planet) {
            this.planet.rotation.y += 0.001; 
        }
        if (this.phrasesGroup) {
            this.phrasesGroup.rotation.y += 0.001;
        }
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
}
