import bubble from "./bubbleChart.js"
import pie from "./pieChartGen.js"
import tree from "./treeMap.js"

// add other visualization imports

const modules = [ bubble, pie, tree]

export const VIS = Object.fromEntries(modules.map(m =>  [m.id, m]))
export const VIS_IDS = Object.keys(VIS);