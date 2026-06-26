import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import { AppService } from 'src/app/service/app.service';
import { log } from 'node:console';

@Component({
  selector: 'app-branch-edit',
  templateUrl: './branch-edit.component.html',
  styleUrls: ['./branch-edit.component.css']
})
export class BranchEditComponent implements OnInit {

  @ViewChild('scrollableDiv') scrollableDiv!: ElementRef;
  editBranchParams!: FormGroup;
  aisleBranchParams!: FormGroup;
  isSubmitForm = false;
  selectedTab: string = "address";
  maxDate!: string;
  branchId!: any;
  isSubmit = false;
  isLoading: boolean = true;
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  isisleSubmitForm: boolean = false;
  aisleList: any = [];
  constructor(
    public fb: FormBuilder,
    private route: ActivatedRoute,
    private authService: PostAuthService,
    private router: Router,
    public appService: AppService,
  ) {
    this.editBranchParams = this.fb.group({
      branchId: ['', [Validators.required]],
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
      binLocations: this.fb.array([]),
      branchdeleteFlag: [false],
      branchcashallowedFlag: [false],
      branchMaxCashPendingLimit: [0],
      branchMaxDraftDays: [2],
      branchOpeningTime: [''],
      branchClosingTime: [''],
      branchStatus: [true]
    });

    this.aisleBranchParams = this.fb.group({
      branchBinconfigIsleName: [''],
      branchBinconfigStartNumber: [''],
      branchBinconfigEndNumber: [''],
    });

  }

