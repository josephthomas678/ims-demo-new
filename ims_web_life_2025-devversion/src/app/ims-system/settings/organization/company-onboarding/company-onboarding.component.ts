import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-company-onboarding',
  templateUrl: './company-onboarding.component.html',
  styleUrls: ['./company-onboarding.component.css']
})
export class CompanyOnboardingComponent implements OnInit {

  @Input() organizationId: any;
  @Output() companySave = new EventEmitter<object>();
  createCompanyParams!: FormGroup;
  selectedTab: string = "address";
  companyLogoUrl: string | ArrayBuffer | null = "/assets/images/dummy.jpg";
  maxDate!: string;
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  hasLogo: boolean = false;
  showPassword = false;
  isLoading: boolean = true;
  isSubmit = false;
  isSubmitForm = false;

  constructor(
    public fb: FormBuilder,
    private authService: PostAuthService,
    public appService: AppService,
  ) {
    this.createCompanyParams = this.fb.group({
      companyOrgId: ['', [Validators.required]],
      companyName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      companyCountryCode: ['971'],
      companyWbCountryCode: ['971'],
      companyContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      companyWpNumber: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      companyType: ['', Validators.required],
      companyContactEmail: ['', [Validators.maxLength(100), Validators.email]],
      companyPassword: [''],
      companyCountry: ['', Validators.required],
      companyState: ['', Validators.required],
      companyCityId: ['', Validators.required],
      companyAddress: ['', [Validators.required, Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      companyEstablishedOn: [''],
      companyLicenseNumber: ['', [Validators.maxLength(20), Validators.pattern('[0-9]+')]],
      companyTaxNumber: ['', [Validators.maxLength(15), Validators.pattern('[0-9]+'), appService.companyTaxNumberValidator()]],
      companyCurrencyId: ['', Validators.required],
      companyLogo: [null, this.fileValidator.bind(this)],
      companyWebUrl: [''],
      companyFbUrl: [''],
      companyTwitterUrl: [''],
      companyLinkedinUrl: [''],
      companyPrimaryColor: ['#e66465'],
      companySecondaryColor: ['#103CEA'],
      co_deleteflag: ['0'],
      organisationdeleteFlag: [false]
    });
  }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const file = control.value;
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5 MB
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  async ngOnInit(): Promise<void> {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    this.getAllCurrency();
    this.getAllCountryList();
    this.createCompanyParams.patchValue({
      companyOrgId: this.organizationId
    });
  }

  getAllCurrency() {
    this.authService.get_all_currency().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.currencyList = rdata.data;
      }
      setTimeout(() => {
        this.isLoading = false;
      }, 600);
    });
  }

  onCurrencyChange(event: any) {
    if (event) {
      this.createCompanyParams.patchValue({
        companyCurrencyId: event,
      });
    }
  }

  getAllCountryList() {
    this.authService.get_all_country().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.countryList = rdata.data;
      }
    });
  }

  onCountryChange(countryId: string) {
    if (countryId) {
      this.authService.get_all_state(countryId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.stateList = rdata.data;
        }
      });
    } else {
      this.stateList = [];
    }
  }

  onStateChange(stateId: string) {
    if (stateId) {
      this.authService.get_all_city(stateId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.cityList = rdata.data;
        }
      });
    } else {
      this.cityList = [];
    }
  }

  onCityChange(event: any) {
    if (event) {
      this.createCompanyParams.patchValue({
        companyCityId: event,
      });
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.companyLogoUrl = reader.result;
        this.hasLogo = true;
      };
      reader.readAsDataURL(file);
      this.createCompanyParams.patchValue({
        companyLogo: file
      });
    }
  }

  toggleToPrevious() {
    Swal.fire({
      title: 'Are you sure?',
      text: "All saved data will be erased. Do you want to go back?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, go back!'
    }).then((result) => {
      if (result.isConfirmed) {
      }
    });
  }

  createCompany(): void {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.createCompanyParams.valid) {
      this.createCompanyParams.value.companyPrimaryColor = this.createCompanyParams.value.companyPrimaryColor.replace(
        "#",
        "0X"
      );
      this.createCompanyParams.value.companySecondaryColor = this.createCompanyParams.value.companySecondaryColor.replace(
        "#",
        "0X"
      );
      const formData = new FormData();
      for (const key in this.createCompanyParams.controls) {
        if (this.createCompanyParams.controls.hasOwnProperty(key)) {
          const value = this.createCompanyParams.get(key)?.value;
          if (key === "companyEstablishedOn" && (value === null || value === undefined || value.trim() === "")) {
            continue;
          }
          if (key === "companyLogo" && (value === null || value === undefined)) {
            continue;
          }
          formData.append(key, this.createCompanyParams.get(key)?.value);
        }
      }
      this.authService.staff_company_creation(formData).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Company Created Successfully', 'success');
          this.companySave.emit({ 'tab': 3, "companyId": rData.data });
        } else if (rData.statusCode === 1001) {
          this.isSubmit = false;
          this.appService.createToast('Email Id already taken', 'danger');
        } else if (rData.statusCode === 1008) {
          this.isSubmit = false;
          this.appService.createToast('Enter Required field', 'danger');
        }
      });
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
      this.isSubmit = false;
    }
  }
}
