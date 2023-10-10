export const nodeSize = 80
export const styles = [
  {
    selector: 'node', style: {
      'background-fit': 'cover',
      'background-image': 'data(image)',
      'label': 'data(name)',
      'font-weight': 'bold',
      'text-outline-color': '#ffc107',
      'font-size': '0.9em',
      // 'width': nodeSize,
      // 'height': nodeSize,
      'text-valign': 'top',
      'text-halign': 'center',
    }
  }, {
    selector: 'node:selected', style: {
      'border-width': 5,
      'border-color': '#ffc107',
    }
  }, {
    selector: 'edge', style: {
      'line-color': '#ffc107',
      'target-arrow-color': '#ffc107',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      'label': 'data(distance)',
      'width': 2,
      'loop-direction': '90deg',
      'loop-sweep': '-45deg',
    }
  }]

export const layout = {
  name: 'cose',
  idealEdgeLength: 100,
  nodeOverlap: 20,
  refresh: 20,
  fit: true,
  padding: 40,
  randomize: false,
  componentSpacing: 100,
  nodeRepulsion: 400000,
  edgeElasticity: 100,
  nestingFactor: 5,
  gravity: 50,
  numIter: 1000,
  initialTemp: 200,
  // coolingFactor: 0.95,
  minTemp: 0.9,
  animate: true,

}
