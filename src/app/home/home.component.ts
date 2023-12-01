import {Component, OnDestroy, OnInit, QueryList, ViewChildren} from '@angular/core';
import cytoscape, {Core, NodeCollection, Singular} from 'cytoscape';
import {FormControl, FormGroup} from "@angular/forms";
import {MatSnackBar} from "@angular/material/snack-bar";
import place from '../../assets/places/generic.json'
import FloydWarshallAlgorithm from "../FloydWarshallAlgorithm";
import {MatDialog} from "@angular/material/dialog";
import {EdgeDialogComponent} from "../edge-dialog.component";
import {layout, nodeSize, styles} from "../constants";
import {ChartConfiguration, ChartEvent, ChartType} from "chart.js";
import {BaseChartDirective} from "ng2-charts";
import {HttpClient} from "@angular/common/http";


@Component({
  selector: 'app-home', templateUrl: './home.component.html', styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit, OnDestroy {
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
      name: 'Temp',
      id: 'temp.json'
    },
    {
      name: 'CSUF',
      id: 'csuf.json',
    },
    {
      name: 'New Map',
      id: 'new_map.json'
    },
    {
      name: 'Themed Map',
      id: 'new_themed_map.json'
    },
    {
      name: 'Fantasy Map',
      id: 'new_fantasy_map.json'
    },
    {
      name: 'Southern California',
      id: 'Los_Angeles.json'
    },
    {
      name: 'DisneyLand Entrance Map',
      id: 'DisneyLand_Entrancce_Map.json'
    },
    {
      name: 'Hiking Parks Maps',
      id: 'HikingParks.json'
    },
    {
      name: 'Route60',
      id: 'Route60.json'
    }
  ]
  floydInstances: { distance?: FloydWarshallAlgorithm, time: FloydWarshallAlgorithm }
  // Charts
  public lineChartDistanceData: ChartConfiguration['data'];
  public lineChartTimeData: ChartConfiguration['data'];
  public scatterPlotDistanceData: ChartConfiguration['data'];
  public scatterPlotTimeData: ChartConfiguration['data'];
  public barPlotDistanceData: ChartConfiguration['data'];
  public barPlotTimeData: ChartConfiguration['data'];
  selectedOption: string = 'distance';
  showLabels: boolean = true;
  @ViewChildren(BaseChartDirective) charts: QueryList<BaseChartDirective>;
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
  };
  public barChartType: ChartType = 'bar';

  constructor(private snack: MatSnackBar,
              private http: HttpClient,
              private dialog: MatDialog) {
    // @ts-ignore
    window.home = this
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

  get getLabels() {
    return this.nodes.map(ele => ele.data().name)
  }

  private static generateNumber(i: number): number {
    return Math.floor(Math.random() * (i < 2 ? 100 : 1000) + 1);
  }

  ngOnInit() {
    if(localStorage.getItem('reload') === 'false') {
        localStorage.setItem('reload', 'true')
        window.location.reload()
    }
    // @ts-ignore
    window.cytoscape = cytoscape({
      container: document.getElementById('cy'),
      boxSelectionEnabled: true,

      elements: this.elements,
      // @ts-ignore
      layout: layout,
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
        if (this.edgeCreation.source === evt.target.id()) {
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
          this.resetPath(true)
          this.cy.elements().remove()
          this.cy.add(data.default)
          this.resetLayout()
          this.nodes = this.cy.nodes()
          this.recompute()
        })

      } else {
        this.http.get("https://api.zippopotam.us/us/" + this.form('zipcode'))
          .subscribe({
            next: (data: any) => {
              console.log(data)
              let place = data.places[0]["place name"] || "Los Angeles"
              this.snack.open(`Loading Map for ${place}`, 'OK', {duration: 3000})
              this.http.get("http://127.0.0.1:5000/process_address?address=" + encodeURIComponent(place))
                .subscribe({
                  next: (data: any) => {
                    console.log(data)
                    this.resetPath(true)
                    this.cy.elements().remove()
                    this.cy.add(data)
                    this.resetLayout()
                    this.nodes = this.cy.nodes()
                    this.recompute()
                  }
                })
            },
            error: (err) => {
              console.log(err)
              this.snack.open('Invalid ZipCode', 'OK', {duration: 3000})
            }
          })
      }
    })
  }

  addNewNode() {
    if (this.formGroup.get('newNodeName')?.value === '') return
    let newNodeName = this.formGroup.get('newNodeName')?.value
    this.formGroup.get('newNodeName')?.setValue('')
    this.cy.add({
      data: {
        // id: will be generated automatically
        image: `https://picsum.photos/seed/${newNodeName.replace(' ', '')}/${nodeSize}/${nodeSize}`,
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
      this.recompute()
      return
    }
    this.cy.remove('#' + this.elementData.id)
    this.elementData = null
    this.recompute()
  }

  resetLayout() {
    this.cy.layout(layout).run()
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
      if (clear) ele.data('isBlocked', false)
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
    this.recompute()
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
    try {
      return start[this.form('param')][endId].shortestUnit
    } catch (e) {
      console.log(e)
      return 'INF'
    }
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
            isBlocked: false,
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

  getToolTip(endId: string) {
    let value = this.getDistanceHere(endId)
    if (value === false) return 'Select Start Node to Compute Distance'
    let start = this.cy.getElementById(this.form('start')).data().name
    let end = this.cy.getElementById(endId).data().name
    return `${this.form('param')} from ${start} to ${end} is ${value}`
  }

  // events
  public chartClicked({
                        event,
                        active,
                      }: {
    event: ChartEvent;
    active: object[];
  }): void {
    console.log(event, active);
  }

  public chartHovered({
                        event,
                        active,
                      }: {
    event: ChartEvent;
    active: object[];
  }): void {
    console.log(event, active);
  }

  ngOnDestroy(): void {
    this.cy.destroy()
    this.cy = null
    window.cytoscape = null
  }

  private recompute() {
    this.nodes = this.cy.nodes()
    console.log('Recomputing')
    this.floydInstances = {
      distance: new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'distance'),
      time: new FloydWarshallAlgorithm(this.cy.edges(), this.cy.nodes(), 'time')
    }
    this.nodes.forEach(source => {
      const resDist = this.floydInstances.distance.computeNodePaths(source.id())
      const resTime = this.floydInstances.time.computeNodePaths(source.id())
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
    let data = this.cy.nodes().map(ele => ele.data())
    console.log(data)


    this.lineChartDistanceData = {
      labels: data.map(d => d.name),
      datasets: data.map(d => {
        return {
          data: data.map((ele: any) => {
            if (d.id == ele.id) return 0
            if (d.distance[ele.id] === undefined) return Infinity
            return d.distance[ele.id].shortestUnit
          }),
          label: d.name,
          fill: 'origin',
        }
      })
    }
    this.lineChartTimeData = {
      labels: data.map(d => d.name),
      datasets: data.map(d => {
        return {
          data: data.map((ele: any) => {
            if (d.id == ele.id) return 0
            if (d.time[ele.id] === undefined) return Infinity
            return d.time[ele.id].shortestUnit
          }),
          label: d.name,
          fill: 'origin',
        }
      })
    }

    this.barPlotDistanceData = {
      labels: data.map(d => d.name),
      datasets: data.map(d => {
        return {
          data: data.map((ele: any) => {
            if (d.id == ele.id) return 0
            if (d.distance[ele.id] === undefined) return Infinity
            return d.distance[ele.id].shortestUnit
          }),
          label: d.name,
          fill: 'origin',
        }
      })

    }

    this.barPlotTimeData = {
      labels: data.map(d => d.name),
      datasets: data.map(d => {
        return {
          data: data.map((ele: any) => {
            if (d.id == ele.id) return 0
            if (d.time[ele.id] === undefined) return Infinity
            return d.time[ele.id].shortestUnit
          }),
          label: d.name,
          fill: 'origin',
        }
      })

    }

    /*let dmatrix = this.floydInstances.distance.dist

    this.scatterPlotDistanceData = {
      labels: [],
      //  @ts-ignore
      datasets: dmatrix.map((row, idx) => {
        return {
          data: row.map((ele: number, idx2: number) => {
            if (idx == idx2) return 0
            if (ele === Infinity) return 0
            return {
              x: idx,
              y: idx2,
              r: ele,
            }
          }),
          label: data[idx].name,
          fill: 'origin',
        }
      })
    }

    let tmatrix = this.floydInstances.time.dist
    this.scatterPlotTimeData = {
      labels: [],
      //  @ts-ignore
      datasets: tmatrix.map((row, idx) => {
        return {
          data: row.map((ele:number, idx2:number) => {
            if (idx == idx2) return 0
            if (ele === Infinity) return 0
            return {
              x: idx,
              y: idx2,
              r: ele,
            }
          }),
          label: data[idx].name,
          fill: 'origin',
        }
      })
    } */
    setTimeout(() => {
      this.charts.forEach((ele) => {
        ele.chart.update()
      })
    }, 500)

  }


}
