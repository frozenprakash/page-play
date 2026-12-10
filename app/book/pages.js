// The paper in the 3D scene. Only three sheets are ever drawn, however long
// the book is: the top one lying on the left, the one that is moving, and
// the top one lying on the right. This file puts them where the turn says.

import * as THREE from "./three.js";
import { createSheet, PAGE_W } from "./sheet.js";
import { createBackdrop } from "./backdrop.js";
import { SINGLE_END } from "./turn.js";
import { clamp } from "./layout.js";

const LIFT = 0.012; // the moving sheet floats this far above the others
const FADE_FROM = 0.4; // single layout: the sheet fades out from this much turn
const SHADOW = 0.5; // darkest shadow a lifted sheet throws on its neighbours
const smooth = (k) => k * k * (3 - 2 * k);

// textureOf(face) gives the texture for a face, or null for blank paper.
export function createPages(textureOf) {
  const group = new THREE.Group();
  const blank = new THREE.DataTexture(new Uint8Array([255, 253, 247, 255]), 1, 1);
  blank.colorSpace = THREE.SRGBColorSpace;
  blank.needsUpdate = true;
  const left = createSheet(blank);
  const mover = createSheet(blank);
  const right = createSheet(blank);
  const backdrop = createBackdrop();
  group.add(backdrop.group, left.mesh, right.mesh, mover.mesh);

  // Sideways shift that centres a closed book (front or back cover alone).
  function shiftAt(layout, pos) {
    if (pos <= 0) return -PAGE_W / 2;
    return pos >= layout.maxPos && layout.visibleAt(layout.maxPos).length === 1 ? PAGE_W / 2 : 0;
  }

  return {
    group,

    // view = { a, b, t, grabV }, as described in turn.js.
    arrange(layout, { a, b, t, grabV }) {
      let shadow = null;

      mover.mesh.visible = a < layout.sheetCount;
      if (mover.mesh.visible) {
        const fade = clamp((t - FADE_FROM) / (SINGLE_END - FADE_FROM), 0, 1);
        mover.setFaces(textureOf(layout.frontFace(a)), textureOf(layout.backFace(b - 1)));
        mover.update(t, grabV, LIFT);
        mover.setOpacity(layout.spread ? 1 : 1 - smooth(fade));
        if (t > 0 && t < 1) shadow = { x: mover.edgeX, strength: SHADOW * Math.sin(Math.PI * t) };
      }
      left.mesh.visible = layout.spread && a > 0;
      if (left.mesh.visible) {
        left.setFaces(null, textureOf(layout.backFace(a - 1)));
        left.update(1, 0, 0, shadow);
      }
      right.mesh.visible = t > 0 && b < layout.sheetCount;
      if (right.mesh.visible) {
        right.setFaces(textureOf(layout.frontFace(b)), null);
        right.update(0, 0, 0, shadow);
      }

      backdrop.group.visible = layout.spread;
      if (!layout.spread) {
        group.position.x = -PAGE_W / 2; // the one page sits in the middle
        return;
      }
      const from = shiftAt(layout, a);
      group.position.x = from + (shiftAt(layout, b) - from) * smooth(t);
      const edge = mover.mesh.visible ? mover.edgeX : 0;
      const xMin = Math.min(a > 0 ? -PAGE_W : 0, edge);
      const xMax = Math.max(b < layout.sheetCount ? PAGE_W : 0, edge);
      const turned = a + (b - a) * t; // sheets on the left, counting the part-turned one
      backdrop.update(turned - 1, layout.sheetCount - 1 - turned, xMin, xMax);
    },

    dispose() {
      for (const sheet of [left, mover, right]) sheet.dispose();
      backdrop.dispose();
      blank.dispose();
    },
  };
}
