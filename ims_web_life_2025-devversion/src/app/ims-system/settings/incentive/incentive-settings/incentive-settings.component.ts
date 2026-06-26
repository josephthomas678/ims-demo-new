import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
  selector: 'app-incentive-settings',
  templateUrl: './incentive-settings.component.html',
  styleUrls: ['./incentive-settings.component.css']
})
export class IncentiveSettingsComponent {

  @ViewChild('workingDaysModal') workingDaysModal!: ModalComponent;
  @ViewChild('incentiveSettingsModal') incentiveSettingsModal!: ModalComponent;
  @ViewChild('userSelectModal') userSelectModal!: ModalComponent;

  itemsLoad: boolean = false;
  companyList: any[] = [];
  branchList: any[] = [];
  isSubmit = false;
  incentiveList = [];
  userList: any[] = [];
  userRoleLevel: number = 1;
  selectedCompanyId: any
  selectedBranchId: any
  createEditWorkingDaysPage: boolean = false;
  isEdit: boolean = false;
  incentiveDepartments = [
    { 'indId': 1, 'indDep': 'Sales' },
    { 'indId': 2, 'indDep': 'Purchase' },
    { 'indId': 3, 'indDep': 'Accounts' },
    { 'indId': 4, 'indDep': 'Marketing' },
    { 'indId': 5, 'indDep': 'Driver' }
  ];
  filterIncentiveParams = {
    'companyId': '',
    'branchId': '',
    'incentiveName': '',
    'incentiveDepartment': 1
  }

  filterwkdParams = {
    'companyId': '',
    'branchId': '',
    'incWorkDaysYear': ""
  }
  incentiveCols = [
    { field: 'incentiveName', title: 'Name' },
    { field: 'incentiveCompany', title: 'Company' },
    { field: 'incentiveBranch', title: 'Branch' },
    { field: 'incentiveTypeName', title: 'Incentive Type' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ]


  constructor(private router: Router,
    private service: PostAuthService,
    public appService: AppService,
    public fb: FormBuilder,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    console.log("----this.userRoleLevel------",this.userRoleLevel)
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filterIncentiveParams = {
        'companyId': this.selectedCompanyId,
        'branchId': this.selectedBranchId,
        'incentiveName': '',
        'incentiveDepartment': 1
      }
      this.getCompanyDetails();
    } else {
      this.getCompanyDetails();
    }
    this.getUserList();

  }

  getCompanyDetails() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data.organisationCompanys;
        this.onBranchChange(this.filterIncentiveParams.companyId)
      }
    });
  }

  getUserList() {
    this.service.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
      }
    });
  }

  toggleincentiveSettings() {
    this.filterIncentiveParams = {
      'companyId': this.filterIncentiveParams.companyId,
      'branchId': this.filterIncentiveParams.branchId,
      'incentiveName': '',
      'incentiveDepartment': 1
    }
    this.incentiveSettingsModal.open();
    this.getFilteredIncentiveList()
  }

  onCompanyselect($event: any) {
    console.log("onCompanyselect", $event);

    this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
      if (rData.status == 'Success') {
        this.branchList = rData.data;
      }
    });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId == $event.branchId);
  }

  toggleIncentiveSchemeModal() {
    this.router.navigate(['access-module/settings/incentive-settings/createv2']);
  }

  toggleWorkingDaysModal() {
    this.router.navigate(['access-module/settings/incentive/leave-calender']);
  }



  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  getFilteredIncentiveList() {
    this.itemsLoad = true
    this.service.getFilteredIncentiveListV2(this.filterIncentiveParams).subscribe((rData) => {
      if (rData.status == "Success") {
        this.incentiveList = rData.data.map((incentive: any) => {
          return {
            ...incentive,
            incentiveName: incentive.incentiveName ? this.toCamelCase(incentive.incentiveName) : '',
            incentiveCompany: this.toCamelCase(incentive.incentiveCompany.companyName),
            incentiveBranch: incentive.incentiveBranch ? this.toCamelCase(incentive.incentiveBranch.branchName) : '',
            incentiveTypeName: incentive.incentiveType == 0 ? 'Company Wise' : incentive.incentiveType == 1 ? 'Branch Wise' : 'Individual Wise',
          };
        });

        this.itemsLoad = false;
      } else {
        this.itemsLoad = false;
      }
    });
  }




  toCamelCase(customerName: string): string {
    return customerName
      .toLowerCase()
      .split(' ')
      .map(customerName => customerName.charAt(0).toUpperCase() + customerName.slice(1))
      .join(' ');
  }

  navigateToEditIncentive(value: any) {
    const encryptedSalesId = CryptoJS.AES.encrypt(String(value.incentiveMasterId), environment.secret_key).toString();
    this.router.navigate(['/access-module/settings/incentive-settings/editv2'], { queryParams: { incentiveId: encryptedSalesId, incentiveType: value.incentiveType } });
  }


  navigateToDeleteIncentive(incentiveId: any) {

  }
  updateIncentive() {
    // this.service.updateIncentive({ "branchId": 3 }).subscribe((rData: any) => {

    // });
    this.service.updateIncentiveV2({ "companyId": 1, "branchId": 3 }).subscribe((rData: any) => {

    });
  }
updateDriverIncentive(){
  
}
}
import { AbstractControl, ValidationErrors } from '@angular/forms';

export function workDaysValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value <= 0 || value >= 31) {
    return { invalidDays: true };
  }
  return null;
}