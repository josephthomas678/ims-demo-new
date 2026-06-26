import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-update',
  templateUrl: './user-update.component.html',
  styleUrls: ['./user-update.component.css']
})

export class UserUpdateComponent implements OnInit {
  allincetivevalue: any[] = [];
  userId: any;
  isLoading: boolean = true;
  isSubmitForm: boolean = false;
  isSubmit: boolean = false;
  updateUserForm!: FormGroup;
  maxDate!: string;
  selectedincentive: any = null;
  userRoleList: any[] = [];
  selectedRole: any = null;
  settingsFeatures: any[] = [];
  inventoryFeatures: any[] = [];
  purchaseFeatures: any[] = [];
  salesFeatures: any[] = [];
  accountsFeatures: any[] = [];
  reportsFeatures: any[] = [];
  selectedFeatures: any[] = [];
  selectedIncentives: any[] = [];
  branchList: any[] = [];
  companyList: any = [];
  selectedCompanyList: any[] = [];
  selectedBranchList: any[] = [];
  IstrustedFlag: boolean = false;
  filterIncentiveParams = {
    'companyId': '',
    'branchId': '',
    'incentiveName': '',
    'incentiveDepartment': 1
  }
  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
    private route: ActivatedRoute,
    public appService: AppService,
  ) {
    this.maxDate = new Date().toISOString().split('T')[0];
    this.updateUserForm = this.fb.group({
      userId: ['', Validators.required],
      userName: ['', Validators.required],
      userDateofjoining: [''],
      useRoleId: [null, Validators.required],
      userRole: [null, Validators.required],
      userEmail: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      userPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      userPhoneCode: ['971'],
      userSalary: [''],
      userFeaturesMappings: [null],
      userAllowedCompanies: [null],
      userAllowedBranches: [null],
      userIncentives: [null],
      userStatusflag: [0],
      allSettings: [false],
      allPurchase: [false],
      allSales: [false],
      allAccounts: [false],
      allReports: [false],
      allInventory: [false],
      userIncentiveId: [null],
      userDepartment: ['', Validators.required],
      userIstrustedFlag: ['0', [Validators.required]],
      IstrustedFlag: ["0"],
      incentiveId: ['']
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['userId']), environment.secret_key);
      this.userId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.service.getFilteredIncentiveListV2(this.filterIncentiveParams).subscribe((rData: any) => {
      this.allincetivevalue = rData.data
    })
    this.service.get_all_user_role_list().subscribe((rData: any) => {
      this.userRoleList = rData.data;
      this.getUserDetails();
    })

  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  getUserDetails() {
    this.service.get_user_details_by_id({ userId: this.userId }).subscribe((rData: any) => {
      this.isLoading = false;
      if (rData.status !== "Success") {
        this.appService.createToast('User Details Not Found', 'error');
        return;
      }
      const {
        userId,
        userName,
        userDateofjoining,
        userRole: { roleId, roleLevelFlag },
        userRole,
        userSalary,
        userEmail,
        userPhone,
        userPhoneCode,
        userPassword,
        userFeaturesMappings,
        userAllowedCompanies,
        userAllowedBranches,
        userIncentives,
        userStatusflag,
        userIncentiveId,
        userDepartment,
        userIstrustedFlag
      } = rData.data;
      const trustedFlag = userIstrustedFlag ? "1" : "0";
      this.updateUserForm.patchValue({
        userId,
        userName,
        userDateofjoining,
        useRoleId: roleId,
        userRole,
        userSalary,
        userEmail,
        userPhone,
        userPhoneCode,
        userPassword,
        userFeaturesMappings,
        userAllowedCompanies: roleLevelFlag === 4 ? userAllowedCompanies : null,
        userAllowedBranches: roleLevelFlag === 5 ? userAllowedBranches : null,
        userIncentives,
        userStatusflag,
        userIncentiveId,
        userDepartment: String(userDepartment),
        incentiveId: userIncentiveId ? userIncentiveId.incentiveId : null,
        userIstrustedFlag,
        IstrustedFlag: trustedFlag
      });
      this.selectedRole = this.userRoleList.find((item: any) => roleId === item.roleId);
      if (roleLevelFlag === 4) {
        this.selectedCompanyList = userAllowedCompanies.map((company: any) => company.userCompanyMasterId);
      } else if (roleLevelFlag === 5) {
        this.selectedBranchList = userAllowedBranches.map((branch: any) => branch.userBranchMasterId);
        console.log(this.selectedBranchList)
      }
      if (userIncentives != null && userIncentives.length > 0) {
        this.selectedIncentives = userIncentives
          .filter((incentive: any) => incentive.userIncentiveDeleteFlag === false)
          .map((incentive: any) => incentive.userIncentiveMasterId);
        console.log(this.selectedIncentives)
      }
      this.getFeatureList();
    });
  }

  updateSelectedincentive(event: any) {
    this.updateUserForm.patchValue({
      userIncentiveId: event
    });
  }

  updateSelectedRole(event: any) {
    this.selectedRole = event;
    this.updateUserForm.patchValue({
      userRole: this.selectedRole
    });
    this.getFeatureList();
  }

  getFeatureList() {
    const initializeFeatureArrays = () => {
      this.settingsFeatures = [];
      this.inventoryFeatures = [];
      this.purchaseFeatures = [];
      this.salesFeatures = [];
      this.accountsFeatures = [];
      this.reportsFeatures = [];
    };
    const findFeatureMapping = (featureId: number) => {
      return this.updateUserForm.get('userFeaturesMappings')?.value.find((item: any) => item.userFeatureDetail.featureId === featureId);
    };
    const createTempFeature = (element: any, foundItem: any) => {
      return {
        userFeatureId: foundItem ? foundItem.userFeatureId : 0,
        userFeatureDetail: foundItem ? foundItem.userFeatureDetail : element.fmapFeatureId,
        userFeatureAddAction: foundItem ? foundItem.userFeatureAddAction : (element.fmapAddAction != null ? false : null),
        userFeatureViewAction: foundItem ? foundItem.userFeatureViewAction : (element.fmapViewAction != null ? false : null),
        userFeatureEditAction: foundItem ? foundItem.userFeatureEditAction : (element.fmapEditAction != null ? false : null),
        userFeatureDeleteAction: foundItem ? foundItem.userFeatureDeleteAction : (element.fmapDeleteAction != null ? false : null),
        userFeatureExportAction: foundItem ? foundItem.userFeatureExportAction : (element.fmapExportAction != null ? false : null),
        userFeatureApproveAction: foundItem ? foundItem.userFeatureApproveAction : (element.fmapApproveAction != null ? false : null),
        userFeatureDeleteFlag: foundItem ? foundItem.userFeatureDeleteFlag : false,
        selectFlag: foundItem ? true : false,
      };
    };
    const categorizeFeature = (feature: any) => {
      switch (feature.userFeatureDetail.featureCategory) {
        case 1: this.settingsFeatures.push(feature); break;
        case 2: this.inventoryFeatures.push(feature); break;
        case 3: this.purchaseFeatures.push(feature); break;
        case 4: this.salesFeatures.push(feature); break;
        case 5: this.accountsFeatures.push(feature); break;
        case 6: this.reportsFeatures.push(feature); break;
        default: console.warn('Unknown feature category:', feature.userFeatureDetail.featureCategory);
      }
    };
    initializeFeatureArrays();
    this.selectedFeatures = [];
    for (const element of this.selectedRole.featureDetails) {
      const foundItem = findFeatureMapping(element.fmapFeatureId.featureId);
      const temp = createTempFeature(element, foundItem);
      foundItem != undefined ? this.selectedFeatures.push(temp) : null;
      categorizeFeature(temp);
    }
    if (this.selectedRole.roleLevelFlag >= 3) {
      this.service.staff_company_list({ "organizationId": 1 }).subscribe((rData) => {
        if (rData.status === "Success") {
          this.companyList = rData.data;
          this.branchList = this.companyList.reduce((acc: any, company: any) => {
            return acc.concat(company.companyBranches);
          }, []);
        } else {
          this.appService.createToast('Company Details Not Found', 'error');
        }
      });
    }
  }

  onTrustedChange($event: any) {
    if ($event == 1) {
      this.updateUserForm.patchValue({
        userIstrustedFlag: true
      });
    } else {
      this.updateUserForm.patchValue({
        userIstrustedFlag: false
      });
    }
  }
  onIncentiveChange(event: any) {
    const incentives = this.updateUserForm.get('userIncentives')?.value || [];
    const selectedIncentiveIds = event; // Array of selected incentiveMasterId values
    const currentIncentiveIds = incentives.map((incentive: any) => incentive.userIncentiveID);

    console.log("1", selectedIncentiveIds)
    selectedIncentiveIds.forEach((eachItem: any) => {
      const incentiveIndex = incentives.findIndex((incentive: any) => incentive.userIncentiveMasterId.incentiveMasterId === eachItem.incentiveMasterId);
      const incentiveObj = this.allincetivevalue.find((item: any) => item.incentiveMasterId === eachItem.incentiveMasterId);

      if (incentiveIndex !== -1) {
        incentives[incentiveIndex].userIncentiveDeleteFlag = false;
      } else {
        incentives.push({
          userIncentiveMasterId: incentiveObj,
          userIncentiveDeleteFlag: false,
          userIncentiveId: null,
        });
      }
    });
    incentives.forEach((incentive: any, index: number) => {
      console.log("incentive1", incentive.userIncentiveMasterId.incentiveMasterId)
      let isInSelected = selectedIncentiveIds.some((item: any) => item.incentiveMasterId === incentive.userIncentiveMasterId.incentiveMasterId);
      console.log("incentive2", isInSelected);
      if (!isInSelected) {
        if (incentive.userIncentiveID) {
          incentives[index].userIncentiveDeleteFlag = true;
        } else {
          incentives.splice(index, 1);
        }
      }
    });
    console.log("incentive2", incentives);

    this.updateUserForm.patchValue({
      userIncentives: incentives.length > 0 ? incentives : null,
    });

    // Update selectedIncentives for UI consistency
    // this.selectedIncentives = currentIncentiveIds;
  }
  compareWith(item1: any, item2: any): boolean {
    return item1 && item2 ? item1.incentiveMasterId === item2.incentiveMasterId : item1 === item2;
  }

  changeCompany(event: any, addRemove: number) {
    const userAllowedCompanies = this.updateUserForm.get("userAllowedCompanies")?.value || [];
    const companyId = event.companyId || event.value.companyId;
    const companyIndex = userAllowedCompanies.findIndex((data: any) => data.userCompanyMasterId.companyId === companyId);
    if (addRemove === 1) {
      this.selectedCompanyList.push({ userCompanyMasterId: event });
      if (companyIndex !== -1) {
        userAllowedCompanies[companyIndex].userCompanyDeleteFlag = false;
      } else {
        userAllowedCompanies.push({
          userCompanyMasterId: event,
          userCompanyDeleteFlag: false,
          userCompanyId: null
        });
        this.updateUserForm.patchValue({ userAllowedCompanies });
      }
    } else {
      const selectedCompanyIndex = this.selectedCompanyList.findIndex((item: any) => item.companyId === companyId);
      if (selectedCompanyIndex !== -1) {
        this.selectedCompanyList.splice(selectedCompanyIndex, 1);
      }
      if (companyIndex !== -1) {
        const company = userAllowedCompanies[companyIndex];
        if (company.userCompanyId !== null) {
          company.userCompanyDeleteFlag = true;
        } else {
          userAllowedCompanies.splice(companyIndex, 1);
          this.updateUserForm.patchValue({ userAllowedCompanies });
        }
      }
    }
  }

  changeBranch(event: any, addRemove: number) {
    const userAllowedBranches = this.updateUserForm.get("userAllowedBranches")?.value || [];
    const branchId = event.branchId || event.value.branchId;
    const branchIndex = userAllowedBranches.findIndex((data: any) => data.userBranchMasterId.branchId === branchId);
    if (addRemove === 1) {
      this.selectedBranchList.push({ userBranchMasterId: event });
      if (branchIndex !== -1) {
        userAllowedBranches[branchIndex].userBranchDeleteFlag = false;
      } else {
        userAllowedBranches.push({
          userBranchMasterId: event,
          userBranchDeleteFlag: false,
          userBranchId: null
        });
        this.updateUserForm.patchValue({ userAllowedBranches });
      }
    } else {
      const selectedBranchIndex = this.selectedBranchList.findIndex((item: any) => item.branchId === branchId);
      if (selectedBranchIndex !== -1) {
        this.selectedCompanyList.splice(selectedBranchIndex, 1);
      }
      if (branchIndex !== -1) {
        const branch = userAllowedBranches[branchIndex];
        if (branch.userBranchId !== null) {
          branch.userBranchDeleteFlag = true;
        } else {
          userAllowedBranches.splice(branchIndex, 1);
          this.updateUserForm.patchValue({ userAllowedBranches });
        }
      }
    }
  }

  compareCompanies(c1: any, c2: any): boolean {
    return c1 && c2 ? c1.companyId === c2.userCompanyMasterId.companyId : c1 === c2;
  }

  updateSelectedList(element: any) {
    let removeIndex = this.selectedFeatures.findIndex((item: any) => item.userFeatureDetail.featureId == element.userFeatureDetail.featureId);
    if (!element.selectFlag) {
      element.userFeatureAddAction = element.userFeatureAddAction != null ? false : null;
      element.userFeatureViewAction = element.userFeatureViewAction != null ? false : null;
      element.userFeatureEditAction = element.userFeatureEditAction != null ? false : null;
      element.userFeatureDeleteAction = element.userFeatureDeleteAction != null ? false : null;
      element.userFeatureExportAction = element.userFeatureExportAction != null ? false : null;
      element.userFeatureApproveAction = element.userFeatureApproveAction != null ? false : null;
      if (element.userFeatureId > 0) {
        this.selectedFeatures[removeIndex].userFeatureDeleteFlag = true;
      } else {
        this.selectedFeatures.splice(removeIndex, 1);
      }
    } else {
      element.userFeatureAddAction = element.userFeatureAddAction != null ? true : null;
      element.userFeatureViewAction = element.userFeatureViewAction != null ? true : null;
      element.userFeatureEditAction = element.userFeatureEditAction != null ? true : null;
      element.userFeatureDeleteAction = element.userFeatureDeleteAction != null ? true : null;
      element.userFeatureExportAction = element.userFeatureExportAction != null ? true : null;
      element.userFeatureApproveAction = element.userFeatureApproveAction != null ? true : null;
      if (element.userFeatureId > 0) {
        this.selectedFeatures[removeIndex].userFeatureDeleteFlag = false;
      } else {
        this.selectedFeatures.push(element);
      }
    }
  }

  updateUser() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.updateUserForm.valid) {
      if (this.selectedFeatures.length < 1) {
        this.isSubmit = false;
        this.appService.createToast('At least one feature required', 'danger');
      } else {
        this.updateUserForm.patchValue({
          userFeaturesMappings: this.selectedFeatures
        });
        this.service.update_user_details(this.updateUserForm.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.isSubmit = false;
            this.appService.createToast('User updated successfully', 'success');
            this.router.navigate(['/access-module/settings/users-list']);
          } else {
            this.isSubmit = false;
            this.appService.createToast('User cant be updated, please contact administrator', 'danger');
          }
        });
      }
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
      this.isSubmit = false;
    }
  }

  onDiscard() {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this User Update?',
      text: "The changes may not be saved and redirect to user list. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'PROCEED',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      }
    }).then((result) => {
      if (result.value) {
        this.router.navigate(['/access-module/settings/users-list']);
      }
    })
  }
}
