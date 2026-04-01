import { useEffect, useRef, useState, useCallback } from "react";
import p5 from "p5";
import Matter from "matter-js";

interface BubbleData {
  body: Matter.Body;
  radius: number;
  targetRadius: number;
  popped: boolean;
  popFrame: number;
  popOrder: number;
  hue: number;
  humanOffset: { x: number; y: number; phase: number };
  shrinkRate: number;
  popX: number;
  popY: number;
  label: string;
}

const PALETTE = {
  teal: [42, 157, 143],
  terracotta: [196, 90, 60],
  navy: [38, 70, 83],
  rose: [199, 107, 138],
  green: [74, 158, 111],
  gold: [197, 163, 81],
};
const PALETTE_KEYS = Object.keys(PALETTE) as (keyof typeof PALETTE)[];

// Shared mutable state accessible to both p5 sketch and event handlers
interface GameState {
  engine: Matter.Engine | null;
  bubbles: BubbleData[];
  walls: Matter.Body[];
  frameCount: number;
  globalShrinkFactor: number;
  popped: number;
  total: number;
  canvasW: number;
  canvasH: number;
  scrollY: number;
  heroH: number;
  ready: boolean;
}

export default function BubbleGame() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sketchRef = useRef<p5 | null>(null);
  const gameRef = useRef<GameState>({
    engine: null, bubbles: [], walls: [], frameCount: 0,
    globalShrinkFactor: 1, popped: 0, total: 0,
    canvasW: 0, canvasH: 0, scrollY: 0, heroH: 0, ready: false,
  });
  const [poppedCount, setPoppedCount] = useState(0);
  const [totalBubbles, setTotalBubbles] = useState(0);

  const lastPopTime = useRef(0);

  const tryPop = useCallback((clientX: number, clientY: number) => {
    const g = gameRef.current;
    if (!g.ready || !g.engine) return false;

    // Debounce: ignore duplicate pops within 100ms (prevents double-fire from click+touch)
    const now = Date.now();
    if (now - lastPopTime.current < 100) return false;

    const mx = clientX;
    const my = clientY + g.scrollY;

    for (const b of g.bubbles) {
      if (b.popped) continue;
      const pos = b.body.position;
      const dx = mx - pos.x;
      const dy = my - pos.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < b.radius + 5) {
        b.popped = true;
        b.popFrame = g.frameCount;
        b.popOrder = g.popped;
        b.popX = pos.x;
        b.popY = pos.y;
        g.popped++;
        lastPopTime.current = now;
        setPoppedCount(Math.min(g.popped, g.total));

        Matter.Composite.remove(g.engine!.world, b.body);

        for (const other of g.bubbles) {
          if (other.popped || other === b) continue;
          const ox = other.body.position.x - pos.x;
          const oy = other.body.position.y - pos.y;
          const dist = Math.sqrt(ox * ox + oy * oy);
          if (dist < 300 && dist > 0) {
            const force = -0.002 * (1 - dist / 300);
            Matter.Body.applyForce(other.body, other.body.position, {
              x: (ox / dist) * force,
              y: (oy / dist) * force,
            });
            other.targetRadius = Math.max(18, other.targetRadius - 3);
          }
        }
        return true;
      }
    }
    return false;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const g = gameRef.current;

    // Global event handlers
    const handleClick = (e: MouseEvent) => { tryPop(e.clientX, e.clientY); };
    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        if (tryPop(t.clientX, t.clientY)) {
          e.preventDefault();
        }
      }
    };
    const handleScroll = () => { g.scrollY = window.scrollY; };

    document.addEventListener("click", handleClick, true);
    document.addEventListener("touchstart", handleTouch, { passive: false, capture: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    g.scrollY = window.scrollY;

    const BUBBLE_COUNT = (() => {
      const w = window.innerWidth;
      if (w < 640) return 8;
      if (w < 1024) return 12;
      return 16;
    })();
    const MIN_RADIUS = 30;
    const POP_DURATION = 30;

    const BUBBLE_LABELS = [
      "Self-Doubt", "Fear", "Resentment", "Jealousy",
      "Past Conflicts", "Hard Feelings", "Status Anxiety", "Misunderstandings",
      "Financial Stress", "Distrust", "Loneliness", "Ego",
      "Comparison", "Guilt", "Grudges", "Insecurity",
    ];

    function getDocHeight() {
      return Math.max(document.body.scrollHeight, document.documentElement.scrollHeight, 3000);
    }

    function createWalls(engine: Matter.Engine, w: number, h: number) {
      g.walls.forEach((wall) => Matter.Composite.remove(engine.world, wall));
      g.walls = [];
      const thickness = 80;
      const opts = { isStatic: true, restitution: 0.4, friction: 0 };
      g.walls = [
        Matter.Bodies.rectangle(w / 2, -thickness / 2, w + 200, thickness, opts),
        Matter.Bodies.rectangle(w / 2, h + thickness / 2, w + 200, thickness, opts),
        Matter.Bodies.rectangle(-thickness / 2, h / 2, thickness, h + 200, opts),
        Matter.Bodies.rectangle(w + thickness / 2, h / 2, thickness, h + 200, opts),
      ];
      Matter.Composite.add(engine.world, g.walls);
    }

    function getSpiralPosition(index: number, totalPopped: number, cx: number, cy: number) {
      const goldenAngle = 2.39996;
      const spread = Math.min(22, 14 + totalPopped * 0.3);
      const angle = index * goldenAngle + g.frameCount * 0.003;
      const r = spread * Math.sqrt(index + 1);
      return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
    }

    const sketch = (p: p5) => {

      p.setup = () => {
        g.canvasW = window.innerWidth;
        g.canvasH = getDocHeight();
        const canvas = p.createCanvas(g.canvasW, g.canvasH);
        canvas.style("display", "block");

        g.engine = Matter.Engine.create({ gravity: { x: 0, y: 0.12, scale: 0.001 } });
        g.heroH = Math.min(window.innerHeight, 900);
        createWalls(g.engine, g.canvasW, g.heroH);

        for (let i = 0; i < BUBBLE_COUNT; i++) {
          const baseMin = Math.min(g.canvasW, g.heroH) * 0.09;
          const baseMax = Math.min(g.canvasW, g.heroH) * 0.18;
          const radius = p.random(baseMin, baseMax);
          const x = p.random(radius + 30, g.canvasW - radius - 30);
          const y = p.random(radius + 30, g.heroH - radius - 30);
          const body = Matter.Bodies.circle(x, y, radius, {
            restitution: 0.5, friction: 0.01, frictionAir: 0.012, density: 0.0008,
          });
          Matter.Body.setVelocity(body, { x: p.random(-0.8, 0.8), y: p.random(-0.8, 0.8) });
          Matter.Composite.add(g.engine.world, body);
          g.bubbles.push({
            body, radius, targetRadius: radius,
            popped: false, popFrame: -1, popOrder: -1,
            hue: p.floor(p.random(PALETTE_KEYS.length)),
            humanOffset: { x: p.random(-3, 3), y: p.random(-3, 3), phase: p.random(0, p.TWO_PI) },
            shrinkRate: p.random(0.002, 0.006),
            popX: 0, popY: 0,
            label: BUBBLE_LABELS[i % BUBBLE_LABELS.length],
          });
        }
        g.total = g.bubbles.length;
        setTotalBubbles(g.total);
        g.ready = true;
      };

      p.windowResized = () => {
        g.canvasW = window.innerWidth;
        g.canvasH = getDocHeight();
        p.resizeCanvas(g.canvasW, g.canvasH);
        g.heroH = Math.min(window.innerHeight, 900);
        if (g.engine) createWalls(g.engine, g.canvasW, g.heroH);
      };

      function drawHuman(x: number, y: number, scale: number, color: number[], freed = false) {
        const s = scale;
        p.push();
        p.translate(x, y);

        p.fill(255, 220, 185);
        p.noStroke();
        p.ellipse(0, -s * 6, s * 5, s * 5.5);

        p.stroke(color[0], color[1], color[2]);
        p.strokeWeight(Math.max(1.5, s * 0.6));
        p.noFill();
        p.line(0, -s * 3.5, 0, s * 4);

        if (freed) {
          const wave = p.sin(g.frameCount * 0.1 + x * 0.02) * 0.3;
          p.line(0, -s * 1, -s * 3.5, -s * 5 + wave * s);
          p.line(0, -s * 1, s * 3.5, -s * 5 - wave * s);
        } else {
          p.line(0, -s * 1, -s * 4, -s * 3 + p.sin(g.frameCount * 0.08 + y) * s * 1.5);
          p.line(0, -s * 1, s * 4, -s * 3 + p.cos(g.frameCount * 0.08 + x) * s * 1.5);
        }

        p.line(0, s * 4, -s * 3, s * 8);
        p.line(0, s * 4, s * 3, s * 8);

        p.noStroke();
        p.fill(60);
        p.ellipse(-s * 0.9, -s * 6.5, s * 1, s * 1);
        p.ellipse(s * 0.9, -s * 6.5, s * 1, s * 1);

        p.noFill();
        p.stroke(60);
        p.strokeWeight(Math.max(1, s * 0.4));
        if (freed) {
          p.arc(0, -s * 5.5, s * 2.5, s * 1.5, 0, p.PI);
        } else if (scale > 1.5) {
          p.arc(0, -s * 5, s * 2.5, s * 1.2, p.PI, p.TWO_PI);
        } else {
          p.arc(0, -s * 5.5, s * 2.5, s * 1.5, 0, p.PI);
        }
        p.pop();
      }

      function drawBubble(b: BubbleData) {
        if (b.popped) return;
        const pos = b.body.position;
        const col = PALETTE[PALETTE_KEYS[b.hue]];

        b.radius = p.lerp(b.radius, b.targetRadius, 0.05);

        const currentR = (b.body as any).circleRadius || b.targetRadius;
        if (g.engine && Math.abs(currentR - b.targetRadius) > 2) {
          const newBody = Matter.Bodies.circle(pos.x, pos.y, b.targetRadius, {
            restitution: 0.5, friction: 0.01, frictionAir: 0.012, density: 0.0008,
          });
          Matter.Body.setVelocity(newBody, b.body.velocity);
          Matter.Composite.remove(g.engine.world, b.body);
          Matter.Composite.add(g.engine.world, newBody);
          b.body = newBody;
        }

        // Outer glow
        p.noStroke();
        p.fill(col[0], col[1], col[2], 10);
        p.ellipse(pos.x, pos.y, b.radius * 2.6);

        // Bubble body
        p.fill(col[0], col[1], col[2], 22);
        p.stroke(col[0], col[1], col[2], 70);
        p.strokeWeight(1.5);
        p.ellipse(pos.x, pos.y, b.radius * 2);

        // Shimmer
        p.noFill();
        p.stroke(255, 255, 255, 45);
        p.strokeWeight(1);
        const shimmer = g.frameCount * 0.02 + b.hue;
        p.arc(pos.x - b.radius * 0.15, pos.y - b.radius * 0.15, b.radius * 1.3, b.radius * 1.3, shimmer - 0.6, shimmer + 0.6);

        // Highlight
        p.noStroke();
        p.fill(255, 255, 255, 55);
        p.ellipse(pos.x - b.radius * 0.3, pos.y - b.radius * 0.3, b.radius * 0.5, b.radius * 0.35);

        // Label text inside bubble
        if (b.radius > 35) {
          const fontSize = p.constrain(b.radius * 0.22, 9, 18);
          p.textAlign(p.CENTER, p.CENTER);
          p.textSize(fontSize);
          p.noStroke();
          p.fill(col[0], col[1], col[2], 130);
          p.textFont("Inter");
          p.textStyle(p.BOLD);
          p.text(b.label, pos.x, pos.y - b.radius * 0.55);
          p.textStyle(p.NORMAL);
        }

        // Human inside
        const humanScale = p.map(b.radius, MIN_RADIUS, 68, 0.8, 2);
        const bobX = p.sin(g.frameCount * 0.04 + b.humanOffset.phase) * 2;
        const bobY = p.cos(g.frameCount * 0.05 + b.humanOffset.phase) * 1.5;
        drawHuman(pos.x + bobX, pos.y + bobY + b.radius * 0.05, humanScale, col);

        // Hands pressing on bubble walls
        if (b.radius > 38) {
          const pressR = b.radius * 0.85;
          for (let a = 0; a < 2; a++) {
            const handAngle = (a === 0 ? -0.4 : 0.4) + p.sin(g.frameCount * 0.03 + b.hue) * 0.15;
            const hx = pos.x + p.cos(handAngle - p.HALF_PI) * pressR;
            const hy = pos.y + p.sin(handAngle - p.HALF_PI) * pressR;
            p.fill(255, 220, 185, 70);
            p.noStroke();
            p.ellipse(hx, hy, humanScale * 3, humanScale * 3);
          }
        }
      }

      function drawPopEffect(b: BubbleData) {
        const elapsed = g.frameCount - b.popFrame;
        if (elapsed >= POP_DURATION) return;
        const progress = elapsed / POP_DURATION;
        const alpha = 1 - progress;
        const col = PALETTE[PALETTE_KEYS[b.hue]];

        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * p.TWO_PI + progress * 2;
          const dist = b.radius * (0.5 + progress * 2);
          const px = b.popX + p.cos(angle) * dist;
          const py = b.popY + p.sin(angle) * dist;
          const size = (1 - progress) * 6;
          p.noStroke();
          p.fill(col[0], col[1], col[2], alpha * 200);
          p.ellipse(px, py, size, size);
        }
        p.noFill();
        p.stroke(col[0], col[1], col[2], alpha * 150);
        p.strokeWeight(2 * (1 - progress));
        p.ellipse(b.popX, b.popY, b.radius * 2 * (1 + progress * 1.5));
      }

      p.draw = () => {
        if (!g.ready || !g.engine) return;
        g.frameCount++;
        p.clear();

        // Periodic canvas resize
        if (g.frameCount % 60 === 0) {
          const newH = getDocHeight();
          if (Math.abs(newH - g.canvasH) > 50) {
            g.canvasH = newH;
            p.resizeCanvas(g.canvasW, g.canvasH);
          }
        }

        Matter.Engine.update(g.engine, 1000 / 60);
        g.globalShrinkFactor = Math.max(0.3, g.globalShrinkFactor - 0.00003);

        for (const b of g.bubbles) {
          if (b.popped) continue;
          b.targetRadius = Math.max(MIN_RADIUS, b.targetRadius - b.shrinkRate * g.globalShrinkFactor);
          Matter.Body.applyForce(b.body, b.body.position, {
            x: (p.noise(g.frameCount * 0.008 + b.hue * 100) - 0.5) * 0.00003,
            y: (p.noise(g.frameCount * 0.008 + b.hue * 200) - 0.5) * 0.00003,
          });
        }

        // Draw alive bubbles (larger first)
        const alive = g.bubbles.filter((b) => !b.popped).sort((a, b) => b.radius - a.radius);
        for (const b of alive) drawBubble(b);

        // Draw pop animations
        for (const b of g.bubbles) {
          if (b.popped) drawPopEffect(b);
        }

        // ─── Spiral formation for liberated humans ───
        const freed = g.bubbles.filter((b) => b.popped).sort((a, b) => a.popOrder - b.popOrder);

        if (freed.length > 0) {
          const cx = g.canvasW / 2;
          const cy = Math.min(window.innerHeight * 0.5, 450);

          // Faint spiral path drawn as line segments
          if (freed.length >= 3) {
            p.noFill();
            p.strokeWeight(1);
            for (let i = 0; i < freed.length - 1; i++) {
              const sp1 = getSpiralPosition(i, freed.length, cx, cy);
              const sp2 = getSpiralPosition(i + 1, freed.length, cx, cy);
              const alpha = p.map(i, 0, freed.length - 1, 45, 20);
              p.stroke(42, 157, 143, alpha);
              p.line(sp1.x, sp1.y, sp2.x, sp2.y);
            }
          }

          for (let i = 0; i < freed.length; i++) {
            const b = freed[i];
            const elapsed = g.frameCount - b.popFrame;
            const t = Math.min(1, elapsed / 120);
            const eased = 1 - Math.pow(1 - t, 3);

            const sp = getSpiralPosition(i, freed.length, cx, cy);
            const hx = p.lerp(b.popX, sp.x, eased);
            const hy = p.lerp(b.popY, sp.y, eased);
            const col = PALETTE[PALETTE_KEYS[b.hue]];

            // Glow
            p.noStroke();
            p.fill(col[0], col[1], col[2], 12 * eased);
            p.ellipse(hx, hy + 14, 28, 8);

            drawHuman(hx, hy, 1.3, col, true);

            // Line to next
            if (i < freed.length - 1) {
              const nb = freed[i + 1];
              const nt = Math.min(1, (g.frameCount - nb.popFrame) / 120);
              const ne = 1 - Math.pow(1 - nt, 3);
              const nsp = getSpiralPosition(i + 1, freed.length, cx, cy);
              const nx = p.lerp(nb.popX, nsp.x, ne);
              const ny = p.lerp(nb.popY, nsp.y, ne);
              p.stroke(42, 157, 143, Math.min(eased, ne) * 40);
              p.strokeWeight(1.2);
              p.line(hx, hy, nx, ny);
            }

            // Close loop
            if (i === freed.length - 1 && freed.length >= 4) {
              const fb = freed[0];
              const ft = Math.min(1, (g.frameCount - fb.popFrame) / 120);
              const fe = 1 - Math.pow(1 - ft, 3);
              const fsp = getSpiralPosition(0, freed.length, cx, cy);
              const fx = p.lerp(fb.popX, fsp.x, fe);
              const fy = p.lerp(fb.popY, fsp.y, fe);
              p.stroke(42, 157, 143, Math.min(eased, fe) * 25);
              p.strokeWeight(1);
              p.line(hx, hy, fx, fy);
            }
          }

          // Center glow
          if (freed.length >= 3) {
            const intensity = p.map(freed.length, 3, g.total, 10, 40);
            p.noStroke();
            p.fill(42, 157, 143, intensity);
            p.ellipse(cx, cy, 60 + freed.length * 3 + p.sin(g.frameCount * 0.03) * 5);
          }

          // Victory
          if (g.popped === g.total && g.total > 0) {
            const fadeIn = Math.min(1, (g.frameCount - freed[freed.length - 1].popFrame) / 60);
            p.textAlign(p.CENTER, p.CENTER);
            p.noStroke();
            p.fill(42, 157, 143, fadeIn * 160);
            p.textSize(22);
            p.textStyle(p.BOLD);
            p.text("Humanity United", cx, cy);
            p.textSize(12);
            p.textStyle(p.NORMAL);
            p.fill(90, 120, 120, fadeIn * 100);
            p.text("This is what unbbl.me does for your mind.", cx, cy + 28);
          }
        }

        // Hover hint
        let hovering = false;
        const mx = p.mouseX;
        const my = p.mouseY + g.scrollY;
        for (const b of g.bubbles) {
          if (b.popped) continue;
          const d = p.dist(mx, my, b.body.position.x, b.body.position.y);
          if (d < b.radius) {
            const col = PALETTE[PALETTE_KEYS[b.hue]];
            p.noStroke();
            p.fill(col[0], col[1], col[2], 180);
            p.textAlign(p.CENTER, p.CENTER);
            p.textSize(Math.max(10, b.radius * 0.3));
            p.textStyle(p.BOLD);
            p.text("POP!", b.body.position.x, b.body.position.y - b.radius - 12);
            hovering = true;
            break;
          }
        }
        document.body.style.cursor = hovering ? "pointer" : "";
      };
    };

    sketchRef.current = new p5(sketch, containerRef.current!);

    return () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("scroll", handleScroll);
      if (sketchRef.current) {
        sketchRef.current.remove();
        sketchRef.current = null;
      }
      document.body.style.cursor = "";
      g.ready = false;
      g.bubbles = [];
      g.walls = [];
      g.engine = null;
    };
  }, [tryPop]);

  return (
    <div
      ref={containerRef}
      className="absolute top-0 left-0 w-full z-[1]"
      style={{ pointerEvents: "none" }}
    >
      {totalBubbles > 0 && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] pointer-events-none">
          <div
            className="glass px-5 py-2.5 rounded-full flex items-center gap-3 shadow-lg"
            style={{ backgroundColor: "rgba(255, 248, 240, 0.75)", border: "1px solid rgba(42, 157, 143, 0.2)" }}
          >
            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: "#2A9D8F" }}>
              Bubbles
            </span>
            <span className="text-sm font-bold" style={{ color: "#264653" }}>
              {Math.min(poppedCount, totalBubbles)}<span className="text-text-muted font-normal">/{totalBubbles}</span>
            </span>
            {poppedCount > 0 && poppedCount < totalBubbles && (
              <span className="text-[10px] font-medium" style={{ color: "#C45A3C" }}>
                Pop them all!
              </span>
            )}
            {poppedCount === totalBubbles && (
              <span className="text-[10px] font-bold" style={{ color: "#4A9E6F" }}>
                United!
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
