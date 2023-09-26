import {Component, OnInit} from '@angular/core';
import cytoscape, {Core} from 'cytoscape';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  elements = {
    nodes: [
      {
        data: {
          id: "n0"
        }
      },
      {
        data: {
          id: "n1"
        }
      },
      {
        data: {
          id: "n2"
        }
      },
      {
        data: {
          id: "n3"
        }
      },
      {
        data: {
          id: "n4"
        }
      },
      {
        data: {
          id: "n5"
        }
      },
      {
        data: {
          id: "n6"
        }
      },
      {
        data: {
          id: "n7"
        }
      },
      {
        data: {
          id: "n8"
        }
      },
      {
        data: {
          id: "n9"
        }
      },
      {
        data: {
          id: "n10"
        }
      },
      {
        data: {
          id: "n11"
        }
      },
      {
        data: {
          id: "n12"
        }
      },
      {
        data: {
          id: "n13"
        }
      },
      {
        data: {
          id: "n14"
        }
      },
      {
        data: {
          id: "n15"
        }
      },
      {
        data: {
          id: "n16"
        }
      }
    ].map(d => {
      return {data: {id: d.data.id, duck: 'duck'}}
    }),
    edges: [
      {
        data: {
          source: "n0",
          target: "n1"
        }
      },
      {
        data: {
          source: "n1",
          target: "n2"
        }
      },
      {
        data: {
          source: "n1",
          target: "n3"
        }
      },
      {
        data: {
          source: "n2",
          target: "n7"
        }
      },
      //{ data: { source: "n2", target: "n11" } },
      {
        data: {
          source: "n2",
          target: "n16"
        }
      },
      //{ data: { source: "n3", target: "n4" } },
      {
        data: {
          source: "n3",
          target: "n16"
        }
      },
      {
        data: {
          source: "n4",
          target: "n5"
        }
      },
      {
        data: {
          source: "n4",
          target: "n6"
        }
      },
      {
        data: {
          source: "n6",
          target: "n8"
        }
      },
      {
        data: {
          source: "n8",
          target: "n9"
        }
      },
      {
        data: {
          source: "n8",
          target: "n10"
        }
      },
      {
        data: {
          source: "n11",
          target: "n12"
        }
      },
      {
        data: {
          source: "n12",
          target: "n13"
        }
      },
      {
        data: {
          source: "n13",
          target: "n14"
        }
      },
      {
        data: {
          source: "n13",
          target: "n15"
        }
      }
    ].map(d => {
      return {
        data: {
          source: d.data.source,
          target: d.data.target,
          label: d.data.source + '-' + d.data.target
        }
      }
    })
  }
  styles = [
    {
      selector: 'node',
      style: {
        'background-color': 'red',
        'label': 'data(duck)'
      }
    },
    {
      selector: 'edge',
      style: {
        'line-color': '#1b1b1b',
        'target-arrow-color': '#ccc',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier',
        'label': 'data(label)'
      }
    }
  ]
  cy!: Core;


  ngOnInit() {
    // @ts-ignore
    window.cytoscape = cytoscape({
      container: document.getElementById('cy'),
      elements: this.elements,
      layout: {
        name: 'breadthfirst',
      },
      style: this.styles,
      minZoom: 0.5,
      maxZoom: 2,
      panningEnabled: true,
    })
    // @ts-ignore
    this.cy = window.cytoscape
    this.cy.on('tap', (evt) => {
      console.log('tapped ', evt);
      evt.target.addClass('red');
    });
  }

  add(value: string) {
    this.cy.add({
      group: 'nodes',
      data: {weight: 75, dp: [1, 2, 3, 4]},
      position: {x: 200, y: 200},
      style: {'background-color': 'blue', label: 'something'}
    })
  }

}
