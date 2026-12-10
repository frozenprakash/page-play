// What lies under the open book: a soft shadow on the "table", and the edges
// of the pages stacked below each side peeking out. Used by the spread only.

import * as THREE from "./three.js";
import { PAGE_W, PAGE_H } from "./sheet.js";

const RIM_STEP = 0.013; // how much each stacked sheet adds to the rim
const RIM_MAX = 6; // sheets after which the rim stops growing
const SHADOW_INNER = 0.75; // part of the shadow picture that is the dark middle

// A dark rectangle with blurred edges on a clear background.
function shadowPicture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const inset = (64 * (1 - SHADOW_INNER)) / 2;
  ctx.shadowColor = "rgba(40, 30, 10, 0.35)";
  ctx.shadowBlur = 7;
  ctx.fillStyle = "rgba(40, 30, 10, 0.2)";
  ctx.fillRect(inset, inset, 64 - 2 * inset, 64 - 2 * inset);
  return canvas;
}

export function createBackdrop() {
  const group = new THREE.Group();
  const unit = new THREE.PlaneGeometry(1, 1);
  const rimMaterial = new THREE.MeshBasicMaterial({ color: 0xd8d0be });
  const shadowTexture = new THREE.CanvasTexture(shadowPicture());
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
  });

  const shadow = new THREE.Mesh(unit, shadowMaterial);
  shadow.position.z = -0.08;
  shadow.renderOrder = -1;
  const rims = [-1, 1].map((side) => {
    const rim = new THREE.Mesh(unit, rimMaterial);
    rim.position.z = -0.03;
    rim.userData.side = side;
    return rim;
  });
  group.add(shadow, ...rims);

  // Stretch a unit plane over the box from (x0, y0) to (x1, y1).
  function cover(mesh, x0, x1, y0, y1) {
    mesh.scale.set(x1 - x0, y1 - y0, 1);
    mesh.position.x = (x0 + x1) / 2;
    mesh.position.y = (y0 + y1) / 2;
  }

  return {
    group,

    // leftBelow / rightBelow: sheets lying under the top page of each side.
    // xMin / xMax: how far the paper reaches to the left and right just now.
    update(leftBelow, rightBelow, xMin, xMax) {
      const counts = [leftBelow, rightBelow];
      rims.forEach((rim, n) => {
        const size = RIM_STEP * Math.min(counts[n], RIM_MAX);
        rim.visible = size > 0;
        if (!rim.visible) return;
        const outer = rim.userData.side * (PAGE_W + size);
        cover(rim, Math.min(0, outer), Math.max(0, outer), -PAGE_H / 2 - size, PAGE_H / 2);
      });
      const padX = ((xMax - xMin) * (1 / SHADOW_INNER - 1)) / 2;
      const padY = (PAGE_H * (1 / SHADOW_INNER - 1)) / 2;
      const drop = 0.07;
      cover(shadow, xMin - padX, xMax + padX, -PAGE_H / 2 - padY - drop, PAGE_H / 2 + padY - drop);
      shadow.visible = xMax - xMin > 0.01;
    },

    dispose() {
      unit.dispose();
      rimMaterial.dispose();
      shadowMaterial.dispose();
      shadowTexture.dispose();
    },
  };
}
