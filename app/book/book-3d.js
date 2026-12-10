// The 3D view: scene, camera and drawing. It draws a frame only when
// something has changed; when the book is still, nothing runs.

import * as THREE from "./three.js";
import { PAGE_W, PAGE_H } from "./sheet.js";
import { createPages } from "./pages.js";
import { createFaceCache } from "./faces.js";
import { createTurner } from "./turn.js";
import { attachInput } from "./input.js";

const FOV = 16; // a narrow lens: little distortion, but a lifted page still looms
const SPREAD_MARGIN = 1.09; // air around the open book

export function createBook3D({ root, state, faceSize, drawFace, onFaceTap, onTurn, onSlide, onDrop }) {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: pixelRatio() < 2 });
  renderer.setClearColor(0x000000, 0);
  root.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 100);
  const faces = createFaceCache({
    size: faceSize,
    drawFace,
    onCreate(entry) {
      entry.texture = new THREE.CanvasTexture(entry.canvas);
      entry.texture.colorSpace = THREE.SRGBColorSpace;
      entry.texture.generateMipmaps = false;
      entry.texture.minFilter = THREE.LinearFilter;
    },
    onDrop: (entry) => entry.texture.dispose(),
  });
  const pages = createPages((face) => (face < 0 ? null : faces.get(face).texture));
  scene.add(pages.group);

  let frame = 0;
  let warmTimer = 0;
  let viewW = 1; // world units visible across the canvas at the page plane
  let viewH = 1;
  let pagePx = 1; // width of one page in CSS pixels
  let sizeKey = "";

  function requestRender() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const turner = createTurner({ state, getPagePx: () => pagePx, requestRender, onSettle, onTurn, onSlide, onDrop });

  function draw(now) {
    frame = 0;
    const more = turner.step(now);
    pages.arrange(state.layout, turner.view);
    renderer.render(scene, camera);
    if (more) requestRender();
  }

  // After the book comes to rest: free far-away faces, then quietly prepare
  // the faces one turn away so the next turn starts without a hitch.
  function onSettle() {
    faces.keepOnly(state.layout.facesNear(state.pos, 2));
    clearTimeout(warmTimer);
    warmTimer = setTimeout(warm, 150);
  }

  function warm() {
    const missing = state.layout.facesNear(state.pos, 1).find((face) => !faces.has(face));
    if (missing === undefined || turner.busy) return;
    renderer.initTexture(faces.get(missing).texture);
    warmTimer = setTimeout(warm, 50);
  }

  function resize() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    const key = `${width}x${height}@${pixelRatio()}`;
    if (!width || !height || key === sizeKey) return;
    sizeKey = key;
    if (state.setShape(width, height)) turner.rest();
    const spread = state.layout.spread;
    const bookW = spread ? 2 * PAGE_W * SPREAD_MARGIN : PAGE_W;
    const bookH = spread ? PAGE_H * SPREAD_MARGIN : PAGE_H;
    viewH = Math.max(bookH, (bookW * height) / width);
    viewW = (viewH * width) / height;
    pagePx = (PAGE_W * height) / viewH;
    const distance = viewH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.aspect = width / height;
    camera.position.set(0, 0, distance);
    camera.near = Math.max(0.5, distance - PAGE_W * 1.6);
    camera.far = distance + 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height, false);
    onSettle();
    requestRender();
  }

  // Screen point -> point on the page plane, measured from the spine.
  function toBook(clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width - 0.5) * viewW - pages.group.position.x,
      y: (0.5 - (clientY - box.top) / box.height) * viewH,
    };
  }

  function faceAt(clientX, clientY) {
    if (turner.busy) return -1;
    const layout = state.layout;
    const point = toBook(clientX, clientY);
    if (Math.abs(point.y) > PAGE_H / 2 || Math.abs(point.x) > PAGE_W) return -1;
    return point.x >= 0 ? layout.frontFace(state.pos) : layout.backFace(state.pos - 1);
  }

  const detachInput = attachInput(root, {
    onTap(x, y) {
      const face = faceAt(x, y);
      if (face >= 0) onFaceTap(face);
    },
    onDragStart(x, y, dx) {
      const point = toBook(x, y);
      return turner.dragStart((point.x * pagePx) / PAGE_W, point.y / PAGE_H, dx);
    },
    onDragMove: (dx) => turner.dragMove(dx),
    onDragEnd: (velocityX) => turner.dragEnd(velocityX),
    onKey: (direction) => turner.nudge(direction),
  });
  canvas.addEventListener("webglcontextrestored", requestRender);

  resize();
  turner.rest();

  return {
    kind: "3d",
    resize,
    turnTo: turner.turnTo,
    nudge: turner.nudge,

    redraw(face) {
      const entry = faces.redraw(face);
      if (!entry) return;
      entry.texture.needsUpdate = true;
      requestRender();
    },

    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(warmTimer);
      detachInput();
      canvas.removeEventListener("webglcontextrestored", requestRender);
      faces.destroy();
      pages.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
