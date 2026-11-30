import bubble from "./bubbleChart.js"

// add other visualization imports

const modules = [ bubble /*, treemap, pie */]

export const VIS = Object.fromEntries(modules.map(m =>  [m.id, m]))
export const VIS_IDS = Object.keys(VIS);