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
    this.active = false;
    this.density = Math.random() * 30 + 1;
    this.size = Math.random() * 1.2 + 0.5;

    // Pure White Palette
    // Varying opacity for depth, but all white
    this.color = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.5})`;

    this.ease = 0.05 + Math.random() * 0.05;
  }

  setTarget(x, y) {
    this.targetX = x;
    this.targetY = y;
    this.active = true;
  }

  clearTarget() {
    this.targetX = null;
    this.targetY = null;
    this.active = false;
  }

  update(mouse, isWorldAnimation = false, center = null) {
    // If we have a target, move towards it
    if (this.targetX !== null && this.targetY !== null) {
      let dx = this.targetX - this.x;
      let dy = this.targetY - this.y;

      // Simple easing implementation
      this.x += dx * this.ease;
      this.y += dy * this.ease;
    }
  }

  draw(ctx) {
    if (!this.active) return;

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
  }
}
