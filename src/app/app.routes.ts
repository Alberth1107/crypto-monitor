import { Routes } from '@angular/router';
import { HomeComponent } from './Features/home/home.component';
import { CryptoDashboardComponent } from './Features/crypto.dashboard/crypto-dashboard.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'dashboard', component: CryptoDashboardComponent }
];
