import {Component, OnInit} from '@angular/core';
import cytoscape, {Core, NodeCollection, Singular} from 'cytoscape';
import {FormControl, FormGroup} from "@angular/forms";
import {MatSnackBar} from "@angular/material/snack-bar";
import place from '../../assets/places/generic.json'
import FloydWarshallAlgorithm from "../FloydWarshallAlgorithm";
import {MatDialog} from "@angular/material/dialog";
import {EdgeDialogComponent} from "../edge-dialog.component";
import {nodeSize, styles} from "../constants";


@Component({
  selector: 'app-home', templateUrl: './home.component.html', styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  elements = [
    ...place
  ]
  styles = styles
  cy!: Core;
  elementData: any = null
  nodes: NodeCollection | null = null
  edgeCreation = {
    source: '', target: '',
  }
  layout = {
    name: 'cose',
    idealEdgeLength: 100,
    nodeOverlap: 20,
    refresh: 20,
    fit: true,
    padding: 40,
    randomize: true,
    componentSpacing: 100,
    nodeRepulsion: 400000,
    edgeElasticity: 100,
    nestingFactor: 5,
    // gravity: 50,
    // numIter: 1000,
    initialTemp: 200,
    // coolingFactor: 0.95,
    minTemp: 0.9,
    animate: true,
  }
  formGroup: FormGroup = new FormGroup({
    newNodeName: new FormControl(''),
    start: new FormControl(''),
    end: new FormControl(''),
    param: new FormControl('distance'),
    debugMode: new FormControl(true),
    zipcode: new FormControl(''),
    map: new FormControl('generic.json'),
  })
  maps = [
    {
      name: 'Generic',
      id: 'generic.json',
    },
    {
      name: 'CSUF',
      id: 'csuf.json',
    }
  ]

  constructor(private snack: MatSnackBar,
              private dialog: MatDialog) {
  }

  get isEdge() {
    return this.elementData !== null && this.elementData.source !== undefined
  }

  get isBlocked() {
    return this.elementData !== null && this.elementData.isBlocked
  }

  get getShortestUnit() {
    let startId = this.formGroup.get('start').value as string
    let endId = this.formGroup.get('end').value as string
    let param = this.formGroup.get('param').value as string
    if (startId === '' || endId === '') return false
    if (startId == endId) return '0'
    if (this.cy.getElementById(startId).data()[param][endId] === undefined) return 'INF'
    return this.cy.getElementById(startId).data()[param][endId].shortestUnit
  }

  ngOnInit() {
    // @ts-ignore
    window.cytoscape = cytoscape({
      container: document.getElementById('cy'),
      boxSelectionEnabled: true,

      elements: this.elements,
      // @ts-ignore
      layout: this.layout,
      // @ts-ignore
      style: this.styles,
      minZoom: 0.5,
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
    this.cy.on('dblclick cxttapstart', 'node', (evt) => {
      evt.preventDefault()
      if (this.edgeCreation.source === '') {
        this.edgeCreation.source = evt.target.id()
        this.snack.open('Double Click on Target Node to Add Edge', 'Cancel')
          .onAction().subscribe(() => {
          this.snack.dismiss()
          this.edgeCreation.source = ''
        })
      } else {
        if(this.edgeCreation.source === evt.target.id()) {
          this.snack.open('Cannot Add Edge to Same Node', 'OK', {duration: 3000})
          this.edgeCreation.source = ''
          return
        }
        this.edgeCreation.target = evt.target.id()
        this.dialog.open(EdgeDialogComponent, {
          width: '250px',
        }).afterClosed().subscribe((result) => {
          let data = this.cy.add({
            data: {
              source: this.edgeCreation.source,
              target: this.edgeCreation.target,
              distance: result.distance,
              time: result.time,
              isBlocked: false,
            }
          })
          this.elementData = data.data()
          this.edgeCreation.source = ''
          this.edgeCreation.target = ''
          this.snack.dismiss()
          this.recompute()
        })
      }
    });
    this.cy.on('tap', 'edge', (event) => {
      event.preventDefault()
      let ele = event.target as Singular
      this.elementData = ele.data()
    })

    this.recompute()
    this.formGroup.get('param').valueChanges.subscribe((param) => {
      this.cy.edges().forEach((ele) => {
        ele.style({
          'label': ele.data()[param]
        })
      })
    })
    this.formGroup.get('map').valueChanges.subscribe((newMap) => {
      console.log(newMap)
      if (newMap.endsWith('.json')) {
        import ('../../assets/places/' + newMap).then((data) => {
          this.cy.elements().remove()
          this.cy.add(data.default)
          this.resetLayout()
          this.nodes = this.cy.nodes()
          this.recompute()
        })

      }else{
      //   API Request and get Data
        this.snack.open('Not Yet Implemented', 'OK', {duration: 3000})
      }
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
        // id: will be generated automatically
        image: `https://picsum.photos/seed/${newNodeName.replace(' ','')}/${nodeSize}/${nodeSize}`,
        name: newNodeName,
      }
    })
    this.recompute()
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
    this.cy.layout(this.layout).run()
  }

  getShortestPath() {
    this.resetPath(false)
    let start = this.formGroup.get('start').value as string
    let end = this.formGroup.get('end').value as string
    let param = this.formGroup.get('param').value as string
    console.log({start, end})
    try {
      this.cy.getElementById(start).data()[param][end].pathEdges.forEach((edge: any) => {
        this.cy.getElementById(edge.id).style({
          'line-color': '#009688',
          'target-arrow-color': '#4CAF50',
        })
      })
    } catch (e) {
      this.snack.open('Path not Found for selected Places', 'OK', {duration: 3000})
    }
  }

  resetPath(clear = true) {
    this.cy.edges().forEach((ele) => {
      if (ele.data('isBlocked')) return
      ele.style({
        'line-color': '#ffc107',
        'target-arrow-color': '#ffc107',
      })
    })
    if (clear) {
      this.formGroup.get('start').setValue('')
      this.formGroup.get('end').setValue('')
    }

  }

  toggleBlock() {
    let id = this.elementData.id
    if (this.elementData.isBlocked) {
      //   Unblock
      this.cy.getElementById(id).style({
        'line-color': '#ffc107',
      })
    } else {
      //   Block
      this.cy.getElementById(id).style({
        'line-color': '#ff0000',
      })
    }
    this.cy.getElementById(id).data('isBlocked', !this.elementData.isBlocked)
    // this.cy.getElementById(id).data('isBlocked', !this.elementData.isBlocked)
    // this.elementData = this.cy.getElementById(id).data()
    // if(!this.elementData.isBlocked) {
    //   this.cy.getElementById(id).style({
    //     'background-color': 'red',
    //   })
    // }else {
    //   this.cy.getElementById(id).style({
    //     'background-color': '#ffc107',
    //   })
    // }

    this.recompute()
  }

  getDistanceHere(endId: string) {
    if (this.form('start') === '') return false
    let startId = this.form('start')
    let start = this.cy.getElementById(startId).data()
    if (startId == endId) return '0'
    if (start[this.form('param')][endId] === undefined) return 'INF'
    return start[this.form('param')][endId].shortestUnit
  }

  form(controlName: string) {
    return this.formGroup.get(controlName).value
  }

  exportJSON() {
    // @ts-ignore
    let data = (this.cy.elements().jsons() as any[]).map((ele) => {
      if (ele.data.source === undefined) {
        //  Node
        return {
          data: {
            id: ele.data.id,
            name: ele.data.name,
            image: ele.data.image,
          },
        }
      } else {
        //   Edge
        return {
          data: {
            source: ele.data.source,
            target: ele.data.target,
            distance: ele.data.distance,
            time: ele.data.time,
            isBlocked: ele.data.isBlocked,
          }
        }
      }
    })
    //   download data as json
    let fileName = prompt('Enter File Name') as string
    if (fileName === null) return
    let dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data));
    let downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", fileName + ".json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  }

  enteredZipCode() {
    this.formGroup.get('map')?.setValue(this.form('zipcode'))
  }

  private recompute() {
    this.nodes = this.cy.nodes()
    const floydDist = new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'distance')
    const floydTime = new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'time')

    this.nodes.forEach(source => {
      const resDist = floydDist.computeNodePaths(source.id())
      const resTime = floydTime.computeNodePaths(source.id())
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
}
