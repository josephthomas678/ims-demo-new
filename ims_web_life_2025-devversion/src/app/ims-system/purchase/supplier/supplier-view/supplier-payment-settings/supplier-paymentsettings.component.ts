import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-supplier-paymentsettings',
  templateUrl: './supplier-paymentsettings.component.html',
  styleUrls: ['./supplier-paymentsettings.component.css']
})
export class SupplierPaymentsettingsComponent implements OnInit {

  @Input() supplier: any;
  @ViewChild('editSupplierPaymentModal') editSupplierPaymentModal !: ModalComponent;
  supplierPaymentParams!: FormGroup;

  isSubmitForm = false;
  currencyList: any[] = [];
  paymentTermsList: any[] = [];
  is_btn_active: boolean = false;
  showDetailsModal: boolean = false;
  creditAllowed: string = '0';
  supplierList: any[] = [];
  AddressList: any[] = [];
  CreditBalance: any
  formData = {
    type: '1',
  }

  constructor(
    public fb: FormBuilder,
    private authService: PostAuthService,
    public appService: AppService,) {
    this.supplierPaymentParams = this.fb.group({
      supplierPan: ['', Validators.pattern('[0-9]+')],
      supplierTaxNumber: ['', [Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      supplierCurrency: [Object],
      supplierCurrencyId: ['', Validators.required],
      supplierPaymentMethod: [Object],
      supplierPaymentMethodId: ['', Validators.required],
      supplierDiscount: ['0', [Validators.pattern('[0-9]+'), Validators.min(0), Validators.max(99)]],
      supplierIscreditallowed: [this.creditAllowed],
      supplierPaymentTerms: [Object],
      supplierPaymentTermsId: ['', Validators.required],
      supplierCreditLimit: ['', [Validators.required, Validators.min(0), Validators.max(999999)]],
      supplierCreditBalance: [{ value: '0', disabled: true }],
      supplierstatusFlag: [false],
      supplierIsVAT: [true],
      supplierIsVATValue: [1]
    });
    this.supplierPaymentParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      this.updateValidators(value);
    });
  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  onCreditLimitCreditInput(event: any): void {
    const inputValue = event.target.value;
    if (inputValue > 999999) {
      this.supplierPaymentParams.get('supplierCreditLimit')?.setValue(999999);
    }
  }

  onCreditLimitDiscountInput(event: any): void {
    const inputValue = event.target.value;
    if (inputValue > 99) {
      this.supplierPaymentParams.get('supplierDiscount')?.setValue(99);
    }
  }

  ngOnInit(): void {
    this.setSupplierPaymentDetails();
    this.gellAllCurrency();
    this.getPaymentTerms();
    this.AddressList = this.supplier.supplierAddress,
      this.supplierPaymentParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
        const paymenttermsControl = this.supplierPaymentParams.get('supplierPaymentTerms');
        const creditlimitControl = this.supplierPaymentParams.get('supplierCreditLimit');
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
    this.updateValidators(this.supplierPaymentParams.get('supplierIscreditallowed')?.value);
    this.setCustomerCredits()
  }

  setCustomerCredits() {
    this.CreditBalance = this.supplier.supplierIscreditallowed ?
      (Number(this.supplier.supplierCreditLimit) - Number(this.supplier.supplierCreditLReached)).toFixed(2) : '0.00'
  }

  setSupplierPaymentDetails() {
    this.supplierPaymentParams = this.fb.group({
      supplierId: [this.supplier ? this.supplier.supplierId : ''],
      supplierName: [this.supplier ? this.supplier.supplierName : '', Validators.required],
      supplierCompanyName: [this.supplier ? this.supplier.supplierCompanyName : ''],
      selectedDisplayName: [this.supplier ? this.supplier.supplierDisplayName || '' : ''],
      supplierDisplayName: [this.supplier ? this.supplier.supplierDisplayName : ''],
      supplierContactNumber: [this.supplier ? this.supplier.supplierContactNumber : '', Validators.required],
      supplierWhatsapp: [this.supplier ? this.supplier.supplierWhatsapp : ''],
      supplierCountryCode: [this.supplier ? this.supplier.supplierCountryCode : ''],
      supplierWbCountryCode: [this.supplier ? this.supplier.supplierWbCountryCode : ''],
      supplierEmail: [this.supplier ? this.supplier.supplierEmail : '', [Validators.email]],
      supplierCompany: [this.supplier ? this.supplier.supplierCompany : ''],
      supplierCompanyId: [this.supplier ? this.supplier.supplierCompanyId : ''],
      supplierCityId: [this.supplier ? this.supplier.supplierCityId : ''],
      supplierAddress: [this.supplier ? this.supplier.supplierAddress : ''],
      supplierContacts: [this.supplier ? this.supplier.supplierContacts : ''],
      supplierPoBox: [this.supplier ? this.supplier.supplierPoBox : ''],
      supplierTaxNumber: [this.supplier ? this.supplier.supplierTaxNumber : ''],
      supplierCurrency: [this.supplier ? this.supplier.supplierCurrency : '', Validators.required],
      supplierCurrencyId: [this.supplier ? this.supplier.supplierCurrencyId : ''],
      supplierCreatedOn: [this.supplier ? this.supplier.supplierCreatedOn : ''],
      supplierstatusFlag: [this.supplier ? this.supplier.supplierstatusFlag : ''],
      supplierDiscount: [this.supplier ? this.supplier.supplierDiscount : ''],
      supplierPan: [this.supplier ? this.supplier.supplierPan : ''],
      supplierIscreditallowed: [this.supplier ? this.supplier.supplierIscreditallowed ? '1' : '0' : '', Validators.required],
      supplierCreditLimit: [this.supplier ? this.supplier.supplierCreditLimit : ''],
      supplierPaymentTermsId: [this.supplier && this.supplier.supplierPaymentTerms ? this.supplier.supplierPaymentTerms.paymentTermsId : ''],
      supplierPaymentTerms: [this.supplier && this.supplier.supplierPaymentTerms ? this.supplier.supplierPaymentTerms : ''],
      supplierPaymentMethod: [this.supplier ? this.supplier.supplierPaymentMethod : ''],
      supplierIsVAT: [this.supplier ? this.supplier?.supplierIsVAT : ''],
      supplierIsVATValue: [this.supplier ? this.supplier?.supplierIsVAT ? 1 : 0 : '']
    });
  }

  updateValidators(creditAllowed: string) {
    const supplierPaymentTermsControl = this.supplierPaymentParams.get('supplierPaymentTerms');
    const supplierCreditLimitControl = this.supplierPaymentParams.get('supplierCreditLimit');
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

  getPaymentTerms() {
    this.authService.payment_term_list({ 'companyId': 1 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentTermsList = rData.data
      }
    });
  }

  onPaymentTermsChange($event: any) {
    if ($event) {
      this.supplierPaymentParams.patchValue({
        supplierPaymentTermsId: $event,
        supplierPaymentTerms: this.paymentTermsList.find((term: any) => term.paymentTermsId === parseInt($event))
      })
    }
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
      this.supplierPaymentParams.patchValue({
        supplierCurrencyId: event,
        supplierCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
      });
    }
  }

