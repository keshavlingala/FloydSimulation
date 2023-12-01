import {Component, OnInit} from '@angular/core';
import cytoscape, {Core, NodeCollection, Singular} from 'cytoscape';
import {FormControl, FormGroup} from "@angular/forms";
import {MatSnackBar} from "@angular/material/snack-bar";
import FloydWarshallAlgorithm from "../FloydWarshallAlgorithm";
import {MatDialog} from "@angular/material/dialog";
import {layout, styles, YELP_API_KEY, YELP_API_SEARCH} from "../constants";
import {HttpClient} from "@angular/common/http";
import {Apollo} from "apollo-angular";
import businesses from '../../assets/places/businesses.json'
import {Business} from "../types";
import TSPAlgorithm from "../TSPAlgorithm";

@Component({
  selector: 'app-tsp',
  templateUrl: './tsp.component.html',
  styleUrls: ['./tsp.component.scss']
})
export class TspComponent implements OnInit {
  elements: any = []
  styles = [
    ...styles,
    {
      selector: 'node', style: {
        'border-width': 5,
        'border-color': '#07a0ff',
      }
    }, {
      selector: 'edge', style: {
        'line-color': '#07a0ff',
        'target-arrow-color': '#07a0ff',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier',
        'label': 'data(distance)',
        'width': 8,
        'loop-direction': '90deg',
        'loop-sweep': '-45deg',
      }
    }
  ]
  cy!: Core;
  tspOrder: Business[] = []
  elementData: any = null
  nodes: NodeCollection | null = null
  businesses: Business[] = businesses as Business[]
  formGroup: FormGroup = new FormGroup({
    location: new FormControl(''),
    debugMode: new FormControl(true),
    latlng: new FormControl(''),
    customLocation: new FormControl('')
  })
  floydInstances: { distance?: FloydWarshallAlgorithm, time: FloydWarshallAlgorithm }

  constructor(private snack: MatSnackBar,
              private http: HttpClient,
              private apollo: Apollo,
              private dialog: MatDialog) {
    // @ts-ignore
    window.home = this
    // get location lat long
    navigator.geolocation.getCurrentPosition((position) => {
      console.log(position)
      this.formGroup.get('latlng')?.setValue(`${position.coords.latitude},${position.coords.longitude}`)
    })
    this.formGroup.get('latlng')?.valueChanges.subscribe((value) => {
      let [lat, lng] = value.split(',')
      this.fetchBusinesses(lat, lng)
    })
  }

  get isEdge() {
    return this.elementData !== null && this.elementData.source !== undefined
  }

  get isBlocked() {
    return this.elementData !== null && this.elementData.isBlocked
  }

  fetchBusinesses(lat: string, lng: string, force = false) {
    if (force) {
      this.http.get(YELP_API_SEARCH, {
        headers: {
          Authorization: `Bearer ${YELP_API_KEY}`,
          'Access-Control-Allow-Origin': '*'
        },
        params: {
          location: this.form('location') || null,
          sort_by: 'best_match',
          limit: '20',
          ...(lat && lng ? {latitude: lat, longitude: lng} : {})
        }
      }).subscribe((res: any) => {
        console.log(res)
        this.businesses = res.businesses
      })
    }
    // if (this.businesses.length > 0) {
    //   this.businesses.forEach((ele: Business) => {
    //     this.addPlace(ele)
    //   })
    // }
  }

  ngOnInit() {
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
      this.elementData = ele.data() as Business
    });
    this.cy.on('boxselect', 'node', (evt) => {
      this.elementData = this.cy.nodes(':selected')
        .map(ele => ele.data())
    })
    this.cy.on('tap', 'edge', (event) => {
      event.preventDefault()
      let ele = event.target as Singular
      this.elementData = ele.data()
    })

    this.recompute()
  }

  addNewNode() {
    // if (this.form('location') === '') return
    let [lat, lng] = this.form('latlng').split(',')
    this.fetchBusinesses(lat, lng, true)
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

  form(controlName: string) {
    return this.formGroup.get(controlName).value
  }


  addPlace(place: Business) {
    this.cy.add({
      data: {
        id: place.id,
        name: place.name,
        image: place.image_url,
        ...place
      }
    })
    this.resetLayout()
  }

  openWindow(url: string) {
    window.open(url, '_blank')
  }

  openInGoogle(place: Business) {
    let mapsLink = 'https://www.google.com/maps/dir/'
    mapsLink += `${place.coordinates.latitude},${place.coordinates.longitude}/`
    window.open(mapsLink, '_blank')
  }

  tspSolve() {
    let nodes = this.cy.nodes().map(ele => ele.data() as Business)
    const tspAlgorithm = new TSPAlgorithm(nodes)
    let tspOrder = tspAlgorithm.solve()
    this.tspOrder = tspOrder.map(ele => (
      this.cy.getElementById(ele.id).data() as Business
    ))
    console.log(tspOrder)
    // Add Edges to the graph
    this.cy.edges().forEach(ele => {
      this.cy.remove(ele)
    })
    for (let i = 0; i < tspOrder.length - 1; i++) {
      let source = tspOrder[i]
      let target = tspOrder[i + 1]
      this.cy.add({
        data: {
          id: `${source.id}-${target.id}`,
          source: source.id,
          target: target.id,
        }
      })
    }
    this.resetLayout()
  }

  openRouteInMaps() {
    //   Generate Maps URL
    let mapsLink = 'https://www.google.com/maps/dir/'
    this.tspOrder.forEach((ele, idx) => {
      if (idx === 0) return
      mapsLink += `${ele.coordinates.latitude},${ele.coordinates.longitude}/`
    })
    window.open(mapsLink, '_blank')
  }

  addCustomPlace() {
    if (this.form('customLocation') === '') return
    let [lat, lng] = this.form('customLocation').split(',')
    if (lat === undefined || lng === undefined) return
    // check if lat lng is valid
    if (isNaN(parseFloat(lat)) || isNaN(parseFloat(lng))) {
      this.snack.open('Invalid Lat Lng', 'Close', {duration: 2000})
      return
    }
    let name = prompt('Enter name of the place')
    if (name === null) return
    this.cy.add({
      data: {
        id: name,
        name: name,
        coordinates: {
          latitude: lat,
          longitude: lng
        },
        image: `https://picsum.photos/seed/${encodeURIComponent(name)}/200/300`,
      }
    })
    this.resetLayout()
  }

  private recompute() {
   this.resetLayout()
  }
}
