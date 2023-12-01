import {Component, OnInit} from '@angular/core';
import {MatDialog} from "@angular/material/dialog";
import {InfoDialog} from "./InfoDialog";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title= 'Floyd Simulation';
  constructor(
    private dialog: MatDialog
  ) {
  }

  openInfo() {
    this.dialog.open(InfoDialog, {});
    localStorage.clear()
  }

  ngOnInit() {
    //   Open only 1st time
    if (localStorage.getItem('visited') === null)
      this.openInfo();
    localStorage.setItem('visited', 'true')
  }
}
