"use strict";

const levels = [
  { name: "Los meandros", bend: 5.4, frequency: 0.083, steps: [] },
  {
    name: "Las cascadas",
    bend: 4.7,
    frequency: 0.105,
    steps: [-16.2, -30.6, -45],
  },
];
const stepHeight = 0.88;
function channel(stage, z) {
  return stage.bend * Math.sin(z * stage.frequency);
}
function waterY(stage, z) {
  return stage.steps.filter((lip) => z < lip).length * stepHeight;
}
