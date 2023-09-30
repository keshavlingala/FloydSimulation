import {Component, OnInit} from '@angular/core';
import cytoscape, {Core, NodeCollection, Singular} from 'cytoscape';
import {FormControl, FormGroup} from "@angular/forms";
import {MatSnackBar} from "@angular/material/snack-bar";
import place from '../../assets/place.json'
import FloydWarshallAlgorithm from "../FloydWarshallAlgorithm";


@Component({
  selector: 'app-home', templateUrl: './home.component.html', styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  nodeSize = 80
  elements = [
    ...place
  ]
  styles = [{
    selector: 'node', style: {
      'background-fit': 'cover',
      'background-image': 'data(image)',
      'label': 'data(name)',
      'font-weight': 'bold',
      'text-outline-color': '#ffc107',
      'font-size': '0.9em',
      'width': this.nodeSize,
      'height': this.nodeSize,
      'text-valign': 'top',
      'text-halign': 'center',
    }
  }, {
    selector: 'node:selected', style: {
      'border-width': 5, 'border-color': '#ffc107',
    }
  }, {
    selector: 'edge', style: {
      'line-color': '#ffc107',
      'target-arrow-color': '#ffc107',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      'label': 'data(distance)',
      'width': 8,
      'loop-direction': '90deg',
      'loop-sweep': '-45deg',
    }
  }]
  cy!: Core;
  elementData: any = null
  nodes: NodeCollection | null = null
  edgeCreation = {
    source: '', target: '',
  }

  formGroup: FormGroup = new FormGroup({
    newNodeName: new FormControl(''),
    nodeSize: new FormControl(this.nodeSize),
    start: new FormControl(''),
    end: new FormControl(''),
    param: new FormControl('distance'),
  })
  debugMode: any = true;

  constructor(private snack: MatSnackBar,) {
  }

  get isEdge() {
    return this.elementData !== null && this.elementData.source !== undefined
  }

  ngOnInit() {
    // @ts-ignore
    window.cytoscape = cytoscape({
      container: document.getElementById('cy'),
      boxSelectionEnabled: true,

      elements: this.elements,
      layout: {
        name: 'cose',
        padding: 80,
      },
      // @ts-ignore
      style: this.styles,
      minZoom: 0.2,
      maxZoom: 3,
      panningEnabled: true,
    })
    // @ts-ignore
    this.cy = window.cytoscape
    this.cy.on('tap', 'node', (evt) => {
      evt.preventDefault()
      let ele = evt.target as Singular
      this.elementData = ele.data()
    });
    this.cy.on('boxselect', 'node', (evt) => {
      this.elementData = this.cy.nodes(':selected')
        .map(ele => ele.data())
    })
    this.cy.on('dblclick', 'node', (evt) => {
      evt.preventDefault()
      if (this.edgeCreation.source === '') {
        this.edgeCreation.source = evt.target.id()
        this.snack.open('Double Click on Target Node to Add Edge', 'Cancel')
          .onAction().subscribe(() => {
          this.snack.dismiss()
          this.edgeCreation.source = ''
        })
      } else {
        this.edgeCreation.target = evt.target.id()
        const weightInput = prompt('Enter the Distance for the edge:');
        const timeInput = prompt('Enter the Time for the edge:');
        if(weightInput == "0" || timeInput == "0")
        {
         
          alert('Invalid weight or time. Please enter a valid number.');

        }

        else
        {
          const weight = parseInt(weightInput);
          const timee = parseInt(timeInput);
          if(!isNaN(weight) && !isNaN(timee))
          {
            let data = this.cy.add({
              data: {
                source: this.edgeCreation.source,
                target: this.edgeCreation.target,
                label: this.edgeCreation.source + '-' + this.edgeCreation.target,
                distance: weight,
                time: timee
              }
            })
            this.elementData = data.data()
            this.edgeCreation.source = ''
            this.edgeCreation.target = ''
            this.snack.dismiss()
          }
        }
        
        
      }
    });
    this.cy.on('tap', 'edge', (event) => {
      event.preventDefault()
      let ele = event.target as Singular
      this.elementData = ele.data()
    })

    this.nodes = this.cy.nodes()


    this.cy.edges().forEach((ele) => {

    })
    const floydDist = new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'distance')
    const floydTime = new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'time')

    this.nodes.forEach(source => {
      const resDist = floydDist.computeNodePaths(source.id())
      const resTime = floydTime.computeNodePaths(source.id())
      // console.log(res)

      const distanceData: { [key: string]: any } = {}
      const timeData: { [key: string]: any } = {}
      resDist.forEach((ele, idx) => {
        if (ele == null) return
        distanceData[ele.targetId + ''] = ele
      })
      resTime.forEach((ele, idx) => {
        if (ele == null) return
        timeData[ele.targetId + ''] = ele
      })
      source.data('distance', distanceData)
      source.data('time', timeData)
    })

  }

  add(value: string) {

  }

  addNewNode() {
    if (this.formGroup.get('newNodeName')?.value === '') return
    let newNodeName = this.formGroup.get('newNodeName')?.value
    this.formGroup.get('newNodeName')?.setValue('')
    this.cy.add({
      data: {
        id: newNodeName,
        image: `https://picsum.photos/seed/${newNodeName}/${this.nodeSize}/${this.nodeSize}`
      }
    })
  }

  deleteSelected() {
    if (this.elementData === null) return
    if (this.elementData.length > 0) {
      this.elementData.forEach((ele: any) => {
        this.cy.remove('#' + ele.id)
      })
      this.elementData = null
      return
    }
    this.cy.remove('#' + this.elementData.id)
    this.elementData = null
  }

  resetLayout() {
    this.cy.layout({
      name: 'cose',
      padding: 80,
    }).run()
  }

  runForNode() {
    // Reset Edges

  }

  getShortestPath() {
    let start = this.formGroup.get('start').value as string
    let end = this.formGroup.get('end').value as string
    let param = this.formGroup.get('param').value as string
    console.log({start, end})
    try {
      this.cy.getElementById(start).data()[param][end].pathEdges.forEach((edge: any) => {
        this.cy.getElementById(edge.id).style({
          'line-color': '#ff0000',
          'target-arrow-color': 'blue',
        })
      })
    } catch (e) {
      this.snack.open('Path not Found for selected Places', 'OK',{duration: 3000})
    }
  }

  resetPath() {
    this.cy.edges().forEach((ele) => {
      ele.style({
        'line-color': '#ffc107',
        'target-arrow-color': '#ffc107',
      })
    })
  }
}
