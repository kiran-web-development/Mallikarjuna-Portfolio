import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

let server;
let buildGaugeTicks;
let computeScrambleFrame;
let clampMap;
let PORTRAIT_CROP;
let getScrambleTextFill;
let App;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
  });
  ({ buildGaugeTicks } = await server.ssrLoadModule("/src/app/components/Gauge.tsx"));
  ({ computeScrambleFrame } = await server.ssrLoadModule("/src/app/hooks/useTextScramble.ts"));
  ({ clampMap } = await server.ssrLoadModule("/src/app/components/ParticleFluidCanvas.tsx"));
  ({ PORTRAIT_CROP } = await server.ssrLoadModule("/src/app/components/HeroPortrait.tsx"));
  ({ getScrambleTextFill } = await server.ssrLoadModule("/src/app/components/ScrambleGridCanvas.tsx"));
  ({ default: App } = await server.ssrLoadModule("/src/app/App.tsx"));
});

after(async () => {
  await server?.close();
});

describe("Gauge tick geometry", () => {
  it("generates 40 ticks spanning pi to 2pi around (100, 100)", () => {
    const ticks = buildGaugeTicks(50);
    assert.equal(ticks.length, 40);
    assert.deepEqual(
      { x1: ticks[0].x1, y1: ticks[0].y1, x2: ticks[0].x2, y2: ticks[0].y2 },
      { x1: 30, y1: 100, x2: 20, y2: 100 }
    );
    assert.deepEqual(
      { x1: ticks[39].x1, y1: ticks[39].y1, x2: ticks[39].x2, y2: ticks[39].y2 },
      { x1: 170, y1: 100, x2: 180, y2: 100 }
    );
  });

  it("computes rounded active count and clamps out-of-range values", () => {
    assert.equal(buildGaugeTicks(85.4).filter((t) => t.active).length, 34);
    assert.equal(buildGaugeTicks(98.7).filter((t) => t.active).length, 39);
    assert.equal(buildGaugeTicks(-10).filter((t) => t.active).length, 0);
    assert.equal(buildGaugeTicks(150).filter((t) => t.active).length, 40);
  });
});

describe("Letter scramble and fluid helpers", () => {
  it("preserves spaces, reveals prefix progressively, and finishes at clean text", () => {
    const mid = computeScrambleFrame("Golla Mallikarjuna", 0.5, 160);
    assert.equal(mid.length, "Golla Mallikarjuna".length);
    assert.equal(mid[5], " ");
    assert.equal(mid.slice(0, 9), "Golla Mal");
    assert.notEqual(mid, "Golla Mallikarjuna");
    assert.equal(computeScrambleFrame("Golla Mallikarjuna", 1, 500), "Golla Mallikarjuna");
  });

  it("clamps and maps fluid splat ranges accurately", () => {
    assert.equal(clampMap(0, 0, 5, 0, 60), 0);
    assert.equal(clampMap(2.5, 0, 5, 0, 60), 30);
    assert.equal(clampMap(10, 0, 5, 0, 60), 60);
    assert.equal(clampMap(-3, 0, 15, 0, 10), 0);
  });

  it("aligns portrait crop bounds with scale(1.38) transformOrigin 43% 28%", () => {
    assert.ok(Math.abs(PORTRAIT_CROP.left - 0.1184) < 0.001);
    assert.ok(Math.abs(PORTRAIT_CROP.top - 0.0771) < 0.001);
    assert.ok(Math.abs(PORTRAIT_CROP.width - 0.7246) < 0.001);
    assert.ok(Math.abs(PORTRAIT_CROP.height - 0.7246) < 0.001);
  });

  it("renders black text scrambler glyphs regardless of intensity", () => {
    assert.equal(getScrambleTextFill(0), "rgba(0, 0, 0, 0.120)");
    assert.equal(getScrambleTextFill(1), "rgba(0, 0, 0, 0.860)");
  });
});

describe("menni.in iOS Glassy portfolio with particle fluid & circle animations", () => {
  it("renders light theme with GPU particle canvas, animated background circles, scramble grid, and resume content", () => {
    const html = renderToStaticMarkup(createElement(App, { initialTheme: "light" }));

    for (const token of [
      'data-theme="light"',
      'id="app-shell"',
      'id="bg"',
      "<canvas",
      "bg-gradient-layer",
      "bg-orb bg-orb-1",
      "bg-orb bg-orb-2",
      "bg-orb bg-orb-3",
      "Portrait of Golla Mallikarjuna",
      "Hover to break pixels &amp; tilt · Click to ripple",
      "transform-origin:43% 28%",
      "hero-heading",
      "ios-glass-card",
      "ios-glass-pill",
      "ios-cta",
      "ios-input",
      "Pause motion",
      'data-no-scramble="true"',
      'role="switch"',
      "Golla",
      "Mallikarjuna",
      "IT Customer Service New Associate",
      "8.54",
      "98.7%",
      "75%",
      "Siddharth Institute of Engineering and Technology",
      "The Adoni Arts and Science College",
      "Sri Vidya E.M &amp; T.M High School",
      "Service Desk Operations",
      "Technical &amp; Office Tools",
      "Professional Attributes",
      "mallikarjunayadavyadav8@gmail.com",
      "9347878327",
      "Kurnool, Andhra Pradesh",
      "linkedin.com/in/golla-mallikarjuna-6a3a40321",
      "I hereby declare that the information furnished above is true and correct",
    ]) {
      assert.ok(html.includes(token), `Expected light markup to include: ${token}`);
    }
  });

  it("switches root data-theme, blend mode, and toggle state in dark mode", () => {
    const darkHtml = renderToStaticMarkup(createElement(App, { initialTheme: "dark" }));
    assert.ok(darkHtml.includes('data-theme="dark"'));
    assert.ok(darkHtml.includes('aria-checked="true"'));
    assert.ok(darkHtml.includes("currently Dark mode"));
    assert.ok(darkHtml.includes("mix-blend-mode:screen"));
  });

  it("includes GM SVG favicon linked from index.html", () => {
    const html = readFileSync("index.html", "utf8");
    const svg = readFileSync("public/favicon.svg", "utf8");
    assert.ok(html.includes('href="/favicon.svg"'));
    assert.ok(svg.includes(">GM</text>"));
  });
});
