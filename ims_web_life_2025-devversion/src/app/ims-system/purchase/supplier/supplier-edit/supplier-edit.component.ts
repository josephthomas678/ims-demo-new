import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-supplier-edit',
  templateUrl: './supplier-edit.component.html',
  styleUrls: ['./supplier-edit.component.css']
})
export class SupplierEditComponent implements OnInit {

  activeTab = 'details';
  isLoading: boolean = true;
  supplierId: string | undefined;
  supplierDetails: any = {};
  userRoleLevel: number = 1;

  constructor(
    public fb: FormBuilder,
    private route: ActivatedRoute,
    public service: PostAuthService,
    private router: Router,
    public appService: AppService) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    this.route.params.subscribe(params => {
      this.activeTab = params['id'] == "0" ? "details" : params['id'] == "1" ? "payment" : params['id'] == "2" ? "address" : "transactions";
    });
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['supplierId']), environment.secret_key);
      this.supplierId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.getSupplierDetailsById();
  }

  getSupplierDetailsById() {
    this.isLoading = true;
    this.service.get_supplier_details_by_id({ "supplierId": this.supplierId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.supplierDetails = rData.data;
      }
      this.isLoading = false;
    });
  }

  deleteSupplier() {
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'Delete',
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        this.service.supplier_delete({ "supplierId": this.supplierId }).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('Vendor deleted.', 'success');
            this.router.navigate(['/access-module/purchase/supplier-list']);
          }
        });
      }
    });
  }
}
