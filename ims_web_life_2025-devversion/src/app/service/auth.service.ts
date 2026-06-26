import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
interface FeaturePermissions {
  [featureId: number]: { featureAddFlag: boolean; featureEditFlag: boolean; featureViewFlag: boolean, featureRemoveFlag: boolean; featureExportFlag: boolean; featureApproveFlag: boolean;  };
}
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private permissionsSubject = new BehaviorSubject<FeaturePermissions>(this.getStoredPermissions());
  permissions$ = this.permissionsSubject.asObservable();

  private userLoginLevelSubject = new BehaviorSubject<number>(this.getStoredUserLoginLevel());
  userLoginLevel$ = this.userLoginLevelSubject.asObservable();

  constructor() { }

  // Store user permissions in localStorage and update BehaviorSubject
  setPermissions(rawPermissions: any[], userLoginLevel: number) {
    const transformedPermissions: FeaturePermissions = rawPermissions.reduce((acc, item) => {
      const key = Object.keys(item)[0]; // Get the feature ID
      acc[parseInt(key)] = item[key]; // Convert key to number and assign values
      return acc;
    }, {} as FeaturePermissions);
  
    localStorage.setItem('userPermissions', JSON.stringify(transformedPermissions));
    this.permissionsSubject.next(transformedPermissions);
    this.userLoginLevelSubject.next(userLoginLevel);
  }

  // Retrieve permissions from localStorage
  private getStoredPermissions(): FeaturePermissions {
    const storedPermissions = localStorage.getItem('userPermissions');
    return storedPermissions ? JSON.parse(storedPermissions) : {};
  }

  private getStoredUserLoginLevel(): number {
    const token=atob(atob(atob(localStorage.getItem('userToken') || '')));
    let storedLevel='0';
    if(token!='' && token!=null && token!=undefined){
      const jwtDetails=this.decodeToken(token);
      storedLevel= jwtDetails.roleLevel;
    }
    return storedLevel ? parseInt(storedLevel) : 0; // Default to 0 if not found
  }

  // Check if a user has a specific permission
  hasPermission(featureId: number, action: 'featureAddFlag' | 'featureEditFlag' | 'featureViewFlag' | 'featureRemoveFlag' | 'featureExportFlag' | 'featureApproveFlag'): boolean {
    const permissions = this.permissionsSubject.value;
    return permissions[featureId]?.[action] ?? false;
  }

  getUserLoginLevel(): number {
    return this.userLoginLevelSubject.value;
  }

  private decodeToken(token: string): any {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace('-', '+').replace('_', '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  }
}
