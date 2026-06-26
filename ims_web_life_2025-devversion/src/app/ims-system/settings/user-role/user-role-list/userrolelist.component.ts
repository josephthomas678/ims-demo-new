import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-userrolelist',
  templateUrl: './userrolelist.component.html',
  styleUrls: ['./userrolelist.component.css']
})
export class UserrolelistComponent implements OnInit {

  searchUser: string = '';
  userRoleList: any[] = [];
  isLoading: boolean = true;

  cols: any[] = [
    { field: 'roleName', title: 'Role Name' },
    { field: 'roleDescription', title: 'Role Description' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(private router: Router,
    private service: PostAuthService,
  ) { }

  ngOnInit(): void {
    this.getAllUserRoleList();
  }

  getAllUserRoleList() {
    this.service.get_all_user_role_list().subscribe((rData: any) => {
      this.userRoleList = rData.data.map((role: any) => {
        return {
          ...role,
          roleName: role.roleName.toUpperCase(),
          roleDescription: role.roleDescription ? this.capitalize(role.roleDescription) : role.roleDescription,
        };
      });
      setTimeout(() => {
        this.isLoading = false;
      }, 600);
    });
  }

  capitalize(roleDescription: string): string {
    return roleDescription.charAt(0).toUpperCase() + roleDescription.slice(1);
  }

  navigateToUserRoleCreate() {
    this.router.navigate(['/access-module/settings/users-role-list/users-role-create']);
  }

  editUserRole(row: any) {
    const encryptedId = CryptoJS.AES.encrypt(String(row.roleId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/users-role-list/users-role-edit'], { queryParams: { roleId: encryptedId } });
  }
}
