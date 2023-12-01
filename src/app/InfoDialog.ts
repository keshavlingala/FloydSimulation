import {Component} from '@angular/core';

@Component({
  selector: 'info-dialog',
  //templateUrl: './InfoDialog.html',
  //styleUrls: ['./'],
  template: `
      <h1 mat-dialog-title>How to use Floyd Simulator</h1>
      <mat-dialog-content>
          <button mat-raised-button color="accent" (click)="openPdf()">Travelling Salesman Problem Instructions</button>
          <button mat-raised-button color="primary" (click)="openLink()">Open Instructions Link</button>
          <mat-accordion class="gap-1">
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
                  <li>To Remove a node, Click on that specific node and Hit the "Remove" button - under Misc.Actions
                  </li>
              </mat-expansion-panel>
              <mat-expansion-panel>
                  <mat-expansion-panel-header>
                      <mat-panel-title>
                          Adding weights Distance/Time
                      </mat-panel-title>
                      <mat-panel-description>
                          Steps to Add Path/Road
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
                  <div class="f-row">
                      <button matTooltip="Visualize Shortest Path" mat-stroked-button color="primary"
                              (click)="showData('button1')"><em>Visualize</em></button>
                      <button matTooltip="Block a path" mat-stroked-button color="warn" (click)="showData('button2')">
                          <em>Block Functionality</em>
                      </button>
                      <button matTooltip="Change your map" mat-stroked-button color="accent"
                              (click)="showData('button3')"><em>Change Location</em>
                      </button>
                  </div>
                  <div *ngIf="showButton1Data">
                      <h3><strong>Steps to Find Shortest Path</strong></h3>
                      <li>1.Enter the start and Destination places.</li>
                      <li>2.Select the criteria, either Distance/time</li>
                      <li>3.Use the button Shortest Path to get the path between selected points(edges are
                          highlighted)
                      </li>

                  </div>
                  <div *ngIf="showButton2Data">
                      <h3><strong>Block Functionality</strong></h3>
                      <li>1.Click on an edge.</li>
                      <li>2.Select the criteria, either Distance/time</li>
                      <li>3.Use the button Shortest Path to get the path between selected points(edges are
                          highlighted)
                      </li>

                  </div>
                  <div *ngIf="showButton3Data">
                      <h3><strong>Verify other Locations/ How to Export your Map</strong></h3>
                      <li>1.Make use of the Select Map dropdown. This consists list of various maps and a zipcode
                          search
                      </li>
                      <li>2.Enter the area zipcode to load the map if you want to search other city maps.</li>
                      <li>3. Hit Enter for the map to load.</li>
                      <li>4.Export JSON button is provided to download the current or changed map.</li>
                  </div>

              </mat-expansion-panel>

              <mat-expansion-panel>

                  <mat-expansion-panel-header>
                      <mat-panel-title>
                          View all the Details/Actions of Floyd Warshall Algorithm
                      </mat-panel-title>
                      <mat-panel-description>
                          Step by Step path directions and elemental details of the Floyd Warshall Algorithm
                      </mat-panel-description>
                  </mat-expansion-panel-header>
                  <li>1.Turn on the Data Browser Toggle Button.</li>
                  <li>2.If you want to view the details of elements just click on the elements(nodes/edges)</li>
                  <li>3.When the shortest past is visualized, the details of all the elements and the paths are
                      diplayed.
                  </li>
                  <li> Note: This data browser shows all the details of the Elements or Actions selected.</li>

              </mat-expansion-panel>
              <mat-expansion-panel>

                  <mat-expansion-panel-header>
                      <mat-panel-title>
                          View the Charts
                      </mat-panel-title>
                      <mat-panel-description>
                          Distance/Time charts between the places on Map.
                      </mat-panel-description>
                  </mat-expansion-panel-header>
                  <li>1.The Charts section has Line,Bar and Distance/Time Matrix charts.</li>
                  <li>2.Each place is colored and represents it on the chart</li>
                  <li>3.Hover the cursor over the charts to view the details of the constraints.</li>
                  <li>4.Change the criteria(Distance/Time) using the dropdown upon your interest.</li>

              </mat-expansion-panel>
          </mat-accordion>
      </mat-dialog-content>
      <mat-dialog-actions>
          <button mat-button mat-dialog-close>Close</button>
      </mat-dialog-actions>

  `,
  styles: [`
    .gap-1 {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
  `]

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

  openPdf() {
    window.open('assets/Instructions.pdf', '_blank');
  }

  openLink() {
    window.open('https://app.tango.us/app/workflow/Using-TSP-to-Navigate-and-Add-Places-0c4305d53faf4b819dba4c24a537935a', '_blank');
  }
}



