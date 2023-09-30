import {Component} from "@angular/core";

@Component({
  selector: 'info-dialog',
  template: `
    <h1 mat-dialog-title>Info</h1>
    <div mat-dialog-content>
      <p>This is a simple app to visualize the Floyd-Warshall algorithm.</p>
      <h2>Usage</h2>
      <ul>
        <li>Click on a node to select it.</li>
      </ul>
    </div>
    <div mat-dialog-actions>
      <button mat-button mat-dialog-close>Close</button>
    </div>
  `,
})
export class InfoDialog {

}
