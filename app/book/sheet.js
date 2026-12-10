// One sheet of paper: a subdivided plane hinged on the spine (x = 0) that
// bends as it turns. The front shows one face and the back shows another.
//
// turn = 0: lying flat on the right.  turn = 1: lying flat on the left.
// In between, each strip of the page leans at its own angle, so the free edge
// runs ahead of the part near the spine and the page curves like real paper.

import * as THREE from "./three.js";
import { clamp } from "./layout.js";

export const PAGE_W = 3;
export const PAGE_H = 4;

const SEG_X = 18; // strips across the page: these make the curve
const SEG_Y = 6; // strips up the page: these let one corner lead
const COLS = SEG_X + 1;
const ROWS = SEG_Y + 1;
const COUNT = COLS * ROWS; // vertices on one side

const BEND = 1.15; // how far the free edge runs ahead of the spine (radians)
const TWIST = 0.4; // how far the held row runs ahead of the other rows
const AMBIENT = 0.55; // brightness of paper turned away from the light
const LIGHT_X = -0.25; // the light sits a little to the left of the reader
const LIGHT_Z = 0.968;
const GUTTER = 0.22; // darkening where the page dips into the spine
const GUTTER_REACH = 0.2;
const SHADOW_REACH = 0.55;

function buildGeometry() {
  const uv = new Float32Array(COUNT * 2 * 2);
  const index = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const n = j * COLS + i;
      uv.set([i / SEG_X, j / SEG_Y], n * 2); // front: spine on the left
      uv.set([1 - i / SEG_X, j / SEG_Y], (COUNT + n) * 2); // back: spine on the right
    }
  }
  for (let side = 0; side < 2; side++) {
    for (let j = 0; j < SEG_Y; j++) {
      for (let i = 0; i < SEG_X; i++) {
        const a = side * COUNT + j * COLS + i;
        const b = a + 1;
        const c = a + COLS;
        const d = c + 1;
        if (side === 0) index.push(a, b, d, a, d, c);
        else index.push(a, d, b, a, c, d); // wound the other way: seen from behind
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 6), 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(new Float32Array(COUNT * 6), 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const half = SEG_X * SEG_Y * 6;
  geometry.addGroup(0, half, 0);
  geometry.addGroup(half, half, 1);
  return geometry;
}

export function createSheet(blankTexture) {
  const geometry = buildGeometry();
  const materials = [0, 1].map(
    () => new THREE.MeshBasicMaterial({ map: blankTexture, vertexColors: true })
  );
  const mesh = new THREE.Mesh(geometry, materials);
  mesh.frustumCulled = false; // the shape changes every frame
  const position = geometry.attributes.position;
  const color = geometry.attributes.color;

  return {
    mesh,
    edgeX: PAGE_W, // where the free edge is now, for the shadow it casts

    setFaces(frontTexture, backTexture) {
      materials[0].map = frontTexture || blankTexture;
      materials[1].map = backTexture || blankTexture;
    },

    setOpacity(opacity) {
      for (const material of materials) {
        material.opacity = opacity;
        material.transparent = opacity < 1;
      }
    },

    // Bend the sheet for this much turn and shade it.
    //   grabV  - which row the finger holds, -0.5 (bottom) to 0.5 (top)
    //   lift   - height above the pages lying flat
    //   shadow - { x, strength } of a page hovering above this one, or null
    update(turn, grabV = -0.3, lift = 0, shadow = null) {
      const P = position.array;
      const C = color.array;
      const swing = Math.sin(Math.PI * turn);
      const step = PAGE_W / SEG_X;
      for (let j = 0; j < ROWS; j++) {
        const v = j / SEG_Y - 0.5;
        const lead = Math.max(-1, 1 - 2 * Math.abs(v - grabV));
        let x = 0;
        let z = lift;
        let before = 0;
        for (let i = 0; i < COLS; i++) {
          const u = i / SEG_X;
          const ahead = BEND * (u - 0.5) + TWIST * u * lead;
          const angle = clamp(Math.PI * turn + swing * ahead, 0, Math.PI);
          if (i > 0) {
            const mid = (angle + before) / 2;
            x += Math.cos(mid) * step;
            z += Math.sin(mid) * step;
          }
          before = angle;

          // 1 when the front faces the light, -1 when the back does.
          const facing = (Math.cos(angle) * LIGHT_Z - Math.sin(angle) * LIGHT_X) / LIGHT_Z;
          let shade = 1 - GUTTER * Math.exp((-u * PAGE_W) / GUTTER_REACH);
          if (shadow) {
            const gap = Math.max(0, turn < 0.5 ? x - shadow.x : shadow.x - x);
            shade *= 1 - shadow.strength * Math.exp(-gap / SHADOW_REACH);
          }
          const front = shade * (AMBIENT + (1 - AMBIENT) * clamp(facing, 0, 1));
          const back = shade * (AMBIENT + (1 - AMBIENT) * clamp(-facing, 0, 1));

          const f = (j * COLS + i) * 3;
          const b = f + COUNT * 3;
          P[f] = P[b] = x;
          P[f + 1] = P[b + 1] = v * PAGE_H;
          P[f + 2] = P[b + 2] = z;
          C[f] = C[f + 1] = C[f + 2] = front;
          C[b] = C[b + 1] = C[b + 2] = back;
          if (i === SEG_X && j === SEG_Y / 2) this.edgeX = x;
        }
      }
      position.needsUpdate = true;
      color.needsUpdate = true;
    },

    dispose() {
      geometry.dispose();
      for (const material of materials) material.dispose();
    },
  };
}
