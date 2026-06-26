import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-supplier-details',
  templateUrl: './supplier-details.component.html',
  styleUrls: ['./supplier-details.component.css']
})
export class SupplierDetailsComponent implements OnInit {

  @Input() supplier: any;
  @ViewChild('editSupplierModal') editSupplierModal !: ModalComponent;
  supplierEditParams!: FormGroup;
  companyList: any[] = [];
  displayNames: string[] = [];
  supplierCostSheetList: any[] = [];
  paymentTermsList: any[] = [];
  AddressList: any[] = [];
  purchaseList: any[] = [];
  isLoading: boolean = true;
  is_btn_active: boolean = false;
  isSubmitForm = false;
  itemsLoad: boolean = true;
  creditAllowed: string = '0';
  userRoleLevel: number = 1;

  cols: any[] = [
    { field: 'costSheetNumber', title: 'CS No' },
    { field: 'invoiceNumber', title: 'INV No' },
    { field: 'costSheetDate', title: 'INV Date' },
    { field: 'purchaseorderNumber', title: 'PO No' },
    { field: 'purchaseorderAmount', title: 'Amt' },
    { field: 'purchaseorderVat', title: 'VAT' },
    { field: 'purchaseorderNetAmount', title: 'Net Amt' },
    { field: 'costsheetStatus', title: 'Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
  ];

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
    private authService: PostAuthService,
    public appService: AppService,
    public fb: FormBuilder,
    private service: PostAuthService,
    private router: Router,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    this.supplierEditParams = this.fb.group({
      supplierId: [''],
      supplierName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._&\\-/ ]+$')]],
      supplierCompanyName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._&\\-/ ]+$')]],
      selectedDisplayName: [''],
      supplierDisplayName: [''],
      supplierContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      supplierWhatsapp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      supplierCountryCode: ['971'],
      supplierWbCountryCode: ['971'],
      supplierEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      supplierCompany: [Object],
      supplierContacts: [Object],
      supplierCompanyId: ['', Validators.required],
      supplierAddress: [Object],
      supplierPan: ['', Validators.pattern('[0-9]+')],
      supplierTaxNumber: ['', [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      supplierCurrency: [Object],
      supplierCurrencyId: ['', Validators.required],
      supplierPaymentMethod: [Object],
      supplierPaymentMethodId: [''],
      supplierDiscount: ['0', Validators.pattern('[0-9]+')],
      supplierIscreditallowed: [this.creditAllowed],
      supplierPaymentTerms: [Object],
      supplierPaymentTermsId: ['', Validators.required],
      supplierCreditLimit: ['', Validators.required],
      supplierCreatedOn: [''],
      supplierIsVAT: [true],
    });
    this.supplierEditParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      this.updateValidators(value);
    });
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    this.authService.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
      }
    });
    this.supplierEditParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      const paymenttermsControl = this.supplierEditParams.get('supplierPaymentTerms');
      const creditlimitControl = this.supplierEditParams.get('supplierCreditLimit');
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
    this.getPaymentTerms();
    this.supplierEditParams = this.fb.group({
      supplierId: [this.supplier ? this.supplier.supplierId : ''],
      supplierName: [this.supplier ? this.supplier.supplierName : '', Validators.required],
      supplierCompanyName: [this.supplier ? this.supplier.supplierCompanyName : '', Validators.required],
      selectedDisplayName: [this.supplier ? this.supplier.supplierDisplayName || '' : ''],
      supplierDisplayName: [this.supplier ? this.supplier.supplierDisplayName : ''],
      supplierContactNumber: [this.supplier ? this.supplier.supplierContactNumber : '', Validators.required],
      supplierWhatsapp: [this.supplier ? this.supplier.supplierWhatsapp : ''],
      supplierCountryCode: [this.supplier ? this.supplier.supplierCountryCode : ''],
      supplierWbCountryCode: [this.supplier ? this.supplier.supplierWbCountryCode : ''],
      supplierEmail: [this.supplier ? this.supplier.supplierEmail : '', [Validators.email]],
      supplierCompany: [this.supplier ? this.supplier.supplierCompany : ''],
      supplierCompanyId: [this.supplier ? this.supplier.supplierCompanyId : ''],
      supplierAddress: [this.supplier ? this.supplier.supplierAddress : ''],
      supplierContacts: [this.supplier ? this.supplier.supplierContacts : ''],
      supplierTaxNumber: [this.supplier ? this.supplier.supplierTaxNumber : ''],
      supplierCurrency: [this.supplier ? this.supplier.supplierCurrency : '', Validators.required],
      supplierCurrencyId: [this.supplier ? this.supplier.supplierCurrencyId : ''],
      supplierCreatedOn: [this.supplier ? this.supplier.supplierCreatedOn : ''],
      supplierIsVAT: [this.supplier ? this.supplier.supplierIsVAT : ''],
      supplierstatusFlag: [this.supplier ? this.supplier.supplierstatusFlag : ''],
      supplierDiscount: [this.supplier ? this.supplier.supplierDiscount : ''],
      supplierPan: [this.supplier ? this.supplier.supplierPan : ''],
      supplierIscreditallowed: [this.supplier ? this.supplier.supplierIscreditallowed : '', Validators.required],
      supplierCreditLimit: [this.supplier ? this.supplier.supplierCreditLimit : '',],
      supplierPaymentTermsId: [this.supplier && this.supplier.supplierPaymentTerms ? this.supplier.supplierPaymentTerms.paymentTermsId : ''],
      supplierPaymentTerms: [this.supplier && this.supplier.supplierPaymentTerms ? this.supplier.supplierPaymentTerms : ''],
    });
    this.updateValidators(this.supplierEditParams.get('supplierIscreditallowed')?.value);
    if (this.supplier) {
      this.AddressList = this.supplier.supplierAddress;
    }
    this.getAllCostSheetListbySupplier();
    const canEdit = this.hasPermission(31, 'featureEditFlag');
    if (canEdit) {
      this.cols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  getMaxLength(): number {
    const countryCode = this.supplierEditParams.get('supplierCountryCode')?.value;
    if (countryCode === '971' || countryCode === '968') {
      return 9;
    }
    return 10;
  }

  WAgetMaxLength(): number {
    const countryCode = this.supplierEditParams.get('supplierWbCountryCode')?.value;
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

  onMouseWheel(event: WheelEvent): void {
    (event.target as HTMLInputElement).blur();
    event.preventDefault();
  }

  onCreditLimitInput(event: any): void {
    const inputValue = event.target.value;
    const countryCode = this.supplierEditParams.get('supplierCountryCode')?.value;
    if (countryCode === '91' && inputValue.length > 10) {
      this.supplierEditParams.get('supplierContactNumber')?.setValue(inputValue.slice(0, 10));
    } else if (countryCode === '971' && inputValue.length > 9) {
      this.supplierEditParams.get('supplierContactNumber')?.setValue(inputValue.slice(0, 9));
    }
  }

  getPaymentTerms() {
    this.authService.payment_term_list({ 'companyId': 1 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentTermsList = rData.data
      }
    });
  }

  onPaymentTermsChange($event: any) {
    if ($event) {
      this.supplierEditParams.patchValue({
        supplierPaymentTermsId: $event,
        supplierPaymentTerms: this.paymentTermsList.find((term: any) => term.paymentTermsId === parseInt($event))
      })
    }
  }

  getAllCostSheetListbySupplier() {
    this.isLoading = true;
    this.service.supplier_costsheet({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.supplierCostSheetList = rData.data.costsheetDetails.map((costsheet: any) => {
          return {
            ...costsheet,
            costsheetId: costsheet.costsheetId,
            purchaseorderAmount: (costsheet.costsheetTotal).toFixed(2),
            purchaseorderVat: costsheet.costsheetVAT != null ? (costsheet.costsheetVAT).toFixed(2) : "0.00",
            purchaseorderNetAmount: (((costsheet.costsheetTotal + costsheet.costsheetVAT) - costsheet.costsheetDiscount)).toFixed(2),
            invoiceNumber: this.toUpperCase(costsheet.costsheetSupplierInvoiceNumber),
            costSheetDate: this.formatDate(costsheet.costsheetSupplierInvoiceDate),
            purchaseorderNumber: costsheet.costsheetPurchaseOrder.purchaseorderNumber,
            costSheetNumber: this.toUpperCase(costsheet.costsheetNumber),
            costsheetStatus: costsheet.costsheetStatus,
          };
        });
      }
      this.itemsLoad = false;
      this.isLoading = false;
    });
  }

  navigateToCostSheet(value: any) {
    this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-edit'], { queryParams: { param: btoa(btoa(value)) } });
  }

  onCompanyChange(event: any) {
    if (event) {
      if (this.userRoleLevel == 5) {
        this.supplierEditParams.patchValue({
          supplierCompanyId: event,
          supplierCompany: this.companyList.find((item: any) => item.companyId === parseInt(event))
        });
      }
    }
  }

  updateDisplayNames(): void {
    const supplierName = this.toCamelCase(this.supplierEditParams.get('supplierName')?.value || '');
    const supplierCompanyName = this.toCamelCase(this.supplierEditParams.get('supplierCompanyName')?.value || '');
    this.displayNames = [supplierName, supplierCompanyName]
      .map(name => this.toCamelCase(name))
      .filter(name => name.trim() !== '');
    if (!this.displayNames.includes(this.supplierEditParams.get('selectedDisplayName')?.value)) {
      this.supplierEditParams.get('selectedDisplayName')?.setValue(this.displayNames.length > 0 ? this.displayNames[0] : '');
    }
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  toggleUpdateSupplierDetailsModal() {
    this.editSupplierModal.open()
  }

  updateValidators(creditAllowed: string) {
    const supplierPaymentTermsControl = this.supplierEditParams.get('supplierPaymentTerms');
    const supplierCreditLimitControl = this.supplierEditParams.get('supplierCreditLimit');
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

  openWhatsappChat() {
    const url = `https://wa.me/${this.supplier.supplierWbCountryCode + this.supplier.supplierWhatsapp}`;
    window.open(url, '_blank');
  }

  navigateToPurchaseList() {
    this.router.navigate(['/access-module/purchase/purchase-list']);
  }

  onToggle(event: any) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const supplierstatusFlag = !isChecked;
    if (supplierstatusFlag) {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Change the current status of the vendor?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes'
      }).then((result) => {
        if (result.isConfirmed) {
          this.service.supplier_inactive({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
            if (rData.status === "Success") {
              this.supplierEditParams.get('supplierstatusFlag')?.setValue(supplierstatusFlag);
              this.appService.createToast('Status changed to inactive', 'success');
            } else {
              event.target.checked = !isChecked;
            }
          });
        } else {
          event.target.checked = !isChecked;
        }
      });
    } else {
      this.service.supplier_inactive({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
        if (rData.status === "Success") {
          this.supplierEditParams.get('supplierstatusFlag')?.setValue(supplierstatusFlag);
          this.appService.createToast('Status changed to active', 'success');
        } else {
          event.target.checked = !isChecked;
        }
      });
    }
  }

  editSupplierDetails() {
    this.isSubmitForm = true;
    this.supplierEditParams.patchValue({
      supplierAddress: this.AddressList,
    });
    if (this.supplierEditParams.valid) {
      if (!this.supplierEditParams.get('supplierIscreditallowed')?.value) {
        this.supplierEditParams.patchValue({
          supplierPaymentTerms: null,
          supplierPaymentTermsId: null
        });
      }
      this.is_btn_active = true;
      this.supplierEditParams.get('supplierDisplayName')?.setValue(this.supplierEditParams.get('selectedDisplayName')?.value);
      this.authService.supplierUpdate(this.supplierEditParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Vendor Details Updated Successfully!!')
          location.reload();
          this.editSupplierModal.close();
          this.is_btn_active = false;
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
          this.is_btn_active = false;
        } else {
          this.is_btn_active = false;
        }
      });
    } else {
      this.is_btn_active = false;
      this.logFormValidationErrors(this.supplierEditParams)
    }
    this.is_btn_active = false;
  }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Field: ${key}, Errors:`, errors);
      }
    });
  }
}
