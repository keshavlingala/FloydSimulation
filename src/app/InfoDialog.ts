import {Component, OnInit} from '@angular/core';

/*
@Component({
  selector: 'info-dialog',styleUrls: ['./home/home.component.scss'],
  template: `


    <h1 mat-dialog-title>Info</h1>
     <div mat-dialog-content>
      <p>This is a simple app to visualize the Floyd-Warshall algorithm.</p>
      <h2>Usage</h2>
      <ul>
        <!-- Extra buttons -->
        <button mat-button (click)="showData('button1')">How to Add/Remove Node</button>
        <button mat-button (click)="showData('button2')">Add weights Distance/Time</button>
        <button mat-button (click)="showData('button3')">Tool Functionalities</button>
        
      <!-- Data sections -->
        <div *ngIf="showButton1Data">
          <li>Under Place Actions, enter the name of the new place.Click on a "+" symbol to add it.</li>
          <li>To Remove a node, Click on that specific node and Hit the "Remove" button - under Misc.Actions</li>

        </div>
        <div *ngIf="showButton2Data">
          <li>1.Double click on a source node(the node you wanted to have as source)</li>
          <li>2.Double Click on Destination node and you will be able to add weights(Distance/Time)</li>
          <li>3.Click on Ok. The map is then adjusted with all the data dynamically.</li>

        </div>
        <div *ngIf="showButton3Data">
          <ul>
          <button mat-button (click)="showData('button4')"><em>Steps to Find Shortest Path</em></button>
          <button mat-button (click)="showData('button5')"><em>Block Functionality</em></button>
          </ul>
          
        </div>
        <div *ngIf="showButton4Data">
          <h3><strong>Steps to Find Shortest Path</strong></h3>
          <li>1.Enter the start and Destination places.</li>
          <li>2.Select the criteria, either Distance/time</li>
          <li>3.Use the button Shortest Path to get the path between selected points(edges are highlighted) </li>

        </div>
        <div *ngIf="showButton5Data">
          <h3><strong>Block Functionality</strong></h3>
          <li>1.Click on an edge.</li>
          <li>2.Select the criteria, either Distance/time</li>
          <li>3.Use the button Shortest Path to get the path between selected points(edges are highlighted) </li>

        </div>
       
      </ul>
    </div>
    <div mat-dialog-actions>
      <button mat-button mat-dialog-close>Close</button>
    </div>
  `,
})

export class InfoDialog {


  showButton1Data = false;
  showButton2Data = false;
  showButton3Data = false;
  showButton4Data = false;
  showButton5Data = false;

  showData(button: string) {
    this.showButton1Data = false;
    this.showButton2Data = false;
    this.showButton3Data = false;
    this.showButton4Data = false;
    this.showButton5Data = false;
   
    if (button === 'button1') {
      this.showButton1Data = true;
    } else if (button === 'button2') {
      this.showButton2Data = true;
    } else if (button === 'button3') {
      this.showButton3Data = true;
      this.showButton4Data = false;
      this.showButton5Data = false;
    } else if (button === 'button4') {
      this.showButton4Data = true;
    } else if (button === 'button5') {
      this.showButton5Data = true;
    }
  }

}

*/
@Component({
  selector: 'info-dialog',
  //templateUrl: './InfoDialog.html',
  //styleUrls: ['./'],
  template:`
  <mat-accordion>
    <h2>Resources and Application Steps</h2>
  <mat-expansion-panel>

    <mat-expansion-panel-header>
      <mat-panel-title>
      Add/Remove Node
      </mat-panel-title>
      <mat-panel-description>
        Steps to Add/Remove Node
      </mat-panel-description>

    </mat-expansion-panel-header>
    <li>Under Place Actions, enter the name of the new place.Click on a "+" symbol to add it.</li>
    <li>To Remove a node, Click on that specific node and Hit the "Remove" button - under Misc.Actions</li>
  </mat-expansion-panel>

  <mat-expansion-panel>

    <mat-expansion-panel-header>
      <mat-panel-title>
      Adding weights Distance/Time
      </mat-panel-title>
      <mat-panel-description>
        Steps to Add weights Distance/Time to new edges
      </mat-panel-description>
    </mat-expansion-panel-header>
    <li>1.Double click on a source node(the node you wanted to have as source)</li>
    <li>2.Double Click on Destination node and you will be able to add weights(Distance/Time)</li>
    <li>3.Click on Ok. The map is then adjusted with all the data dynamically.</li>

  </mat-expansion-panel>


  <mat-expansion-panel>
    <mat-expansion-panel-header>
    <mat-panel-title>
      Tool Functionalities
    </mat-panel-title>
    <mat-panel-description>
      Key Features/Functionalities and Instructions
    </mat-panel-description>
    </mat-expansion-panel-header>
  <ul>
          <button mat-button (click)="showData('button1')"><em>Steps to Find Shortest Path</em></button>
          <button mat-button (click)="showData('button2')"><em>Block Functionality</em></button>
          <button mat-button (click)="showData('button3')"><em>Change Location</em></button>
  </ul>
  <div *ngIf="showButton1Data">
          <h3><strong>Steps to Find Shortest Path</strong></h3>
          <li>1.Enter the start and Destination places.</li>
          <li>2.Select the criteria, either Distance/time</li>
          <li>3.Use the button Shortest Path to get the path between selected points(edges are highlighted) </li>

  </div>
  <div *ngIf="showButton2Data">
          <h3><strong>Block Functionality</strong></h3>
          <li>1.Click on an edge.</li>
          <li>2.Select the criteria, either Distance/time</li>
          <li>3.Use the button Shortest Path to get the path between selected points(edges are highlighted) </li>

  </div>
  <div *ngIf="showButton3Data">
          <h3><strong>Verify other Locations</strong></h3>
          <li>1.You can change the map with zip code of the area.</li>
          <li>2.Enter the zipcode of the desired location</li>
          <li>3.All the places listed under that location are shown on the map</li>
  </div>

  </mat-expansion-panel>


</mat-accordion>`
  
}) 

export class InfoDialog {
  showButton1Data = false;
  showButton2Data = false;
  showButton3Data = false;
  showData(button: string) {
    this.showButton1Data = false;
    this.showButton2Data = false;
    if (button === 'button1') {
      this.showButton1Data = true;
    } else if (button === 'button2') {
      this.showButton2Data = true;
    } else if (button === 'button3') {
      this.showButton3Data = true;
    } 

  }
  
}

  

