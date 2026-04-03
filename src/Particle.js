export class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.x = Math.random() * canvasWidth;
    this.y = Math.random() * canvasHeight;
    this.originX = this.x;
    this.originY = this.y;
    this.targetX = null;
    this.targetY = null;
    this.density = Math.random() * 30 + 1;
    this.size = Math.random() * 1.5 + 0.5; // Back to slightly larger for visibility

    // Pure White Palette
    // Varying opacity for depth, but all white
    this.color = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.5})`;

    // Physics
    this.vx = 0;
    this.vy = 0;
    this.friction = 0.95; // Damping
    this.ease = 0.05 + Math.random() * 0.05; // Varied easing for organic movement
  }

  setTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
  }

  clearTarget() {
    this.targetX = null;
    this.targetY = null;
    // Optional: Drift aimlessly
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
  }

  update(mouse, isWorldAnimation = false, center = {x: 0, y: 0}) {
    // If we have a target, move towards it
    if (this.targetX !== null && this.targetY !== null) {
      let dx = this.targetX - this.x;
      let dy = this.targetY - this.y;

      // Simple easing implementation
      this.x += dx * this.ease;
      this.y += dy * this.ease;
    } else {
      // Idle float state
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off walls (optional, or wrap around)
      if (this.x < 0 || this.x > this.canvasWidth) this.vx *= -1;
      if (this.y < 0 || this.y > this.canvasHeight) this.vy *= -1;

      // Mouse interaction (repulse)
      if (mouse.x != undefined && mouse.y != undefined) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 100) {
          const forceDirectionX = dx / distance;
          const forceDirectionY = dy / distance;
          const force = (100 - distance) / 100;
          const directionX = forceDirectionX * force * this.density;
          const directionY = forceDirectionY * force * this.density;
          this.x -= directionX;
          this.y -= directionY;
        }
      }
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
}
