import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { JugarComponent } from './pages/jugar/jugar.component';
import { ChangeNameComponent } from './pages/change-name/change-name.component';
import { needsNameGuard } from './guards/needs-name.guard';

export const routes: Routes = [
  {
    path: "",
    component: HomeComponent,
    canActivate: [needsNameGuard]
  },
  {
    path: "jugar",
    component: JugarComponent,
    canActivate: [needsNameGuard]
  },
  {
    path: "change-name",
    component: ChangeNameComponent,
  }
];
