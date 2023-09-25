import {Component} from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  data = {
    "nodes": [
      {
        "id": "1",
      },
      {
        "id": "2",
      },
      {
        "id": "3"
      }
    ],
    "links": [
      {
        "source": "1",
        "target": "1",
        "value": 1
      },
      {
        "source": "1",
        "target": "2",
        "value": 1
      }]

  }
}
