// Pure layout for TreeView: x from the in-order position, y from the depth.

const X_GAP = 46;
const Y_GAP = 66;

/**
 * Lay out a binary tree: x from the in-order position, y from the depth. Pure, so tests and
 * step generators can use it too.
 * @param nodes  { [id]: { value, left: id|null, right: id|null } }
 * @returns { positions: { [id]: { x, y } }, width, height }
 */
export function layoutTree(nodes, rootId) {
  const positions = {};
  let order = 0;
  let depthMax = 0;
  const walk = (id, depth) => {
    if (id === null || id === undefined) return;
    walk(nodes[id].left, depth + 1);
    positions[id] = { x: 30 + order * X_GAP, y: 30 + depth * Y_GAP };
    order += 1;
    depthMax = Math.max(depthMax, depth);
    walk(nodes[id].right, depth + 1);
  };
  walk(rootId, 0);
  return { positions, width: Math.max(60, 60 + (order - 1) * X_GAP), height: 60 + depthMax * Y_GAP };
}
