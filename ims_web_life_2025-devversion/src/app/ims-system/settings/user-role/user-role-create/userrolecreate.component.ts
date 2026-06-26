import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-userrolecreate',
  templateUrl: './userrolecreate.component.html',
  styleUrls: ['./userrolecreate.component.css']
})
export class UserrolecreateComponent implements OnInit {

  createUserRoleParams!: FormGroup;
  isSubmitForm = false;
  isSubmit: boolean = false;
  isLoading: boolean = false;
  settingsFeatures: any[] = [];
  inventoryFeatures: any[] = [];
  purchaseFeatures: any[] = [];
  salesFeatures: any[] = [];
  accountsFeatures: any[] = [];
  reportsFeatures: any[] = [];
  selectedFeatures: any[] = [];
  selectedFeaturesMap = new Map<string, any>();

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
    public appService: AppService,
  ) {
    this.createUserRoleParams = this.fb.group({
      roleName: ['', [Validators.required]],
      roleDescription: [''],
      roleDiscount: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
      roleLevelFlag: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      featureLevelFlag: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
      featureDetails: [[]],
      allSettings: [false],
      allPurchase: [false],
      allSales: [false],
      allAccounts: [false],
      allReports: [false],
      allInventory: [false],
    });
  }

  ngOnInit() {
  }

  onAccessLevelChange() {
    this.isLoading = true;
    (['settingsFeatures', 'inventoryFeatures', 'purchaseFeatures', 'salesFeatures', 'accountsFeatures', 'reportsFeatures'] as const).forEach(arr => {
      (this as any)[arr] = [];
    });
    const accessLevel = this.createUserRoleParams.get('featureLevelFlag')?.value as number | undefined;
    if (!accessLevel || accessLevel < 1) {
      this.appService.createToast('Invalid access level', 'danger');
      this.isLoading = false;
      return;
    }
    const roleLevelMap: { [key: number]: number } = {
      1: 1,
      2: 3,
      3: 4,
      4: 5
    };
    const tempData = roleLevelMap[accessLevel] || 5;
    this.createUserRoleParams.patchValue({ roleLevelFlag: tempData });
    this.service.get_all_access_level(accessLevel).subscribe({
      next: (rData: any) => {
        if (rData.status === "Success") {
          const featureCategories: { [key: number]: string } = {
            1: 'settingsFeatures',
            2: 'inventoryFeatures',
            3: 'purchaseFeatures',
            4: 'salesFeatures',
            5: 'accountsFeatures',
            6: 'reportsFeatures'
          };
          rData.data.forEach((element: any) => {
            const temp = {
              "fmapFeatureId": element,
              "featureId": element.featureId,
              "fmapAddAction": element.featureAddFlag ? element.addAction = false : '',
              "fmapViewAction": element.featureViewFlag ? element.viewAction = false : '',
              "fmapEditAction": element.featureEditFlag ? element.editAction = false : '',
              "fmapDeleteAction": element.featureRemoveFlag ? element.deleteAction = false : '',
              "fmapExportAction": element.featureExportFlag ? element.exportAction = false : '',
              "fmapApproveAction": element.featureApproveFlag ? element.approveAction = false : '',
              "selectFlag": false
            };
            const category = featureCategories[element.featureCategory];
            if (category) {
              (this as any)[category].push(temp);
            } else {
              console.warn('Unknown feature category:', element.featureCategory);
            }
          });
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

  checkboxChanged(featureId: number, actionName: string, event: any) {
  }

  navigateToUserRoleList() {
    this.router.navigate(['/access-module/settings/users-role-list']);
  }

  updateFeatureList(data: any) {
    data.selectFlag = !data.selectFlag;
    this.updateSelectedGroup(data);
  }

  updateSelectedGroup(data: any) {
    const index = this.selectedFeatures.findIndex(item => item.featureId === data.featureId);
    if (index !== -1) {
      data.fmapAddAction = data.fmapFeatureId.featureAddFlag ? false : '';
      data.fmapViewAction = data.fmapFeatureId.featureViewFlag ? false : '';
      data.fmapEditAction = data.fmapFeatureId.featureEditFlag ? false : '';
      data.fmapDeleteAction = data.fmapFeatureId.featureRemoveFlag ? false : '';
      data.fmapExportAction = data.fmapFeatureId.featureExportFlag ? false : '';
      data.fmapApproveAction = data.fmapFeatureId.featureApproveFlag ? false : '';
      this.selectedFeatures.splice(index, 1);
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
        const index = this.selectedFeatures.findIndex(item => item.featureId === data.featureId);
        if (index == -1) {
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
        const index = this.selectedFeatures.findIndex(item => item.featureId === data.featureId);
        if (index == -1) {
          this.selectedFeatures.splice(index, 1);
        }
      });
    }
  }

  createUserRole() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.createUserRoleParams.valid) {
      if (this.selectedFeatures.length < 1) {
        this.isSubmit = false;
        this.appService.createToast('At least one feature required', 'danger');
      } else {
        this.createUserRoleParams.patchValue({
          featureDetails: this.selectedFeatures
        });
        this.service.user_role_creation(this.createUserRoleParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.isSubmit = false;
            this.appService.createToast('Role saved successfully', 'success');
            this.router.navigate(['/access-module/settings/users-role-list']);
          } else {
            this.isSubmit = false;
            this.appService.createToast('Role cant be created, please contact administrator', 'danger');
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
