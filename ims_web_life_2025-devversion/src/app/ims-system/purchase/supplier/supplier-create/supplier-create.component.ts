import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

interface ModalFormData {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  reenterAccountNumber: string;
  ifscIban: string;
  type: string;
  chequenumber: string;
  chequedate: string;
  chequeamount: string;
  documentUpload: File | null;
  startdate: string;
  enddate: string;
}

@Component({
  selector: 'app-supplier-create',
  templateUrl: './supplier-create.component.html',
  styleUrls: ['./supplier-create.component.css']
})

export class SupplierCreateComponent implements OnInit {

  @ViewChild('showDetailsModal') showDetailsModal!: ModalComponent;
  @ViewChild('AddressModal') AddressModal!: ModalComponent;
  @ViewChild('UpdateAddressModal') UpdateAddressModal!: ModalComponent;
  @ViewChild('MultipleContactModal') MultipleContactModal!: ModalComponent;
  @Input() supplier: any;
  editAddressIndex: number | null = null;
  createSupplierParams!: FormGroup;
  supplierContactParams !: FormGroup;
  addressParams !: FormGroup;
  detailsParams!: FormGroup;
  isSubmitForm = false;
  isdetailsParamsForm = false;
  selectedTab: string = "payment";
  selectedDisplayName: string = '';
  displayNames: string[] = [];
  paymentterms: string = '';
  showBankModal: boolean = false;
  is_btn_active: boolean = false
  bankDetails: ModalFormData[] = [];
  chequeDetails: ModalFormData[] = [];
  docDetails: ModalFormData[] = [];
  accountNumbersMatch: boolean = true;
  detailsmodal: string = '';
  chequetableData: any[] = [];
  doctableData: any[] = [];
  companyList: any[] = [];
  currencyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  paymentTermsList: any[] = [];
  AddressList: any[] = [];
  chequePDF: string | ArrayBuffer | null = "/assets/images/cheque.png";
  hasDoc: boolean = false;
  isSubmitAddressParams = false;
  contactList: any = [];
  iscontactListSubmitForm = false;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  isDuplicateNameValid: boolean = false;
  isDuplicateCompanyValid: boolean = false;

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

  formData: ModalFormData = {
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    reenterAccountNumber: '',
    ifscIban: '',
    type: '1',
    chequenumber: '',
    chequedate: '',
    chequeamount: '',
    documentUpload: null,
    startdate: '',
    enddate: ''
  }

