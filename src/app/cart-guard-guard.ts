import { CanActivateFn } from '@angular/router';

export const cartGuardGuard: CanActivateFn = (route, state) => {
  const check = localStorage.getItem("access_token")
  if(check){
    return true
  }else{
    return false
  }
};
