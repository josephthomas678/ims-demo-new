import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-company-edit',
  templateUrl: './company-edit.component.html',
  styleUrls: ['./company-edit.component.css']
})
export class CompanyEditComponent implements OnInit {
  companyId: any;
  @ViewChild('retemailInput') retemailInput!: ElementRef;
  editCompanyParams!: FormGroup;
  selectedTab: string = "address";
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  isLoading: boolean = true;
  maxDate!: string;
  hasLogo: boolean = false;
  isSubmitForm = false;
  showPassword = false;
  optioncols: any[] = [
    { field: 'attributevalueContent', title: 'Option Name' },
    { field: 'attributevalueCode', title: 'Option Code' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
  retEmail:any;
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
searchOption: string = '';
  constructor(
    public fb: FormBuilder,
    public appService: AppService,
    private authService: PostAuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.editCompanyParams = this.fb.group({
      companyId: [0],
      companyName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      companyCountryCode: [''],
      companyWbCountryCode: [''],
      companyContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      companyWpNumber: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      companyType: ['0', Validators.required],
      companyContactEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      companyPassword: ['', Validators.required],
      companyCountry: ['', Validators.required],
      companyState: ['', Validators.required],
      companyCityId: ['', Validators.required],
      companyAddress: ['', [Validators.required, Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      companyEstablishedOn: [''],
      companyTaxNumber: ['', [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      companyLicenseNumber: ['', [Validators.maxLength(20)]],
      companyCurrencyId: ['', Validators.required],
      companyLogo: [null, this.fileValidator.bind(this)],
      companyNofbufferdraftDays:[''],
      companyNofMaxbufferdraftDays:[''],
      companyLogoUrl: [''],
      companyWebUrl: [''],
      companyFbUrl: [''],
      companyTwitterUrl: [''],
      companyLinkedinUrl: [''],
      companySmtpHost: [''],
      companySmtpPort: [''],
      companySmtpEmail: [''],
      companySmtpPassword: [''],
      companySmtpName: [''],
      retEmail: [''],
      companyReturninfoEmails:this.fb.array([])
    });
  }

  ngOnInit(): void {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    this.getAllCurrency();
    this.getAllCountryList();
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['companyId']), environment.secret_key);
      this.companyId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.authService.get_company_details_by_id({ "companyId": this.companyId }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.onCountryChange(rData.data.companyCity.cityState.stateCountry.countryId);
        this.onStateChange(rData.data.companyCity.cityState.stateId);
        this.editCompanyParams = this.fb.group({
          companyId: rData.data.companyId,
          companyName: [rData.data.companyName, [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
          companyCountryCode: rData.data.companyCountryCode,
          companyWbCountryCode: rData.data.companyWbCountryCode,
          companyContactNumber: [rData.data.companyContactNumber, [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
          companyWpNumber: rData.data.companyWpNumber,
          companyType: [rData.data.companyType.toString(), Validators.required],
          companyContactEmail: [rData.data.companyContactEmail, [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
          companyCountry: [rData.data.companyCity.cityState.stateCountry.countryId, Validators.required],
          companyState: [rData.data.companyCity.cityState.stateId],
          companyCityId: [rData.data.companyCity.cityId, Validators.required],
          companyAddress: [rData.data.companyAddress, [Validators.required, Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
          companyEstablishedOn: rData.data.companyEstablishedOn,
          companyLicenseNumber: rData.data.companyLicenseNumber,
          companyTaxNumber: [rData.data.companyTaxNumber, [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
          companyCurrencyId: [rData.data.companyCurrency.currencyId.toString(), Validators.required],
          companyLogoUrl: rData.data.companyLogoUrl == '' || rData.data.companyLogoUrl == null ? '/assets/images/dummy.jpg' : rData.data.companyLogoUrl,
          companyLogo: [null, this.fileValidator.bind(this)],
          companyWebUrl: rData.data.companyWebUrl,
          companyNofbufferdraftDays:rData.data.companyNofbufferdraftDays,
          companyNofMaxbufferdraftDays:rData.data.companyNofMaxbufferdraftDays,
          companyFbUrl: rData.data.companyFbUrl,
          companyTwitterUrl: rData.data.companyTwitter,
          companyLinkedinUrl: rData.data.companyLinkedinUrl,
          companySmtpHost: rData.data.companySmtpHost,
          companySmtpPort: rData.data.companySmtpPort,
          companySmtpEmail: rData.data.companySmtpEmail,
          companySmtpPassword: rData.data.companySmtpPassword,
          companySmtpName: rData.data.companySmtpName,
        });
        this.onCountryChange(rData.data.companyCity.cityState.stateId);
        this.onStateChange(rData.data.companyCity.cityId);
        setTimeout(() => {
          this.isLoading = false;
        }, 600);
      } else {
        this.isLoading = false;
        this.appService.createToast('Company details not found', 'error');
      }
    });
  }


  get companyReturninfoEmails(): FormArray {
    return this.editCompanyParams.get('companyReturninfoEmails') as FormArray;
  }
  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  getMaxLength(): number {
    const countryCode = this.editCompanyParams.get('companyCountryCode')?.value;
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

  WAgetMaxLength(): number {
    const countryCode = this.editCompanyParams.get('companyWbCountryCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  WAlimitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.WAgetMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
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
      this.editCompanyParams.patchValue({
        companyCurrencyId: event,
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
    if (event) {
      this.editCompanyParams.patchValue({
        companyCityId: event,
      });
    }
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        //this.companyLogoUrl = reader.result;
        this.editCompanyParams.patchValue({
          companyLogoUrl: reader.result
        });
        this.hasLogo = true;
      };
      reader.readAsDataURL(file);
      this.editCompanyParams.patchValue({
        companyLogo: file
      });
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  editCompany() {
    this.isSubmitForm = true;
    console.log(this.editCompanyParams.value);
    if (this.editCompanyParams.valid) {
      const formData = new FormData();
      for (const key in this.editCompanyParams.controls) {
        if (this.editCompanyParams.controls.hasOwnProperty(key)) {
          const value = this.editCompanyParams.get(key)?.value;
          if (key === "companyEstablishedOn" && (value === null || value === undefined || value.trim() === "")) {
            continue;
          }
          if (key === "companyLogo" && (value === null || value === undefined)) {
            continue;
          }
          if (key === "companyLogoUrl") {
            continue;
          }
          formData.append(key, this.editCompanyParams.get(key)?.value);
        }
      }
      console.log('Form Values: company', formData);
      this.authService.staff_company_update(formData).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.appService.createToast('Company Updated Successfully', 'success');
          this.router.navigate(['/access-module/settings/organization-settings/1']);
          //this.companySave.emit({ 'tab': 3, "companyId": rData.data });
        } else if (rData.statusCode === 1001) {
          //this.isSubmit = false;
          this.appService.createToast('Email Id already taken', 'danger');
        } else if (rData.statusCode === 1008) {
          //this.isSubmit = false;
          this.appService.createToast('Enter Required field', 'danger');
        }
      });
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
    }
  }

  capitalize(firstLetter: string): string {
    return firstLetter.charAt(0).toUpperCase() + firstLetter.slice(1);
  }
  saveOption(){

        const content = this.editCompanyParams.get('retEmail')?.value;
        console.log("-------content-------------",this.retEmail);
        // const optionList = this.getExistingOptionCodes();
        // if (content) {
        //   if (optionList.includes(code.toUpperCase())) {
        //     this.appService.createToast('Option code is already taken', 'warning');
        //     return;
        //   }
    const emailList = this.editCompanyParams.get('companyReturninfoEmails') as FormArray;

    // Push structured value
    emailList.push([content+","]);
        // } else {
        //   this.appService.createToast('Please fill  Option Name ', 'warning');
        // }

  }
  deleteOption(data:any){

  }
}

