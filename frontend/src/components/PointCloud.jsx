import { useEffect, useRef } from 'react';

export const POINT_COUNT = 34 * 34;

const terrain = (x, z) => 0.32 * Math.sin(x * 1.1) * Math.cos(z * 0.9)
  + 0.18 * Math.sin((x + z) * 1.7)
  + 0.55 * Math.exp(-((x + 0.2) ** 2 + (z - 0.1) ** 2) * 2.2);

export default function PointCloud() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(document.documentElement);
    const colour = (name) => css.getPropertyValue(name).trim();

    const points = [];
    const n = 34;
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        const x = (i / (n - 1) - 0.5) * 2;
        const z = (j / (n - 1) - 0.5) * 2;
        points.push({ x, z, y: terrain(x, z), found: Math.random() < 0.03 });
      }
    }

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!w || !h) return;

      const t = reduce ? 0 : now / 1000;
      const spin = t * 0.052;
      const sweep = ((t % 7) / 7) * 2 - 1;
      const scale = Math.min(w, h) * 0.3;

      for (const p of points) {
        const rx = p.x * Math.cos(spin) - p.z * Math.sin(spin);
        const rz = p.x * Math.sin(spin) + p.z * Math.cos(spin);
        const tilt = 0.85;
        const cy = p.y * Math.cos(tilt) - rz * Math.sin(tilt);
        const cz = p.y * Math.sin(tilt) + rz * Math.cos(tilt);

        const depth = 2.6 + cz;
        const sx = w / 2 + (rx * scale) / depth;
        const sy = h * 0.56 - (cy * scale) / depth;
        if (sx < 0 || sx > w || sy < 0 || sy > h) continue;

        const near = Math.abs(p.x - sweep) < 0.05;
        let fill;
        if (p.found && near) {
          fill = colour('--color-accent');
        } else if (near) {
          fill = colour('--point-hi');
        } else {
          fill = p.y > 0.1 ? colour('--point-mid') : colour('--point-lo');
        }
        ctx.fillStyle = fill;
        ctx.globalAlpha = Math.max(0.25, Math.min(1, 2.2 / depth));
        const size = Math.max(1, (2.2 * dpr) / depth);
        ctx.fillRect(sx, sy, size, size);
      }
      ctx.globalAlpha = 1;

      if (!reduce) requestAnimationFrame(draw);
    }

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    observer.observe(canvas);
    requestAnimationFrame(draw);

    return () => {
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="cloud" aria-hidden="true" />;
}
