import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-create',
  templateUrl: './user-create.component.html',
  styleUrls: ['./user-create.component.css']
})

export class UserCreateComponent implements OnInit {

  allincetivevalue: any[] = [];
  isLoading: boolean = true;
  isSubmitForm: boolean = false;
  isSubmit: boolean = false;
  createUserForm!: FormGroup;
  maxDate!: string;
  userRoleList: any[] = [];
  selectedRole: any = null;
  settingsFeatures: any[] = [];
  inventoryFeatures: any[] = [];
  purchaseFeatures: any[] = [];
  salesFeatures: any[] = [];
  accountsFeatures: any[] = [];
  reportsFeatures: any[] = [];
  selectedFeatures: any[] = [];
  branchList: any[] = [];
  companyList: any[] = [];
  selectedCompanyList: any[] = [];
  selectedBranchList: any[] = [];

  countryCodes = [
    { value: '93', label: '+93' },
    { value: '355', label: '+355' },
    { value: '213', label: '+213' },
    { value: '376', label: '+376' },
    { value: '244', label: '+244' },
    { value: '54', label: '+54' },
    { value: '374', label: '+374' },
    { value: '61', label: '+61' },
    { value: '43', label: '+43' },
    { value: '994', label: '+994' },
    { value: '1242', label: '+1-242' },
    { value: '973', label: '+973' },
    { value: '880', label: '+880' },
    { value: '1246', label: '+1-246' },
    { value: '375', label: '+375' },
    { value: '32', label: '+32' },
    { value: '501', label: '+501' },
    { value: '229', label: '+229' },
    { value: '975', label: '+975' },
    { value: '591', label: '+591' },
    { value: '387', label: '+387' },
    { value: '267', label: '+267' },
    { value: '55', label: '+55' },
    { value: '673', label: '+673' },
    { value: '359', label: '+359' },
    { value: '226', label: '+226' },
    { value: '257', label: '+257' },
    { value: '855', label: '+855' },
    { value: '237', label: '+237' },
    { value: '1', label: '+1' },
    { value: '56', label: '+56' },
    { value: '86', label: '+86' },
    { value: '57', label: '+57' },
    { value: '269', label: '+269' },
    { value: '506', label: '+506' },
    { value: '385', label: '+385' },
    { value: '53', label: '+53' },
    { value: '357', label: '+357' },
    { value: '420', label: '+420' },
    { value: '45', label: '+45' },
    { value: '253', label: '+253' },
    { value: '1809', label: '+1-809' },
    { value: '593', label: '+593' },
    { value: '20', label: '+20' },
    { value: '503', label: '+503' },
    { value: '372', label: '+372' },
    { value: '251', label: '+251' },
    { value: '679', label: '+679' },
    { value: '358', label: '+358' },
    { value: '33', label: '+33' },
    { value: '995', label: '+995' },
    { value: '49', label: '+49' },
    { value: '233', label: '+233' },
    { value: '30', label: '+30' },
    { value: '502', label: '+502' },
    { value: '504', label: '+504' },
    { value: '852', label: '+852' },
    { value: '36', label: '+36' },
    { value: '354', label: '+354' },
    { value: '91', label: '+91' },
    { value: '62', label: '+62' },
    { value: '98', label: '+98' },
    { value: '964', label: '+964' },
    { value: '353', label: '+353' },
    { value: '972', label: '+972' },
    { value: '39', label: '+39' },
    { value: '1876', label: '+1-876' },
    { value: '81', label: '+81' },
    { value: '962', label: '+962' },
    { value: '7', label: '+7' },
    { value: '254', label: '+254' },
    { value: '965', label: '+965' },
    { value: '996', label: '+996' },
    { value: '856', label: '+856' },
    { value: '371', label: '+371' },
    { value: '961', label: '+961' },
    { value: '266', label: '+266' },
    { value: '231', label: '+231' },
    { value: '218', label: '+218' },
    { value: '370', label: '+370' },
    { value: '352', label: '+352' },
    { value: '853', label: '+853' },
    { value: '261', label: '+261' },
    { value: '265', label: '+265' },
    { value: '60', label: '+60' },
    { value: '960', label: '+960' },
    { value: '223', label: '+223' },
    { value: '356', label: '+356' },
    { value: '222', label: '+222' },
    { value: '230', label: '+230' },
    { value: '52', label: '+52' },
    { value: '373', label: '+373' },
    { value: '377', label: '+377' },
    { value: '976', label: '+976' },
    { value: '382', label: '+382' },
    { value: '212', label: '+212' },
    { value: '258', label: '+258' },
    { value: '95', label: '+95' },
    { value: '264', label: '+264' },
    { value: '977', label: '+977' },
    { value: '31', label: '+31' },
    { value: '64', label: '+64' },
    { value: '505', label: '+505' },
    { value: '227', label: '+227' },
    { value: '234', label: '+234' },
    { value: '850', label: '+850' },
    { value: '389', label: '+389' },
    { value: '47', label: '+47' },
    { value: '968', label: '+968' },
    { value: '92', label: '+92' },
    { value: '507', label: '+507' },
    { value: '675', label: '+675' },
    { value: '595', label: '+595' },
    { value: '51', label: '+51' },
    { value: '63', label: '+63' },
    { value: '48', label: '+48' },
    { value: '351', label: '+351' },
    { value: '974', label: '+974' },
    { value: '40', label: '+40' },
    { value: '250', label: '+250' },
    { value: '966', label: '+966' },
    { value: '221', label: '+221' },
    { value: '381', label: '+381' },
    { value: '248', label: '+248' },
    { value: '65', label: '+65' },
    { value: '421', label: '+421' },
    { value: '386', label: '+386' },
    { value: '27', label: '+27' },
    { value: '82', label: '+82' },
    { value: '34', label: '+34' },
    { value: '94', label: '+94' },
    { value: '249', label: '+249' },
    { value: '46', label: '+46' },
    { value: '41', label: '+41' },
    { value: '963', label: '+963' },
    { value: '886', label: '+886' },
    { value: '992', label: '+992' },
    { value: '255', label: '+255' },
    { value: '66', label: '+66' },
    { value: '216', label: '+216' },
    { value: '90', label: '+90' },
    { value: '993', label: '+993' },
    { value: '256', label: '+256' },
    { value: '380', label: '+380' },
    { value: '971', label: '+971' },
    { value: '44', label: '+44' },
    { value: '598', label: '+598' },
    { value: '998', label: '+998' },
    { value: '379', label: '+379' },
    { value: '58', label: '+58' },
    { value: '84', label: '+84' },
    { value: '967', label: '+967' },
    { value: '260', label: '+260' },
    { value: '263', label: '+263' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService,
    private router: Router,
  ) {
    this.createUserForm = this.fb.group({
      userName: ['', Validators.required],
      userDateofjoining: [''],
      useRoleId: [null, Validators.required],
      userRole: [null, Validators.required],
      userEmail: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      userPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(1)]],
      userPhoneCode: ['971'],
      userPassword: ['', [Validators.required, Validators.maxLength(30), Validators.minLength(5)]],
      userSalary: [''],
      userDepartment: ['', [Validators.required]],
      userIstrustedFlag: [false, [Validators.required]],
      IstrustedFlag: ["0"],
      userIncentiveId: [null],
      userFeaturesMappings: [null],
      userAllowedCompanies: [null],
      userAllowedBranches: [null],
      allSettings: [false],
      allPurchase: [false],
      allSales: [false],
      allAccounts: [false],
      allReports: [false],
      allInventory: [false],
    });
  }

  ngOnInit(): void {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    this.service.get_all_user_role_list().subscribe((rData: any) => {
      this.userRoleList = rData.data;
      setTimeout(() => {
        this.isLoading = false;
      }, 600);
    });
    this.service.get_all_incentivevalue().subscribe((rData: any) => {
      this.allincetivevalue = rData.data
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

  getMaxLength(): number {
    const countryCode = this.createUserForm.get('userPhoneCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  limitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.getMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
  }

  onTrustedChange($event: any) {
    if ($event == 1) {
      this.createUserForm.patchValue({
        userIstrustedFlag: true
      });
    } else {
      this.createUserForm.patchValue({
        userIstrustedFlag: false
      });
    }
  }

  updateSelectedRole(event: any) {
    this.selectedRole = event;
    this.selectedBranchList = [];
    this.selectedCompanyList = [];
    this.createUserForm.patchValue({
      userRole: this.selectedRole
    });
    this.getFeatureList();
  }

  getFeatureList() {
    this.settingsFeatures = [];
    this.inventoryFeatures = [];
    this.purchaseFeatures = [];
    this.salesFeatures = [];
    this.accountsFeatures = [];
    this.reportsFeatures = [];
    for (const element of this.selectedRole.featureDetails) {
      let temp = {
        userFeatureDetail: element.fmapFeatureId,
        userFeatureAddAction: element.fmapAddAction,
        userFeatureViewAction: element.fmapViewAction,
        userFeatureEditAction: element.fmapEditAction,
        userFeatureDeleteAction: element.fmapDeleteAction,
        userFeatureExportAction: element.fmapExportAction,
        userFeatureApproveAction: element.fmapApproveAction,
        userFeatureDeleteFlag: false,
        selectFlag: true,
      };
      this, this.selectedFeatures.push(temp);
      switch (element.fmapFeatureId.featureCategory) {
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
    if (this.selectedRole.roleLevelFlag >= 3) {
      this.service.staff_company_list({ "organizationId": 1 }).subscribe((rData) => {
        if (rData.status == "Success") {
          this.companyList = rData.data;
          this.branchList = this.companyList.reduce((acc, company) => {
            return acc.concat(company.companyBranches);
          }, []);
        } else {
          this.appService.createToast('Company Details Not Found', 'error');
        }
      });
    }
  }

  changeCompany(event: any, addRemove: number) {
    if (addRemove == 1) {
      this.selectedCompanyList.push({ "userCompanyMasterId": event });
    } else {
      let removeIndex = this.selectedCompanyList.findIndex((item: any) => item.companyId == event.value.companyId);
      this.selectedCompanyList.splice(removeIndex, 1);
    }
  }

  changeBranch(event: any, addRemove: number) {
    if (addRemove == 1) {
      this.selectedBranchList.push({ "userBranchMasterId": event });
    } else {
      let removeIndex = this.selectedBranchList.findIndex((item: any) => item.companyId == event.value.companyId);
      this.selectedBranchList.splice(removeIndex, 1);
    }
  }

  updateSelectedList(element: any) {
    if (!element.selectFlag) {
      element.userFeatureAddAction = element.userFeatureAddAction != null ? false : null;
      element.userFeatureViewAction = element.userFeatureViewAction != null ? false : null;
      element.userFeatureEditAction = element.userFeatureEditAction != null ? false : null;
      element.userFeatureDeleteAction = element.userFeatureDeleteAction != null ? false : null;
      element.userFeatureExportAction = element.userFeatureExportAction != null ? false : null;
      element.userFeatureApproveAction = element.userFeatureApproveAction != null ? false : null;
      let removeIndex = this.selectedFeatures.findIndex((item: any) => item.userFeatureDetail.featureId == element.userFeatureDetail.featureId);
      this.selectedFeatures.splice(removeIndex, 1);
    } else {
      element.userFeatureAddAction = element.userFeatureAddAction != null ? true : null;
      element.userFeatureViewAction = element.userFeatureViewAction != null ? true : null;
      element.userFeatureEditAction = element.userFeatureEditAction != null ? true : null;
      element.userFeatureDeleteAction = element.userFeatureDeleteAction != null ? true : null;
      element.userFeatureExportAction = element.userFeatureExportAction != null ? true : null;
      element.userFeatureApproveAction = element.userFeatureApproveAction != null ? true : null;
      this.selectedFeatures.push(element);
    }
  }

  updateSelectedincentive(event: any) {
    console.log(event);
    this.createUserForm.patchValue({
      userIncentiveId: event
    });
  }

  createUser() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.createUserForm.valid) {
      if (this.selectedFeatures.length < 1) {
        this.isSubmit = false;
        this.appService.createToast('At least one feature required', 'danger');
      } else {
        if (this.selectedRole.roleLevelFlag == 4 && this.selectedCompanyList.length < 1) {
          this.isSubmit = false;
          this.appService.createToast('At least one company required', 'danger');
        } else if (this.selectedRole.roleLevelFlag == 5 && this.selectedBranchList.length < 1) {
          this.isSubmit = false;
          this.appService.createToast('At least one branch required', 'danger');
        } else {
          this.createUserForm.patchValue({
            userFeaturesMappings: this.selectedFeatures,
            userAllowedCompanies: this.selectedRole.roleLevelFlag == 4 ? this.selectedCompanyList : null,
            userAllowedBranches: this.selectedRole.roleLevelFlag == 5 ? this.selectedBranchList : null,
          });
          this.service.user_creation(this.createUserForm.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
              this.isSubmit = false;
              this.appService.createToast('Role saved successfully', 'success');
              this.router.navigate(['/access-module/settings/users-list']);
            } else if (rData.status === 400) {
              this.isSubmit = false;
              this.appService.createToast('Role cant be created, please contact administrator', 'danger');
            } else if (rData.status === 500) {
              this.isSubmit = false;
              this.appService.createToast('Role cant be created, please contact administrator', 'danger');
            } else {
              this.isSubmit = false;
              this.appService.createToast('Role cant be created, please contact administrator', 'danger');
            }
          });
        }
      }
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
      this.isSubmit = false;
    }
  }

  onDiscard() {
    Swal.fire({
      icon: 'warning',
      title: 'Discard this User Create?',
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
