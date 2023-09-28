import {Component, OnInit} from '@angular/core';
import cytoscape, {Core, Singular} from 'cytoscape';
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
      'label': 'data(id)',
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

  edgeCreation = {
    source: '', target: '',
  }

  formGroup: FormGroup = new FormGroup({
    newNodeName: new FormControl(''),
    nodeSize: new FormControl(this.nodeSize),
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
        let data = this.cy.add({
          data: {
            source: this.edgeCreation.source,
            target: this.edgeCreation.target,
            label: this.edgeCreation.source + '-' + this.edgeCreation.target
          }
        })
        this.elementData = data.data()
        this.edgeCreation.source = ''
        this.edgeCreation.target = ''
        this.snack.dismiss()
      }
    });
    this.cy.on('tap', 'edge', (event) => {
      event.preventDefault()
      let ele = event.target as Singular
      this.elementData = ele.data()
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
    this.cy.edges().forEach((ele) => {

    })
    const floyd = new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes())
    console.log(this.elementData)
    console.log(floyd.computeNodePaths(this.elementData.id))
    floyd.computeNodePaths(this.elementData.id)
  }
}
