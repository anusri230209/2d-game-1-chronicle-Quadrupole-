(() => {
  'use strict';

  const canvas = document.querySelector('#particle-field');
  const context = canvas?.getContext('2d');

  if (!canvas || !context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const particleColors = ['126, 177, 255', '158, 97, 255', '81, 228, 242'];
  let particles = [];
  let width = 0;
  let height = 0;
  let animationFrame = 0;

  function createParticle() {
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.35 + 0.35,
      opacity: Math.random() * 0.38 + 0.12,
      color: particleColors[Math.floor(Math.random() * particleColors.length)],
      drift: (Math.random() - 0.5) * 0.16,
      rise: Math.random() * 0.16 + 0.025,
      spark: Math.random() < 0.12,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const particleCount = Math.min(90, Math.max(28, Math.floor((width * height) / 18000)));
    particles = Array.from({ length: particleCount }, createParticle);
    drawFrame(false);
  }

  function drawFrame(animate = true) {
    context.clearRect(0, 0, width, height);

    for (const particle of particles) {
      context.beginPath();
      const shimmer = 0.72 + Math.sin(performance.now() * 0.0012 + particle.phase) * 0.28;
      context.fillStyle = `rgba(${particle.color}, ${particle.opacity * shimmer})`;
      context.shadowBlur = 9;
      context.shadowColor = `rgba(${particle.color}, ${particle.opacity * 0.7})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      if (particle.spark) {
        context.beginPath();
        context.strokeStyle = `rgba(${particle.color}, ${particle.opacity * shimmer * 0.8})`;
        context.lineWidth = 0.7;
        context.moveTo(particle.x - particle.radius * 2.5, particle.y + particle.radius * 2.5);
        context.lineTo(particle.x + particle.radius * 2.5, particle.y - particle.radius * 2.5);
        context.stroke();
      }
      context.shadowBlur = 0;

      if (animate && !reducedMotion.matches) {
        particle.x += particle.drift;
        particle.y -= particle.rise;
        if (particle.y < -4) {
          particle.y = height + 4;
          particle.x = Math.random() * width;
        }
        if (particle.x < -4) particle.x = width + 4;
        if (particle.x > width + 4) particle.x = -4;
      }
    }

    if (animate && !reducedMotion.matches && !document.hidden) {
      animationFrame = window.requestAnimationFrame(() => drawFrame(true));
    }
  }

  function handleVisibilityChange() {
    window.cancelAnimationFrame(animationFrame);
    if (!document.hidden) drawFrame(true);
  }

  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  reducedMotion.addEventListener?.('change', () => {
    window.cancelAnimationFrame(animationFrame);
    drawFrame(!reducedMotion.matches);
  });

  resizeCanvas();
  if (!reducedMotion.matches) drawFrame(true);
})();
