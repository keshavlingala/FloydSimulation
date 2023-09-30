import {Component} from '@angular/core';

@Component({
  selector: 'app-edge-dialog',
  template: `
      <h1 mat-dialog-title>Add Edge Details</h1>
      <div mat-dialog-content>
          <mat-form-field appearance="outline">
              <mat-label>Distance(Miles)</mat-label>
              <input matInput type="number" placeholder="Distance" [(ngModel)]="edgeCreation.distance">
          </mat-form-field>
          <mat-form-field appearance="outline">
              <mat-label>Time(Hours)</mat-label>
              <input matInput type="number" placeholder="Time" [(ngModel)]="edgeCreation.time">
          </mat-form-field>
      </div>
      <div mat-dialog-actions>
          <button mat-button [mat-dialog-close]="edgeCreation">Ok</button>
      </div>
  `,
  styles: [`

  `]
})
export class EdgeDialogComponent {
  edgeCreation = {
    distance: '',
    time: ''
  };

}
