// Makes a round fit the screen. If the stage has to scroll, it is marked
// "tight-1", then "tight-2", then "tight-3", and each engine's style.css
// says what gets smaller at each step. A round that already fits is left alone.

const STEPS = 3;
const LOOK_AGAIN = [200, 600]; // ms: styles and pictures may arrive a little late

export function shrinkToFit(stage) {
  const round = stage.firstElementChild; // stops the checks once the next round is drawn
  let step = 0;
  const check = () => {
    if (!stage.isConnected || stage.firstElementChild !== round || step >= STEPS) return;
    if (stage.scrollHeight <= stage.clientHeight + 1) return;
    if (step > 0) stage.classList.remove(`tight-${step}`);
    step += 1;
    stage.classList.add(`tight-${step}`);
    requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
  for (const wait of LOOK_AGAIN) setTimeout(check, wait);
}
