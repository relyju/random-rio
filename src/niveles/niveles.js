"use strict";

const levels = [{name:"Los meandros"}, {name:"La naciente"}];
const route = {
  launchZ: -57.6, lipZ: -64.45, checkpointZ: -64.8, finishZ: -122.4,
  rise: 3.45, steps: [-64.45, -81, -95.4, -109.8]
};
// Distance upstream from the start, followed by offset from the river center.
const meanderStones = [
  [0, 0], [4.8, .7], [12.1, .55], [19.4, .2], [26.8, -.3],
  [34.2, .45], [42.1, -.65], [49.8, -.65],
];
// A two-jump route along the bank beside the first long crossing.
const meanderSideStone = [23.1, 3.35];
const stepHeight = 0.88;

function channel(stage, z) {
  if (z >= stage.launchZ) return 5.4 * Math.sin(z * .083);
  const base = 5.4 * Math.sin(stage.launchZ * .083);
  if (z >= stage.checkpointZ) return base;
  return base + 4.7 * Math.sin((z - stage.checkpointZ) * .105);
}
function waterY(stage, z) {
  if (z >= stage.lipZ) return 0;
  return stage.rise + (stage.lipZ-z)*.095 +
    stage.steps.slice(1).filter(lip=>z<lip).length*stepHeight;
}
