import { Particle } from './Particle.js';

export class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.width = canvas.width;
        this.height = canvas.height;
        this.mouse = { x: undefined, y: undefined };
        this.pixelRatio = window.devicePixelRatio || 1;
        this.staticStars = [];
        this.shootingStars = [];
        this.lastShootingSpawn = 0;
        this.isWorldAnimation = false;

        // Offscreen canvas for text scanning
        this.offscreenCanvas = document.createElement('canvas');
        this.offCtx = this.offscreenCanvas.getContext('2d');

        this.init();
        this.setupListeners();
    }

    setupListeners() {
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        // Resize main canvas with DPI scaling
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * this.pixelRatio;
        this.canvas.height = this.height * this.pixelRatio;

        this.canvas.style.width = this.width + 'px';
        this.canvas.style.height = this.height + 'px';

        // Scale context
        this.ctx.scale(this.pixelRatio, this.pixelRatio);

        // Resize offscreen canvas
        this.offscreenCanvas.width = this.width; // No need to supersample scans ideally, optimization
        this.offscreenCanvas.height = this.height;

        this.createStaticStars();

        // Re-create particles if needed, or just let them adjust
    }

    init() {
        this.resize();
        // Use logical width for count calculation to avoid excessive particles on high DPI
        // DRAMATICALLY increased count for denser text
        const particleCount = Math.min(this.width * 2, 6000);
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(this.width, this.height));
        }
    }

    createStaticStars() {
        const count = Math.min(Math.floor(this.width / 8), 180);
        this.staticStars = [];

        for (let i = 0; i < count; i++) {
            this.staticStars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 1.4 + 0.2,
                alpha: Math.random() * 0.5 + 0.35
            });
        }
    }

    spawnShootingStar(now) {
        if (now - this.lastShootingSpawn < 1400 + Math.random() * 2200) {
            return;
        }

        this.lastShootingSpawn = now;
        const startX = Math.random() * this.width * 0.8;
        const startY = Math.random() * this.height * 0.35;
        const angle = (Math.PI / 180) * (20 + Math.random() * 25);
        const speed = 10 + Math.random() * 6;

        this.shootingStars.push({
            x: startX,
            y: startY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 34 + Math.floor(Math.random() * 22),
            length: 45 + Math.random() * 50
        });
    }

    drawStarBackground() {
        this.ctx.save();

        for (const star of this.staticStars) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        }

        const now = performance.now();
        this.spawnShootingStar(now);

        this.shootingStars = this.shootingStars.filter((star) => {
            star.x += star.vx;
            star.y += star.vy;
            star.life += 1;

            const progress = star.life / star.maxLife;
            const alpha = Math.max(0, 1 - progress);

            this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
            this.ctx.lineWidth = 1.5;
            this.ctx.beginPath();
            this.ctx.moveTo(star.x, star.y);
            this.ctx.lineTo(star.x - star.vx * (star.length / 10), star.y - star.vy * (star.length / 10));
            this.ctx.stroke();

            return star.life < star.maxLife && star.x < this.width + 100 && star.y < this.height + 100;
        });

        this.ctx.restore();
    }

    // Scan text and assign targets with Wrapping
    formText(text) {
        // Clear offscreen
        this.offCtx.clearRect(0, 0, this.width, this.height);

        const maxFontSize = Math.min(this.width / 8, 100);
        let fontSize = maxFontSize;
        this.offCtx.font = `900 ${fontSize}px "Playfair Display", serif`;

        // Split text into words
        const words = text.split(' ');
        let lines = [];
        let currentLine = words[0];

        // Measure and wrap
        for (let i = 1; i < words.length; i++) {
            let testLine = currentLine + " " + words[i];
            let metrics = this.offCtx.measureText(testLine);
            let testWidth = metrics.width;

            if (testWidth > this.width * 0.8) { // 80% screen width buffer
                lines.push(currentLine);
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);

        // Render lines centered
        this.offCtx.fillStyle = 'white';
        this.offCtx.textAlign = 'center';
        this.offCtx.textBaseline = 'middle';

        const lineHeight = fontSize * 1.5; // More spacing for cursive font
        const totalHeight = lines.length * lineHeight;
        
        // Position at the top if it's the title for the planet animation
        let startY = this.isWorldAnimation 
            ? Math.max(100, this.height * 0.15) 
            : (this.height - totalHeight) / 2 + lineHeight / 2;

        lines.forEach((line, i) => {
            this.offCtx.fillText(line, this.width / 2, startY + (i * lineHeight));
        });

        this.scanAndAssign();
    }

    // Scan heart and assign targets
    formHeart() {
        this.offCtx.clearRect(0, 0, this.width, this.height);
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const scale = Math.min(this.width, this.height) / 800; // Responsive scale

        this.offCtx.fillStyle = 'white';
        this.offCtx.beginPath();
        // Draw Heart Path
        this.offCtx.moveTo(centerX, centerY + 100 * scale);
        this.offCtx.bezierCurveTo(
            centerX - 100 * scale, centerY - 100 * scale,
            centerX - 200 * scale, centerY + 50 * scale,
            centerX, centerY + 250 * scale
        );
        this.offCtx.bezierCurveTo(
            centerX + 200 * scale, centerY + 50 * scale,
            centerX + 100 * scale, centerY - 100 * scale,
            centerX, centerY + 100 * scale
        );
        this.offCtx.fill();

        // Better heart shape using parametric equation loops for density
        // But scanning the fill is generic specifically for consistency with text
        this.scanAndAssign();
    }

    scanAndAssign() {
        const imageData = this.offCtx.getImageData(0, 0, this.width, this.height);
        const data = imageData.data;

        // Optimize step based on resolution to avoid millions of points on 4k screens
        // but ensure high density on mobile
        const step = (this.width < 800) ? 2 : 4;

        let targetPoints = [];

        for (let y = 0; y < this.height; y += step) {
            for (let x = 0; x < this.width; x += step) {
                const index = (y * this.width + x) * 4;
                const alpha = data[index + 3];

                if (alpha > 128) {
                    targetPoints.push({ x, y });
                }
            }
        }

        // Shuffle targets for organic effect
        targetPoints.sort(() => Math.random() - 0.5);

        // Resize particle pool if we have more points than particles!
        if (targetPoints.length > this.particles.length) {
            const difference = targetPoints.length - this.particles.length;
            for (let i = 0; i < difference; i++) {
                this.particles.push(new Particle(this.width, this.height));
            }
        }

        // Assign targets to particles
        this.particles.forEach((p, i) => {
            if (i < targetPoints.length) {
                p.setTarget(targetPoints[i].x, targetPoints[i].y);
            } else {
                // Extra particles float around freely
                p.clearTarget();
            }
        });
    }

    explode() {
        this.particles.forEach(p => p.clearTarget());
    }

    startWorldAnimation() {
        this.isWorldAnimation = true;
        this.explode();
        setTimeout(() => {
            this.formText("Eres mi mundo 🌍✨");
        }, 1000);
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.isWorldAnimation) {
            this.drawStarBackground();
        }
        
        const center = {x: this.width/2, y: this.height/2};

        this.particles.forEach(p => {
            p.update(this.mouse, this.isWorldAnimation, center);
            p.draw(this.ctx);
        });

        requestAnimationFrame(() => this.render());
    }
}
