import { Routes } from '@angular/router';
import { HomePage } from './features/home-page/home-page';
import { FormPage } from './features/form-page/form-page';
import { UploadJson } from './features/upload-json/upload-json';

export const routes: Routes = [
  {
    path: '',
    component: HomePage,
  },
  {
    path:'Edit',
    component : FormPage
  },
  {
    path:'Upload',
    component : UploadJson
  }
];
