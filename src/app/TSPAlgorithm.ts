import {Business} from "./types";

export default class TSPAlgorithm {
  constructor(private nodes: Business[]) {
  }

  getDistance(node1: Business, node2: Business): number {
    let x1 = node1.coordinates.latitude
    let y1 = node1.coordinates.longitude
    let x2 = node2.coordinates.latitude
    let y2 = node2.coordinates.longitude
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2))
  }

  solve() {
    let points = this.nodes.map(node => {
      return {
        id: node.id,
        latitude: node.coordinates.latitude,
        longitude: node.coordinates.longitude
      }
    })
    let tspSolver = new TSPSolver(points)
    return tspSolver.solve()
  }
}

type Point = {
  id: string;
  latitude: number;
  longitude: number;
};

class TSPSolver {
  private points: Point[];
  private distanceMatrix: number[][];

  constructor(points: Point[]) {
    this.points = points;
    this.distanceMatrix = this.createDistanceMatrix(points);
  }

  public solve(): Point[] {
    let visited: boolean[] = new Array(this.points.length).fill(false);
    let path: Point[] = [];
    let current = 0;
    visited[current] = true;
    path.push(this.points[current]);

    for (let i = 1; i < this.points.length; i++) {
      let next = -1;
      let nextDistance = Number.MAX_VALUE;

      for (let j = 0; j < this.points.length; j++) {
        if (!visited[j] && this.distanceMatrix[current][j] < nextDistance) {
          next = j;
          nextDistance = this.distanceMatrix[current][j];
        }
      }

      current = next;
      visited[current] = true;
      path.push(this.points[current]);
    }

    return path;
  }

  private createDistanceMatrix(points: Point[]): number[][] {
    let matrix = [];
    for (let i = 0; i < points.length; i++) {
      matrix[i] = [];
      for (let j = 0; j < points.length; j++) {
        if (i === j) {
          matrix[i][j] = 0;
        } else {
          matrix[i][j] = this.calculateDistance(points[i], points[j]);
        }
      }
    }
    return matrix;
  }

  private calculateDistance(point1: Point, point2: Point): number {
    // Haversine formula to calculate distance between two latitude-longitude points
    const rad = (x: number): number => (x * Math.PI) / 180;
    const R = 6371; // Earth’s mean radius in km
    const dLat = rad(point2.latitude - point1.latitude);
    const dLong = rad(point2.longitude - point1.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(point1.latitude)) *
      Math.cos(rad(point2.latitude)) *
      Math.sin(dLong / 2) *
      Math.sin(dLong / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  }
}