  ngOnInit(): void {
    this.getAllCurrency();
    this.getAllCountryList();
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['branchId']), environment.secret_key);
      this.branchId = bytes.toString(CryptoJS.enc.Utf8);
      this.getBranchDetails(this.branchId)
    });

  }
  getAllCurrency() {
    this.authService.get_all_currency().subscribe((rData) => {
      if (rData.status == "Success") {
        this.currencyList = rData.data;
      }
    });
  }

  onCurrencyChange(event: any) {
    console.log(event);
    if (event) {
      this.editBranchParams.patchValue({
        branchCurrencyId: event,
        branchCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
      });
    }
  }

  getAllCountryList() {
    this.authService.get_all_country().subscribe((rData) => {
      if (rData.status == "Success") {
        this.countryList = rData.data;
      }
    });
  }

  onCountryChange(countryId: string) {
    if (countryId) {
      this.authService.get_all_state(countryId).subscribe((rData) => {
        if (rData.status === 'Success') {
          this.stateList = rData.data;
        }
      });
    } else {
      this.stateList = [];
    }
  }

  onStateChange(stateId: string) {
    if (stateId) {
      this.authService.get_all_city(stateId).subscribe((rData) => {
        if (rData.status === 'Success') {
          this.cityList = rData.data;
        }
      });
    } else {
      this.cityList = [];
    }
  }

  onCityChange(event: any) {
    console.log(event);
    if (event) {
      this.editBranchParams.patchValue({
        branchCityId: event,
        branchCity: event
      });
    }
  }

  getBranchDetails(branchId: any) {
    this.authService.get_branch_details_by_id({ "branchId": branchId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.onCountryChange(rData.data.branchCity.cityState.stateCountry.countryId);
        this.onStateChange(rData.data.branchCity.cityState.stateId);
        this.editBranchParams.patchValue({
          branchId: rData.data.branchId,
          branchName: rData.data.branchName,
          branchCompanyId: rData.data.branchCompany.companyId,
          branchPhone: rData.data.branchPhone,
          branchWhatsapp: rData.data.branchWhatsapp,
          branchCountryCode: rData.data.branchCountryCode,
          branchWbCountryCode: rData.data.branchWbCountryCode,
          branchEmail: rData.data.branchEmail,
          branchCurrencyId: rData.data.branchCurrency.currencyId,
          branchCountry: rData.data.branchCity.cityState.stateCountry.countryName,
          branchState: rData.data.branchCity.cityState.stateName,
          branchCity: rData.data.branchCity,
          branchAddress: rData.data.branchAddress,
          branchTradeLicense: rData.data.branchTradeLicense,
          branchPincode: rData.data.branchPincode,
          branchWebsite: rData.data.branchWebsite,
          branchCityId: rData.data.branchCity.cityId,
          branchMaxCashPendingLimit:  rData.data.branchMaxCashPendingLimit,
          branchMaxDraftDays:  rData.data.branchMaxDraftDays,
          branchcashallowedFlag:  rData.data.branchcashallowedFlag,
          branchStatus: rData.data.branchStatus
          
        });
        rData.data.binLocations.forEach((item: {
          branchBinconfigUpdatedOn: any;
          branchBinconfigdeleteFlag: any;
          branchBinconfigUpdatedBy: any;
          branchBinconfigCreatedOn: any;
          branchBinconfigCreatedBy: any;
          branchBinconfigId: any;
          branchBinconfigIsleName: any;
          branchBinconfigStartNumber: any;
          branchBinconfigEndNumber: any
        }) => {
          this.binLocations.push(this.fb.group({
            branchBinconfigIsleName: [item.branchBinconfigIsleName],
            branchBinconfigStartNumber: [item.branchBinconfigStartNumber],
            branchBinconfigEndNumber: [item.branchBinconfigEndNumber],
            branchBinconfigId: [item.branchBinconfigId],
            branchBinconfigCreatedBy: [item.branchBinconfigCreatedBy],
            branchBinconfigCreatedOn: [item.branchBinconfigCreatedOn],
            branchBinconfigUpdatedBy: [item.branchBinconfigUpdatedBy],
            branchBinconfigUpdatedOn: [item.branchBinconfigUpdatedOn],
            branchBinconfigdeleteFlag: [item.branchBinconfigdeleteFlag]

          }));

        });
        this.isLoading = !this.isLoading;

      }
    });
  }
  updateBranch() {
    this.isSubmitForm = true;
    if (this.editBranchParams.valid) {
      this.authService.branchUpdate(this.editBranchParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Branch Updated Successfully', 'success');
          this.router.navigate(['/access-module/settings/organization-settings/2']);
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
    }

  }

  onStatusToggle(event: any) {
  const isChecked = (event.target as HTMLInputElement).checked;
  const branchStatus = isChecked;

  if (!branchStatus) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Change the current status of the branch?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes'
    }).then((result) => {
      if (result.isConfirmed) {
        this.editBranchParams.get('branchStatus')?.setValue(branchStatus);
        this.appService.createToast('Status changed to inactive', 'success');
      } else {
        event.target.checked = !isChecked; 
      }
    });
  } else {
    this.editBranchParams.get('branchStatus')?.setValue(branchStatus);
    this.appService.createToast('Status changed to active', 'success');
  }
}


  onBack() {
    this.router.navigate(['/access-module/settings/organization-settings/2']);
  }


  reset_form() {
    this.isisleSubmitForm = false;

    this.aisleBranchParams = this.fb.group({
      branchBinconfigIsleName: [''],
      branchBinconfigStartNumber: [''],
      branchBinconfigEndNumber: [''],

    });

  }



  private scrollToBottom(): void {
    if (this.scrollableDiv) {
      this.scrollableDiv.nativeElement.scrollTop = this.scrollableDiv.nativeElement.scrollHeight;
    }
  }

  // onKeyPress(event: KeyboardEvent,Index:any): void {

  //   if(this.aisleList.length==Index+1){
  //     if (event.key === 'Tab') {
  //       event.preventDefault();
  //       this.addbinRow();
  //     }else if(event.key === 'Enter'){
  //       this.removePurchaseRow(Index)
  //     }
  //   }

  // }

  get binLocations(): FormArray {
    return this.editBranchParams.get('binLocations') as FormArray;
  }

  createbinRow(): FormGroup {
    return this.fb.group({
      branchBinconfigIsleName: ['', [Validators.required, Validators.maxLength(20)]],
      branchBinconfigStartNumber: ['', [Validators.required]],
      branchBinconfigEndNumber: ['', [Validators.required]],
    });
  }

  addbinRow() {
    const allRowsValid = this.binLocations.controls.every((row) => row.valid);
    if (allRowsValid) {
      this.binLocations.push(this.createbinRow());
    } else {
      this.appService.createToast('Please fill all fields before adding a new row.', 'danger');
    }
  }

  removePurchaseRow(index: number): void {

    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        this.binLocations.removeAt(index);
      }

    });

  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }
}