  onFileChanged(event: any) {
    const file = event.target.files[0];
    if (file.files && file.files.length > 0) {
    }
    const reader = new FileReader();
    const inData = new FormData();
    inData.append('docimage', file);
    reader.readAsDataURL(file);
  }

  toggleDetailsModal() {
    this.showDetailsModal = !this.showDetailsModal;
  }

  toggleEditPaymentModal() {
    this.editSupplierPaymentModal.open()
  }

  editSupplierPaymentDetails() {
    this.isSubmitForm = true;
    if (this.supplierPaymentParams.valid) {
      const isCreditAllowed = this.supplierPaymentParams.get('supplierIscreditallowed')?.value === '0' ? false : true;
      this.supplierPaymentParams.patchValue({
        supplierIsVAT: this.supplierPaymentParams.get('supplierIsVATValue')?.value == 0 ? false : true,
        supplierAddress: this.AddressList,
        supplierIscreditallowed: isCreditAllowed
      });
      if (!this.supplierPaymentParams.get('supplierIscreditallowed')?.value) {
        this.supplierPaymentParams.patchValue({
          supplierPaymentTerms: null,
          supplierPaymentTermsId: null
        });
      }
      this.is_btn_active = true
      this.authService.supplierUpdate(this.supplierPaymentParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Vendor Payment Details Updated Successfully!!')
          this.supplier = { ...this.supplier, ...this.supplierPaymentParams.value };
          this.setSupplierPaymentDetails();
          this.editSupplierPaymentModal.close();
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
      this.logFormValidationErrors(this.supplierPaymentParams)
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
