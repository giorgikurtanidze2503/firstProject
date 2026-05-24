import { Routes } from '@angular/router';
import { Main } from './main/main';
import { Phones } from './phones/phones';
import { pcs } from './pcs/pcs';
import { everything } from './everything/everything';
import { Searc } from './searc/searc';
import { Details } from './details/details';
import { Cart } from './cart/cart';
import{cartGuardGuard} from './cart-guard-guard';
import { settingsGuard } from './settings-guard';
import { Settings } from './settings/settings';
import { Error404 } from './error404/error404';
export const routes: Routes = [
    {path:"Main", component: Main},
    {path:"Phones", component: Phones},
    {path:"Pcs" , component:pcs},
    {path:"Everything", component:everything},
    {path:"Search/:keyword", component: Searc},
    {path:"details/:id", component: Details},
    {path:"settings", component:Settings, canActivate:[settingsGuard]},
    {path:"error", component:Error404},
    {path:"cart", component:Cart , canActivate:[cartGuardGuard]},
    {path:"" , component: Main},
    {path:"**", component:Error404}
];
