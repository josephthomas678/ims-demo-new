import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js'
import { PostAuthService } from 'src/app/service/post-auth.service';
import { AppService } from 'src/app/service/app.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-branch-create',
  templateUrl: './branch-create.component.html',
  styleUrls: ['./branch-create.component.css']
})
export class BranchCreateComponent implements OnInit{
  @ViewChild('scrollableDiv') scrollableDiv!: ElementRef;
  companyId: any;
  createBranchParams!: FormGroup;
  aisleBranchParams!: FormGroup;
  selectedTab: string = "address";
  maxDate!: string;
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  isLoading: boolean = true;
  isSubmit: boolean = false;
  isSubmitForm: boolean = false;
  isisleSubmitForm:boolean=false;
  aisleList:any=[];

  constructor(
    public fb: FormBuilder,
    private route: ActivatedRoute,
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
      branchEmail: ['', [ Validators.maxLength(100), Validators.email]],
      branchCurrency: [Object],
      branchCurrencyId: ['', Validators.required],
      branchTradeLicense:['',[Validators.maxLength(20)]],
      branchCountry: ['', Validators.required],
      branchState: ['', Validators.required],
      branchCityId: ['', Validators.required],
      branchAddress: ['', [Validators.required, Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      branchWebsite: [''],
      branchOpenTime: [''],
      branchCloseTime: [''],
      branchdeleteFlag: [false],
      binLocations:this.fb.array([])
    });

    this.aisleBranchParams = this.fb.group({
      branchBinconfigIsleName: ['',[Validators.required,Validators.maxLength(20)]],
      branchBinconfigStartNumber: ['',[Validators.required]],
      branchBinconfigEndNumber: ['',[Validators.required]],
    });
  }



  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['companyId']), environment.secret_key);
      this.companyId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.getAllCurrency();
    this.getAllCountryList();
    this.createBranchParams.patchValue({
      branchCompanyId: this.companyId
    });
    this.createbinRow();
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
    console.log(this.createBranchParams.value);
    
    if (this.createBranchParams.valid) {
      this.authService.staff_branch_creation(this.createBranchParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          console.log('Return Values:', rData);
          this.appService.createToast('Branch Created Successfully', 'success');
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
      this.isSubmit = false;
    }
  }
  onBack(){
    this.router.navigate(['/access-module/settings/organization-settings/2']);
  }



  reset_form(){
    this.isisleSubmitForm=false;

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

  onKeyPress(event: KeyboardEvent,Index:any): void {

    if(this.aisleList.length==Index+1){
      if (event.key === 'Tab') {
        event.preventDefault();
         this.addbinRow();
      }else if(event.key === 'Enter'){
        this.removePurchaseRow(Index)
      }
    }

  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
        event.preventDefault();
    }
}



  get binLocations(): FormArray {
    return this.createBranchParams.get('binLocations') as FormArray;
  }

  createbinRow(): FormGroup {
    return this.fb.group({
      branchBinconfigIsleName: ['',[Validators.required,Validators.maxLength(20)]],
      branchBinconfigStartNumber: ['',[Validators.required]],
      branchBinconfigEndNumber: ['',[Validators.required]],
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
        if(result.value){
          this.binLocations.removeAt(index);
        }
      });
   
  }
  

  
}
