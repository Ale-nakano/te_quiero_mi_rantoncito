import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class ThreePlanet {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
        this.camera.position.z = 400; // Step back a bit
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimize performance
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.enablePan = false;
        this.controls.minDistance = 150;
        this.controls.maxDistance = 800;
        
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
        
        context.font = 'bold 38px "Segoe UI", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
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
        const totalSprites = 40;
        
        for(let i=0; i<totalSprites; i++) {
            const text = phrases[Math.floor(Math.random() * phrases.length)];
            const sprite = this.createTextSprite(text);
            
            // Push them a bit further out so planet is clear
            const minRadius = 160;
            const maxRadius = 450;
            const radius = minRadius + Math.random() * (maxRadius - minRadius);
            
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            sprite.position.x = radius * Math.sin(phi) * Math.cos(theta);
            sprite.position.y = radius * Math.sin(phi) * Math.sin(theta);
            sprite.position.z = radius * Math.cos(phi);
            
            // Random sizing for depth variation
            const size = 60 + Math.random() * 60;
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
        // 1. Contrasting Core (Dark Teal/Blue)
        const geometry = new THREE.SphereGeometry(80, 48, 48);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x112233, // Deep blue/teal to contrast warm reds 
            roughness: 0.3,
            metalness: 0.7
        });
        this.planet = new THREE.Mesh(geometry, material);
        this.planetGroup.add(this.planet);
        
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
        this.auraSprite.scale.set(700, 700, 1);
        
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
