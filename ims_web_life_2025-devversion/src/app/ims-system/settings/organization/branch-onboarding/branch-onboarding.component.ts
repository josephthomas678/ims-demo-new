import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-branch-onboarding',
  templateUrl: './branch-onboarding.component.html',
  styleUrls: ['./branch-onboarding.component.css']
})
export class BranchOnboardingComponent implements OnInit {

  @Input() companyId: any;
  createBranchParams!: FormGroup;
  selectedTab: string = "address";
  maxDate!: string;
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  isLoading: boolean = true;
  isSubmit: boolean = false;
  isSubmitForm: boolean = false;

  constructor(
    public fb: FormBuilder,
    private authService: PostAuthService,
    private router: Router,
    public appService: AppService,
  ) {
    this.createBranchParams = this.fb.group({
      branchCompanyId: ['', [Validators.required]],
      branchName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      branchCountryCode: ['971'],
      branchWbCountryCode: ['971'],
      branchPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      branchWhatsapp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      branchEmail: ['', [Validators.maxLength(100), Validators.email]],
      branchCurrency: [Object],
      branchCurrencyId: ['', Validators.required],
      branchTradeLicense: ['', [Validators.maxLength(20)]],
      branchCountry: ['', Validators.required],
      branchState: ['', Validators.required],
      branchCityId: ['', Validators.required],
      branchAddress: ['', [Validators.required, Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      branchWebsite: [''],
      branchIsleStart: [''],
      branchIsleEnd: [''],
      branchRackStart: [''],
      branchRackEnd: [''],
      branchOpenTime: [''],
      branchCloseTime: [''],
      branchdeleteFlag: [false]
    });
  }

  ngOnInit(): void {
    this.getAllCurrency();
    this.getAllCountryList();
    this.createBranchParams.patchValue({
      branchCompanyId: this.companyId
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
    console.log(event);
    if (event) {
      this.createBranchParams.patchValue({
        branchCurrencyId: event,
        branchCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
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
      this.createBranchParams.patchValue({
        branchCityId: event,
      });
    }
  }

  createBranch() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    if (this.createBranchParams.valid) {
      this.authService.staff_branch_creation(this.createBranchParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          console.log('Return Values:', rData);
          this.appService.createToast('Branch Created Successfully', 'success');
          this.router.navigate(['/access-module/user-dash']);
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