  constructor(
    public fb: FormBuilder,
    private authService: PostAuthService,
    private appService: AppService,
    private router: Router,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    console.log(userRole);
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
    }
    this.supplierContactParams = this.fb.group({
      supplierContactSalutation: ['1', Validators.required],
      supplierContactName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z\s]+$/)]],
      supplierContactEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      supplierContactCountryCode: ['971'],
      supplierContactPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      supplierContactPrimary: [0],
    });
    this.createSupplierParams = this.fb.group({
      supplierName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._&\\-/ ]+$'),
      this.duplicateValidator.bind(this)
      ]],
      supplierCompanyName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._&\\-/ ]+$'),
      this.duplicateValidator.bind(this)
      ]],
      supplierDisplayName: [''],
      supplierContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(8)]],
      supplierWhatsapp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      supplierCountryCode: ['971'],
      supplierWbCountryCode: ['971'],
      supplierEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      supplierCompany: [Object],
      supplierCompanyId: ['', Validators.required],
      supplierAddress: [Object, [Validators.required]],
      supplierContacts: [],
      supplierPan: ['', Validators.pattern('^[a-zA-Z0-9]+$')],
      supplierTaxNumber: ['', [Validators.maxLength(15), Validators.minLength(15), Validators.pattern('^[0-9]+$')]],
      supplierCurrency: [Object],
      supplierCurrencyId: ['', [Validators.required]],
      supplierPaymentMethod: [Object],
      supplierPaymentMethodId: [''],
      supplierDiscount: ['0', [Validators.pattern('[0-9]+'), Validators.min(0), Validators.max(99)]],
      supplierIscreditallowed: ['0'],
      supplierPaymentTerms: [Object],
      supplierPaymentTermsId: ['', Validators.required],
      supplierCreditLimit: ['', [Validators.required, Validators.min(0), Validators.max(999999)]],
      supplierstatusFlag: [false],
      supplierIsVAT: [true],
      supplierIsVATValue: [1]
    });
    this.createSupplierParams.get('supplierCurrencyId')?.updateValueAndValidity();
    this.createSupplierParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      this.updateValidators(value);
    });
    this.detailsParams = this.fb.group({
      detailsType: ['1'],
      detailsChequeNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(6)]],
      detailsChequeAmount: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(8)]],
      detailsChequeDate: ['', Validators.required],
      detailsdocument: [null, this.fileValidator.bind(this)],
      detailsstartdate: ['', Validators.required],
      detailsenddate: ['', Validators.required],
    });
    this.reset_contactList();
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.onCompanyChange(this.selectedCompanyId);
      this.createSupplierParams.patchValue({
        supplierCompany: this.companyList.find((item: any) => item.companyId == this.selectedCompanyId),
        supplierCompanyId: this.selectedCompanyId.toString()
      });
    }
  }

  getMaxLength(): number {
    const countryCode = this.createSupplierParams.get('supplierCountryCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  getWAMaxLength(): number {
    const wpcountryCode = this.createSupplierParams.get('supplierWbCountryCode')?.value;
    if (wpcountryCode === '971' || wpcountryCode === '968') {
      return 9;
    }
    return 10;
  }

  getContactMaxLength(): number {
    const vendCountryCode = this.supplierContactParams.get('supplierContactCountryCode')?.value;
    if (vendCountryCode === '971' || vendCountryCode === '968') {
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

  WAlimitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.getWAMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
  }

  ContactlimitInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const maxLength = this.getContactMaxLength();
    if (
      input.value.length >= maxLength &&
      !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)
    ) {
      event.preventDefault();
    }
  }

  duplicateValidator(control: AbstractControl): { [key: string]: boolean } | null {
    if (!control.value) {
      return null;
    }
    if (control === this.createSupplierParams.get('supplierName') && this.isDuplicateNameValid) {
      return { duplicate: true };
    }
    if (control === this.createSupplierParams.get('supplierCompanyName') && this.isDuplicateCompanyValid) {
      return { duplicate: true };
    }
    return null;
  }

  changeNameValid(control: string) {
    if (this.isDuplicateNameValid || this.isDuplicateCompanyValid) {
      const controlRef = this.createSupplierParams.controls[control];
      if (controlRef.errors) {
        this.createSupplierParams.controls[control].setErrors(null);
        if (control === 'supplierName') {
          this.isDuplicateNameValid = false;
        } else {
          this.isDuplicateCompanyValid = false;
        }
      }
    }
  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  supplierNameToCamelCase(event: any) {
    const inputValue = event.target.value;
    const camelCaseValue = this.toCamelCase(inputValue);
    this.createSupplierParams.controls['supplierName'].setValue(camelCaseValue, { emitEvent: false });
  }

  supplierCompanyToCamelCase(event: any) {
    const inputValue = event.target.value;
    const camelCaseValue = this.toCamelCase(inputValue);
    this.createSupplierParams.controls['supplierCompanyName'].setValue(camelCaseValue, { emitEvent: false });
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  onCreditLimitInput(event: any): void {
    const inputValue = event.target.value;
    const countryCode = this.createSupplierParams.get('supplierCountryCode')?.value;
    if (countryCode === '91' && inputValue.length > 10) {
      this.createSupplierParams.get('supplierContactNumber')?.setValue(inputValue.slice(0, 10));
    } else if (countryCode === '971' && inputValue.length > 9) {
      this.createSupplierParams.get('supplierContactNumber')?.setValue(inputValue.slice(0, 9));
    }
  }

  onCreditLimitDiscountInput(event: any): void {
    const inputValue = event.target.value;
    if (inputValue > 99) {
      this.createSupplierParams.get('supplierDiscount')?.setValue(99);
    }
  }

  onCreditLimitCreditInput(event: any): void {
    const inputValue = event.target.value;
    if (inputValue > 999999) {
      this.createSupplierParams.get('supplierCreditLimit')?.setValue(999999);
    }
  }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const file = control.value;
    if (file) {
      const allowedTypes = ['application/pdf'];
      const maxSize = 5 * 1024 * 1024;
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      const reader = new FileReader();
      reader.onload = () => {
        this.chequePDF = '/assets/images/cheque.png';
        this.hasDoc = true;
      };
      reader.readAsDataURL(file);
      this.detailsParams.patchValue({
        detailsdocument: file
      });
    }
  }

  ngOnInit(): void {
    this.getAllCompanyList();
    this.gellAllCurrency();
    this.getAllCountryList();
    this.getPaymentTerms();
    this.createSupplierParams.get('supplierCurrencyId')?.updateValueAndValidity();
    this.createSupplierParams.get('supplierName')?.valueChanges.subscribe(() => {
      this.updateDisplayNames();
    });
    this.createSupplierParams.get('supplierCompanyName')?.valueChanges.subscribe(() => {
      this.updateDisplayNames();
    });
    this.createSupplierParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      const paymenttermsControl = this.createSupplierParams.get('supplierPaymentTerms');
      const creditlimitControl = this.createSupplierParams.get('supplierCreditLimit');
      if (value === '1') {
        paymenttermsControl?.setValidators([Validators.required]);
        creditlimitControl?.setValidators([Validators.required]);
      } else {
        paymenttermsControl?.clearValidators();
        creditlimitControl?.clearValidators();
      }
      paymenttermsControl?.updateValueAndValidity();
      creditlimitControl?.updateValueAndValidity();
    });
    this.updateValidators(this.createSupplierParams.get('supplierIscreditallowed')?.value);
    this.reset_forum();
  }

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  getPaymentTerms() {
    this.authService.payment_term_list({ 'companyId': 1 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentTermsList = rData.data
      } else {
      }
    });
  }

  onPaymentTermsChange($event: any) {
    if ($event) {
      this.createSupplierParams.patchValue({
        supplierPaymentTermsId: $event,
        supplierPaymentTerms: this.paymentTermsList.find((term: any) => term.paymentTermsId === parseInt($event))
      })
    }
  }

  updateDisplayNames(): void {
    const supplierName = this.createSupplierParams.get('supplierName')?.value || '';
    const supplierCompanyName = this.createSupplierParams.get('supplierCompanyName')?.value || '';
    this.displayNames = [supplierName, supplierCompanyName].filter(name => name.trim() !== '');
    if (!this.displayNames.includes(this.selectedDisplayName)) {
      this.selectedDisplayName = this.displayNames.length > 0 ? this.displayNames[0] : '';
    }
    this.createSupplierParams.get('supplierDisplayName')?.setValue(this.selectedDisplayName);
  }

  capitalize(name: string): string {
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  }

  getAllCompanyList() {
    this.authService.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
        if (this.userRoleLevel == 5) {
          this.createSupplierParams.patchValue({
            supplierCompany: this.companyList.find((item: any) => item.companyId == this.selectedCompanyId),
            supplierCompanyId: this.selectedCompanyId
          })
        }
      } else {
        this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
      }
    });
  }

  toggle_multiple_contact() {
    this.iscontactListSubmitForm = false;
    this.MultipleContactModal.open()
  }

  createMultipleContact() {
    this.iscontactListSubmitForm = true;
    if (this.supplierContactParams.valid) {
      this.supplierContactParams.value['supplierContactPrimary'] = this.contactList.length == 0 ? 1 : 0;
      this.contactList.push(this.supplierContactParams.value)
      this.reset_contactList();
      this.MultipleContactModal.close();
    }
  }

  reset_contactList() {
    this.supplierContactParams = this.fb.group({
      suppliercontactId: [''],
      supplierContactName: ['', [Validators.required]],
      supplierContactSalutation: ['1'],
      supplierContactPhone: ['', [Validators.required]],
      supplierContactCountryCode: ['971'],
      supplierContactEmail: ['', [Validators.email]],
      supplierContactPrimary: [0]
    });
  }

  delete_contact(contact_id: any) {
    this.contactList.splice(contact_id, 1);
  }

  set_contact_primary(index: any) {
    this.contactList = this.contactList.map((contact: any, i: any) => ({
      ...contact,
      supplierContactPrimary: i === index ? 1 : 0
    }));
  }

  updateValidators(creditAllowed: string) {
    const supplierPaymentTermsControl = this.createSupplierParams.get('supplierPaymentTermsId');
    const supplierCreditLimitControl = this.createSupplierParams.get('supplierCreditLimit');
    if (creditAllowed === '1') {
      supplierPaymentTermsControl?.setValidators([Validators.required]);
      supplierCreditLimitControl?.setValidators([Validators.required]);
    } else {
      supplierPaymentTermsControl?.clearValidators();
      supplierCreditLimitControl?.clearValidators();
    }
    supplierPaymentTermsControl?.updateValueAndValidity();
    supplierCreditLimitControl?.updateValueAndValidity();
  }

  discardClick() {
    this.router.navigate(['/access-module/purchase/supplier-list']);
  }

  gellAllCurrency() {
    this.authService.get_all_currency().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.currencyList = rdata.data;
      }
    });
  }

  onCurrencyChange(event: any) {
    if (event) {
      this.createSupplierParams.patchValue({
        supplierCurrencyId: event,
        supplierCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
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

  onCompanyChange(event: any) {
    if (event) {
      this.createSupplierParams.patchValue({
        supplierCompanyId: event,
        supplierCompany: this.companyList.find((item: any) => item.companyId === parseInt(event))
      });
    }
  }

  onCityChange(event: any) {
    if (event) {
      this.addressParams.patchValue({
        supplierAddressCityId: event,
        supplierAddressCity: this.cityList.find((city: any) => city.cityId === parseInt(event))
      });
    }
  }

  toggleBankModal() {
    this.showBankModal = !this.showBankModal;
  }

  toggleDetailsModal() {
    this.showDetailsModal.open();
  }

  saveDetails() {
    this.isdetailsParamsForm = true;
  }

  saveBankData() {
    if (this.formData.accountNumber === this.formData.reenterAccountNumber) {
      this.accountNumbersMatch = true;
      this.bankDetails.push({ ...this.formData });
      this.formData = {
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        reenterAccountNumber: '',
        ifscIban: '',
        type: '',
        chequedate: '',
        chequenumber: '',
        chequeamount: '',
        documentUpload: null,
        startdate: '',
        enddate: ''
      };
      this.toggleBankModal();
    } else {
      this.accountNumbersMatch = false;
      return;
    }
  }

  editBankData(index: number) {
  }

  deleteBankData(index: number) {
    this.bankDetails.splice(index, 1);
  }

  saveDetailsData() {
    if (this.formData.type === '1') {
      const chequeData = {
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        reenterAccountNumber: '',
        ifscIban: '',
        documentUpload: this.formData.documentUpload,
        type: this.formData.type,
        chequenumber: this.formData.chequenumber,
        chequedate: this.formData.chequedate,
        chequeamount: this.formData.chequeamount,
        startdate: '',
        enddate: ''
      };
      this.chequetableData.push(chequeData);
      this.chequeDetails.push(chequeData);
    } else if (this.formData.type === '2') {
      const documentData = {
        accountHolderName: '',
        bankName: '',
        accountNumber: '',
        reenterAccountNumber: '',
        ifscIban: '',
        documentUpload: this.formData.documentUpload,
        chequenumber: '',
        chequedate: '',
        chequeamount: '',
        type: this.formData.type,
        startdate: this.formData.startdate,
        enddate: this.formData.enddate
      };
      this.doctableData.push(documentData);
      this.docDetails.push(documentData);
    }
    this.formData = {
      accountHolderName: '',
      bankName: '',
      accountNumber: '',
      reenterAccountNumber: '',
      ifscIban: '',
      type: '1',
      chequenumber: '',
      chequedate: '',
      chequeamount: '',
      documentUpload: null,
      startdate: '',
      enddate: ''
    };
  }

  reset_forum() {
    this.isSubmitAddressParams = false;
    this.addressParams = this.fb.group({
      supplierAddressId: [''],
      supplierAddressDetails: [''],
      supplierAddressCity: ['', [Validators.required]],
      supplierAddressCityId: ['', [Validators.required]],
      supplierAddressCountry: ['', [Validators.required]],
      supplierAddressState: ['', [Validators.required]],
      supplierAddressPrimary: [0],
      supplierAddressBuildingName: ['', [Validators.required]],
      supplierAddressStreetName: [''],
      supplierAddressLandMark: [''],
      supplierAddressType: [false],
    });
  }

  toggle_create_address() {
    this.reset_forum();
    this.AddressModal.open()
  }

  toggle_edit_address(index: number) {
    this.editAddressIndex = index;
    const addressDetails = this.AddressList[index];
    if (!addressDetails) {
      console.error("Address not found at index:", index);
      return;
    }
    const cityState = addressDetails.supplierAddressCity?.cityState
    const stateCountry = cityState?.stateCountry
    const countryId = stateCountry?.countryId || null;
    const stateId = cityState?.stateId || null;
    if (!countryId || !stateId) {
      return;
    }
    this.onCountryChange(countryId);
    this.onStateChange(stateId);
    this.UpdateAddressModal.open();
    this.addressParams.patchValue({
      supplierAddressId: addressDetails.supplierAddressId || '',
      supplierAddressDetails: addressDetails.supplierAddressDetails || '',
      supplierAddressCity: addressDetails.supplierAddressCity || '',
      supplierAddressCityId: addressDetails.supplierAddressCity?.cityId || '',
      supplierAddressCountry: stateCountry?.countryId || '',
      supplierAddressState: cityState?.stateId || '',
      supplierAddressPrimary: addressDetails.custAddressPrimary,
      supplierAddressBuildingName: addressDetails.custAddressBuildingName,
      supplierAddressStreetName: addressDetails.custAddressStreetName,
      supplierAddressLandMark: addressDetails.custAddressLandMark,
      supplierAddressType: addressDetails.custAddressType == false ? false : true
    });
  }

  add_supplier_address() {
    this.isSubmitAddressParams = true;
    if (this.addressParams.valid) {
      this.addressParams.value['supplierAddressPrimary'] = this.AddressList.length == 0 ? 1 : 0;
      this.AddressList.push(this.addressParams.value)
      this.AddressModal.close();
      this.reset_forum();
    }
  }

  set_address_primary(index: any) {
    this.AddressList = this.AddressList.map((address: any, i: any) => ({
      ...address,
      supplierAddressPrimary: i === index ? 1 : 0
    }));
  }

  update_supplier_address() {
    this.isSubmitAddressParams = true;
    if (this.addressParams.valid && this.editAddressIndex !== null) {
      const updatedAddress = this.addressParams.value;
      console.log(updatedAddress);
      this.AddressList[this.editAddressIndex] = {
        ...this.AddressList[this.editAddressIndex],
        ...updatedAddress,
      };
      this.UpdateAddressModal.close();
      this.reset_forum();
      this.editAddressIndex = null;
    } else {
      console.error("Form is invalid or edit index is null.");
    }
  }

  editDetailsData(index: number) {
  }

  deleteDetailskData(index: number) {
    this.bankDetails.splice(index, 1);
  }

  // logFormValidationErrors(formGroup: FormGroup) {
  //   Object.keys(formGroup.controls).forEach((key: string) => {
  //     const control = formGroup.get(key);
  //     if (control && control.invalid) {
  //       const errors = control.errors;
  //     }
  //   });
  // }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Field: ${key}, Errors:`, errors);
      }
    });
  }

  createSupplier() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    const isValidForm = this.createSupplierParams.valid && this.AddressList.length > 0;
    if (isValidForm) {
      const isCreditAllowed = this.createSupplierParams.get('supplierIscreditallowed')?.value === '0' ? false : true;
      this.createSupplierParams.patchValue({
        supplierIsVAT: this.createSupplierParams.get('supplierIsVATValue')?.value == 0 ? false : true,
        supplierAddress: this.AddressList,
        supplierContacts: this.contactList,
        supplierIscreditallowed: isCreditAllowed
      });
      this.authService.supplier_creation(this.createSupplierParams.value).subscribe((rData: any) => {
        if (rData.status === 'Success') {
          this.router.navigate(['/access-module/purchase/supplier-list']);
          this.appService.createToast('Vendor Created Successfully', 'success');
          this.is_btn_active = false;
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
          this.createSupplierParams.patchValue({
            supplierIscreditallowed: this.createSupplierParams.get('supplierIscreditallowed')?.value == true ? '1' : '0'
          });
          this.is_btn_active = false;
        } else if (rData.statusCode === 1006) {
          this.createSupplierParams.patchValue({
            supplierIscreditallowed: this.createSupplierParams.get('supplierIscreditallowed')?.value == true ? '1' : '0'
          });
          this.is_btn_active = false;
        }
        if (rData.statusCode === 1001) {
          this.appService.createToast("Vendor Name Already Exist!", 'danger');
          this.createSupplierParams.patchValue({
            supplierIscreditallowed: this.createSupplierParams.get('supplierIscreditallowed')?.value == true ? '1' : '0'
          });
          this.is_btn_active = false;
          const match = rData.errMessage.match(/Name: (.*?), Company: (.*)$/);
          if (match) {
            const duplicateName = match[1].trim();
            const duplicateCompany = match[2].trim();
            if (this.createSupplierParams.get('supplierName')?.value === duplicateName) {
              this.isDuplicateNameValid = true;
              this.createSupplierParams.get('supplierName')?.updateValueAndValidity();
            }
            if (this.createSupplierParams.get('supplierCompanyName')?.value === duplicateCompany) {
              this.isDuplicateCompanyValid = true;
              this.createSupplierParams.get('supplierCompanyName')?.updateValueAndValidity();
            }
          }
        }
      });
    } else {
      this.is_btn_active = false;
      this.appService.createToast('Validation error: Please check required fields', 'danger');
    }
  }
}