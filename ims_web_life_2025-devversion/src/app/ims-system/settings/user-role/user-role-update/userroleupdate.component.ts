import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-userroleupdate',
  templateUrl: './userroleupdate.component.html',
  styleUrls: ['./userroleupdate.component.css']
})
export class UserroleupdateComponent implements OnInit {

  editUserRoleParams!: FormGroup;
  isSubmitForm: boolean = false;
  isSubmit: boolean = false;
  roleId: any | undefined;
  features: any[] = [];
  featureActions: { fmapFeatureId: { featureId: number }, fmapAdd: string, fmapEdit: string, fmapDelete: string, fmapExport: string }[] = [];
  isLoading: boolean = false;
  settingsFeatures: any[] = [];
  inventoryFeatures: any[] = [];
  purchaseFeatures: any[] = [];
  salesFeatures: any[] = [];
  accountsFeatures: any[] = [];
  reportsFeatures: any[] = [];
  selectedFeatures: any[] = [];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
    private route: ActivatedRoute,
    public appService: AppService,
  ) {
    this.editUserRoleParams = this.fb.group({
      roleId: ['', [Validators.required]],
      roleName: ['', [Validators.required]],
      roleDescription: [''],
      roleDiscount: [''],
      roleLevelFlag: [0, [Validators.required, Validators.min(1), Validators.max(10)]],
      featureLevelFlag: [0, [Validators.required, Validators.min(1), Validators.max(10)]],
      featureDetails: [[]],
      allSettings: [false],
      allPurchase: [false],
      allSales: [false],
      allAccounts: [false],
      allReports: [false],
      allInventory: [false],
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['roleId']), environment.secret_key);
      this.roleId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.service.get_user_role_details_by_id({ "roleId": this.roleId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        const roleLevelMap: { [key: number]: number } = {
          1: 1,
          2: 2,
          3: 2,
          4: 3,
          5: 4
        };
        this.editUserRoleParams.patchValue({
          roleId: rData.data.roleId,
          roleName: rData.data.roleName,
          roleDescription: rData.data.roleDescription,
          roleDiscount: rData.data.roleDiscount,
          roleLevelFlag: rData.data.roleLevelFlag,
          featureLevelFlag: roleLevelMap[rData.data.roleLevelFlag] || 0,
          featureDetails: rData.data.featureDetails
        });
        this.selectedFeatures = rData.data.featureDetails;
        this.getFeatureList();
      } else if (rData.statusCode === 1001) {
        this.appService.createToast('Email Id already taken', 'danger');
      } else if (rData.statusCode === 1008) {
        this.appService.createToast('Enter Required field', 'danger');
      } else {
        this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
      }
    });
  }

  navigateToUserRoleList() {
    this.router.navigate(['/access-module/settings/users-role-list']);
  }

  getFeatureList() {
    this.isLoading = true;
    this.settingsFeatures = [];
    this.inventoryFeatures = [];
    this.purchaseFeatures = [];
    this.salesFeatures = [];
    this.accountsFeatures = [];
    this.reportsFeatures = [];
    const accessLevel = this.editUserRoleParams.get('featureLevelFlag')?.value;
    if (accessLevel < 1) {
      this.appService.createToast('Invalid access level', 'danger');
      this.isLoading = false;
      return;
    } else {
      let tempData = 5;
      switch (accessLevel) {
        case 1:
          tempData = 1;
          break;
        case 2:
          tempData = 3;
          break;
        case 3:
          tempData = 4;
          break;
        case 4:
          tempData = 5;
          break;
        default:
          break;
      }
      this.editUserRoleParams.patchValue({
        roleLevelFlag: tempData
      });
    }
    this.service.get_all_access_level(accessLevel).subscribe({
      next: (rData: any) => {
        if (rData.status === "Success") {
          for (const element of rData.data) {
            let existing = this.selectedFeatures.find((item: any) => item.fmapFeatureId.featureId === element.featureId);
            let temp: any;
            if (existing != null && existing != undefined) {
              temp = {
                "fmapId": existing.fmapId,
                "fmapFeatureId": element,
                "fmapUserRoleId": existing.fmapUserRoleId,
                "fmapAddAction": existing.fmapAddAction,
                "fmapViewAction": existing.fmapViewAction,
                "fmapEditAction": existing.fmapEditAction,
                "fmapDeleteAction": existing.fmapDeleteAction,
                "fmapExportAction": existing.fmapExportAction,
                "fmapApproveAction": existing.fmapApproveAction,
                "fmapCreatedBy": existing.fmapCreatedBy,
                "fmapCreatedOn": existing.fmapCreatedOn,
                "fmapdeleteFlag": existing.fmapdeleteFlag,
                "selectFlag": true,
              };
            } else {
              temp = {
                "fmapFeatureId": element,
                "fmapUserRoleId": null,
                "fmapAddAction": false,
                "fmapViewAction": false,
                "fmapEditAction": false,
                "fmapDeleteAction": false,
                "fmapExportAction": false,
                "fmapApproveAction": false,
                "selectFlag": false,
              };
            }
            switch (element.featureCategory) {
              case 1:
                this.settingsFeatures.push(temp);
                break;
              case 2:
                this.inventoryFeatures.push(temp);
                break;
              case 3:
                this.purchaseFeatures.push(temp);
                break;
              case 4:
                this.salesFeatures.push(temp);
                break;
              case 5:
                this.accountsFeatures.push(temp);
                break;
              case 6:
                this.reportsFeatures.push(temp);
                break;
              default:
                console.warn('Unknown feature category:', element.featureCategory);
            }
          }
        } else {
          this.appService.createToast('Cannot fetch features', 'danger');
        }
        setTimeout(() => {
          this.isLoading = false;
        }, 500);
      },
      error: () => {
        this.appService.createToast('Error fetching features', 'danger');
        this.isLoading = false;
      }
    });
  }

  updateFeatureList(data: any) {
    data.selectFlag = !data.selectFlag;
    this.updateSelectedGroup(data);
  }

  updateSelectedGroup(data: any) {
    const index = this.selectedFeatures.findIndex(item => item.fmapFeatureId.featureId === data.fmapFeatureId.featureId);
    if (index !== -1) {
      data.fmapAddAction = data.fmapFeatureId.featureAddFlag ? false : '';
      data.fmapViewAction = data.fmapFeatureId.featureViewFlag ? false : '';
      data.fmapEditAction = data.fmapFeatureId.featureEditFlag ? false : '';
      data.fmapDeleteAction = data.fmapFeatureId.featureRemoveFlag ? false : '';
      data.fmapExportAction = data.fmapFeatureId.featureExportFlag ? false : '';
      data.fmapApproveAction = data.fmapFeatureId.featureApproveFlag ? false : '';
      if (this.selectedFeatures[index].fmapId > 0) {
        this.selectedFeatures[index].fmapdeleteFlag = !data.selectFlag
      } else {
        this.selectedFeatures.splice(index, 1);
      }
    } else {
      data.fmapAddAction = data.fmapFeatureId.featureAddFlag ? true : '';
      data.fmapViewAction = data.fmapFeatureId.featureViewFlag ? true : '';
      data.fmapEditAction = data.fmapFeatureId.featureEditFlag ? true : '';
      data.fmapDeleteAction = data.fmapFeatureId.featureRemoveFlag ? true : '';
      data.fmapExportAction = data.fmapFeatureId.featureExportFlag ? true : '';
      data.fmapApproveAction = data.fmapFeatureId.featureApproveFlag ? true : '';
      this.selectedFeatures.push(data);
    }
  }

  updateFeatureListArray(element: any[], settings: boolean) {
    if (!settings) {
      element.forEach(data => {
        data.selectFlag = true;
        data.fmapAddAction = data.fmapFeatureId.featureAddFlag ? true : '';
        data.fmapViewAction = data.fmapFeatureId.featureViewFlag ? true : '';
        data.fmapEditAction = data.fmapFeatureId.featureEditFlag ? true : '';
        data.fmapDeleteAction = data.fmapFeatureId.featureRemoveFlag ? true : '';
        data.fmapExportAction = data.fmapFeatureId.featureExportFlag ? true : '';
        data.fmapApproveAction = data.fmapFeatureId.featureApproveFlag ? true : '';
        const index = this.selectedFeatures.findIndex(item => item.fmapFeatureId.featureId === data.fmapFeatureId.featureId);
        if (index !== -1) {
          if (this.selectedFeatures[index].fmapId > 0) {
            this.selectedFeatures[index].fmapdeleteFlag = false;
          } else {
            this.selectedFeatures.push(data);
          }
        } else {
          this.selectedFeatures.push(data);
        }
      })
    } else {
      element.forEach(data => {
        data.selectFlag = false;
        data.fmapAddAction = data.fmapFeatureId.featureAddFlag ? false : '';
        data.fmapViewAction = data.fmapFeatureId.featureViewFlag ? false : '';
        data.fmapEditAction = data.fmapFeatureId.featureEditFlag ? false : '';
        data.fmapDeleteAction = data.fmapFeatureId.featureRemoveFlag ? false : '';
        data.fmapExportAction = data.fmapFeatureId.featureExportFlag ? false : '';
        data.fmapApproveAction = data.fmapFeatureId.featureApproveFlag ? false : '';
        const index = this.selectedFeatures.findIndex(item => item.fmapFeatureId.featureId === data.fmapFeatureId.featureId);
        if (index > -1) {
          if (this.selectedFeatures[index].fmapId > 0) {
            this.selectedFeatures[index].fmapdeleteFlag = true;
          } else {
            this.selectedFeatures.splice(index, 1);
          }
        }
      });
    }
  }

  updateAction(data: any) {
    console.log(this.selectedFeatures);
    const index = this.selectedFeatures.findIndex(item => item.fmapId === data.fmapId && item.fmapFeatureId == data.fmapFeatureId);
    if (index > -1) {
      this.selectedFeatures[index] = data;
    }
  }

  logFormErrors() {
    for (const controlName in this.editUserRoleParams.controls) {
      if (this.editUserRoleParams.controls[controlName].errors) {
        console.log(`Validation errors in ${controlName}:`, this.editUserRoleParams.controls[controlName].errors);
      }
    }
  }

  updateUserRole() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    this.logFormErrors();
    if (this.editUserRoleParams.valid) {
      if (this.selectedFeatures.length < 1) {
        this.appService.createToast('At least one feature required', 'danger');
      } else {
        this.editUserRoleParams.patchValue({
          featureDetails: this.selectedFeatures
        });
        this.service.user_role_update(this.editUserRoleParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.isSubmit = false;
            this.appService.createToast('Role updated successfully', 'success');
            this.router.navigate(['/access-module/settings/users-role-list']);
          } else {
            this.isSubmit = false;
            this.appService.createToast('Role cant be updated, please contact administrator', 'danger');
          }
        });
      }
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
      this.isSubmit = false;
    }
  }
  
  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }
}
