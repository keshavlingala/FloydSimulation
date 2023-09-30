import {Component} from '@angular/core';
import {MatDialog} from "@angular/material/dialog";
import {InfoDialog} from "./InfoDialog";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(
    private dialog: MatDialog
  ) {
  }

  openInfo() {
    this.dialog.open(InfoDialog, {
      width: '500px'
    });
  }
}
