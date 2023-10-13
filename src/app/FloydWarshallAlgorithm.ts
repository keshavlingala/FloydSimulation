import {EdgeCollection, NodeCollection} from "cytoscape";

type Graph = number[][];
const INF = Infinity;

export default class FloydWarshallAlgorithm {
  graph: Graph;
  dist: Graph;
  next: Graph;
  paths: number[][] = []
  nodeIds: string[]

  constructor(private edges: EdgeCollection, private nodes: NodeCollection, param: string) {
    // Get nodes and edges
    this.nodeIds = nodes.map((ele, idx) => ele.id())
    // Graph Creation
    const graph: number[][] = Array.from({length: this.nodeIds.length}, () => Array(this.nodeIds.length).fill(Infinity));
    for (let i = 0; i < this.nodeIds.length; i++) {
      graph[i][i] = 0;
    }
    // Fill the graph with the input edges
    edges.forEach(edge => {
      const sourceIndex = this.nodeIds.indexOf(edge.source().id())
      const targetIndex = this.nodeIds.indexOf(edge.target().id())
      graph[sourceIndex][targetIndex] = edge.data('isBlocked') == true ? INF : +edge.data(param);
    })
    // Initialize the graph
    this.graph = graph
    const n = nodes.length
    this.dist = Array.from({length: n}, () => Array(n).fill(INF));
    this.next = Array.from({length: n}, () => Array(n).fill(null));


    // Initialize distance and next matrices from the input graph
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (this.graph[i][j] !== INF) {
          this.dist[i][j] = this.graph[i][j];
          this.next[i][j] = j;
        }
      }
    }


    // Floyd-Warshall Algorithm
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (this.dist[i][k] + this.dist[k][j] < this.dist[i][j]) {
            this.dist[i][j] = this.dist[i][k] + this.dist[k][j];
            this.next[i][j] = this.next[i][k];
          }
        }
      }
    }

    // Reconstruct paths
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          this.paths[i] = this.reconstructPath(i, j);
        }
      }
    }
    console.table(this.dist)
  }

  reconstructPath = (start: number, end: number): number[] => {
    let path = [];
    try {
      for (let at = start; at !== end; at = this.next[at][end]) {
        if (at === null) return null;
        path.push(at);
      }
      path.push(end);
      return path;
    } catch (e) {
      debugger
      return []
    }

  };

  computeNodePaths(sourceId: string) {
    let floydData;
    let res2 = this.nodeIds.map(target => {
      if (sourceId === target) {
        return null
      }
      return this.getData(sourceId, target, this.nodes, this.edges)
    })
    return res2
  }


  private getData(sourceId: string, targetId: string, nodes: NodeCollection, edges: EdgeCollection) {
    let source = this.nodeIds.indexOf(sourceId)
    let target = this.nodeIds.indexOf(targetId)
    const path = this.reconstructPath(source, target)
    if (path == null) return null
    const shortestPathEdges = []
    for (let i = 0; i < path.length - 1; i++) {
      let source = this.nodeIds[path[i]]
      let target = this.nodeIds[path[i + 1]]
      shortestPathEdges.push(edges.filter(`[source="${source}"][target="${target}"]`).first().data())

    }
    return {
      sourceId,
      targetId,
      pathEdges: shortestPathEdges,
      shortestUnit: this.dist[source][target],
      shortestPath: path.map(i => i + ''),
    } as FloydNodeData
  }
}

export interface FloydNodeData {
  sourceId?: string, // source node id
  targetId?: string, // target node id
  pathEdges?: any[], // shortest path edges
  shortestUnit?: number, //shortest path unit
  shortestPath?: string[], // shortest path node ids
}
