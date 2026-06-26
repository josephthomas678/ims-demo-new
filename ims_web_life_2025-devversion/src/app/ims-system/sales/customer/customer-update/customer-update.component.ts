import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-update',
  templateUrl: './customer-update.component.html',
  styleUrls: ['./customer-update.component.css']
})
export class CustomerUpdateComponent implements OnInit {

  createCustomerParams!: FormGroup;
  isSubmitForm = false;
  activeTab: number = 1;
  selectedTab: string = "payment";
  selectedDisplayName: string = '';
  displayNames: string[] = [];
  companyList: any[] = [];
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  currencyList: any[] = [];
  paymentTermsList: any[] = [];
  creditAllowed: string = '0';
  formData: any = {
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
  bankDetails: any[] = [];
  chequeDetails: any[] = [];
  docDetails: any[] = [];
  chequetableData: any[] = [];
  doctableData: any[] = [];
  isIndividual: boolean = false;

  constructor(
    public fb: FormBuilder,
    private authService: PostAuthService,
  ) {
    this.createCustomerParams = this.fb.group({
      customerName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      customerType: ['', [Validators.required]],
      customerCompanyName: ['', [Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      customerDisplayName: [''],
      customerContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      customerWhatsApp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      customerCountryCode: ['971'],
      customerWbCountryCode: ['971'],
      customerEmail: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      customerCompany: [Object],
      customerCompanyId: ['', Validators.required],
      customerCountry: ['', Validators.required],
      customerState: ['', Validators.required],
      customerCityId: ['', Validators.required],
      customerAddress: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      customerPoBox: [''],
      customerPan: ['', Validators.pattern('[0-9]+')],
      customerTaxNumber: ['', [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      customerCurrency: [Object],
      customerCurrencyId: ['', Validators.required],
      customerPaymentMethod: ['', Validators.required],
      customerDiscount: ['0', Validators.pattern('[0-9]+')],
      creditAllowed: [this.creditAllowed],
      customerPaymentTerms: ['', [Validators.required,]],
      customerCreditLimit: ['', [Validators.required,]],
      customerCreditUtilization: [''],
      supplierstatusFlag: [false],
    });
  }

  ngOnInit(): void {
    this.getAllCompanyList();
    this.getAllCountryList();
    this.gellAllCurrency();
    this.createCustomerParams.get('customerName')?.valueChanges.subscribe(() => {
      this.updateDisplayNames();
    });
    this.createCustomerParams.get('customerCompanyName')?.valueChanges.subscribe(() => {
      this.updateDisplayNames();
    });
    this.createCustomerParams.get('customerType')?.valueChanges.subscribe(value => {
      this.isIndividual = value === '2';
    });
    this.createCustomerParams.get('creditAllowed')?.valueChanges.subscribe(value => {
      const paymenttermsControl = this.createCustomerParams.get('customerPaymentTerms');
      const creditlimitControl = this.createCustomerParams.get('customerCreditLimit');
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
    this.updateValidators(this.createCustomerParams.get('creditAllowed')?.value);
  }

  onPaymentTermsChange(event: any) {
    if (event) {
      this.createCustomerParams.patchValue({
        customerPaymentTermsId: event,
        customerPaymentTerms: this.paymentTermsList.find((item: any) => item.paymentTermsId === parseInt(event))
      })
    }
  }

  getPaymentTerms() {
    this.authService.payment_term_list({ 'companyId': 1 }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.paymentTermsList = rData.data
      } else {
      }
    });
  }

  onCurrencyChange(event: any) {
    if (event) {
      this.createCustomerParams.patchValue({
        customerCurrencyId: event,
        customerCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event))
      })
    }
  }

  updateValidators(creditAllowed: string) {
    const customerPaymentTermsControl = this.createCustomerParams.get('customerPaymentTerms');
    const customerCreditLimitControl = this.createCustomerParams.get('customerCreditLimit');
    if (creditAllowed === '1') {
      customerPaymentTermsControl?.setValidators([Validators.required]);
      customerCreditLimitControl?.setValidators([Validators.required]);
    } else {
      customerPaymentTermsControl?.clearValidators();
      customerCreditLimitControl?.clearValidators();
    }
    customerPaymentTermsControl?.updateValueAndValidity();
    customerCreditLimitControl?.updateValueAndValidity();
  }

  updateDisplayNames(): void {
    const customerName = this.capitalize(this.createCustomerParams.get('customerName')?.value || '');
    const customerCompanyName = this.capitalize(this.createCustomerParams.get('customerCompanyName')?.value || '');
    this.displayNames = [customerName, customerCompanyName].filter(name => name.trim() !== '');
    if (!this.displayNames.includes(this.selectedDisplayName)) {
      this.selectedDisplayName = this.displayNames.length > 0 ? this.displayNames[0] : '';
    }
    this.createCustomerParams.get('customerDisplayName')?.setValue(this.selectedDisplayName);
  }

  capitalize(name: string): string {
    return name.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
  }

  getAllCompanyList() {
    this.authService.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
      } else {
      }
    });
  }

  gellAllCurrency() {
    this.authService.get_all_currency().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.currencyList = rdata.data;
      }
    });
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
    console.log(event);
    if (event) {
      this.createCustomerParams.patchValue({
        customerCompanyId: event,
        customerCompany: this.companyList.find((item: any) => item.companyId === parseInt(event))
      });
    }
  }

  onCityChange(event: any) {
    if (event) {
      this.createCustomerParams.patchValue({
        customerCityId: event,
      });
    }
  }

  hasAddressErrors(): boolean {
    const controls = this.createCustomerParams.controls;
    return this.isSubmitForm && (
      (controls['customerCountry'].errors !== null) ||
      (controls['customerState'].errors !== null) ||
      (controls['customerCityId'].errors !== null) ||
      (controls['customerAddress'].errors !== null)
    );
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
      console.log('Cheque Details Data Saved', this.chequeDetails);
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
      console.log('Document Details Data Saved', this.docDetails);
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
    // this.toggleDetailsModal();
  }

  editDetailsData(index: number) {
  }

  deleteDetailskData(index: number) {
    this.bankDetails.splice(index, 1);
  }

  createCustomer() {
    this.isSubmitForm = true;
    this.authService.customer_creation(this.createCustomerParams.value).subscribe((rData: any) => {
    });
  }

  paymentSettingsParams(params: any) {
    this.createCustomerParams.patchValue({
      customerPan: params.customerPan,
      customerTaxNumber: params.customerTaxNumber,
      customerCurrency: params.customerCurrency,
      customerCurrencyId: params.customerCurrencyId,
      customerPaymentMethod: params.customerPaymentMethod,
      customerDiscount: params.customerDiscount,
      creditAllowed: params.creditAllowed,
      customerPaymentTerms: params.customerPaymentTerms,
      customerCreditLimit: params.customerCreditLimit,
    })
    // console.log("this.createCustomerParams.value maints-------------------->", this.createCustomerParams.value);
  }
}
