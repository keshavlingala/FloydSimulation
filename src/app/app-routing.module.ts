import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {HomeComponent} from "./home/home.component";
import {TspComponent} from "./tsp/tsp.component";

const routes: Routes = [
  {path: '', component: HomeComponent},
  {path: 'tsp', component: TspComponent},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
