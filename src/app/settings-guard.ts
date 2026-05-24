import { CanActivateFn } from '@angular/router';

export const settingsGuard: CanActivateFn = (route, state) => {
  const token: string = localStorage.getItem("access_token") || '';
  if(token){
    return true
  }else{
    return false
  }
};
