import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidationErrors, AbstractControl, ValidatorFn, FormControl, FormArray } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-customer-create',
    templateUrl: './customer-create.component.html',
    styleUrls: ['./customer-create.component.css'],
})
export class CustomerCreateComponent implements OnInit {
    @ViewChild('showDetailsModal') showDetailsModal!: ModalComponent;
    @ViewChild('BillingAddressModal') BillingAddressModal!: ModalComponent;
    @ViewChild('showpaySettingsModal') showpaySettingsModal!: ModalComponent;
    @ViewChild('MultipleContactModal') MultipleContactModal!: ModalComponent;
    @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
    createCustomerParams!: FormGroup;
    multipleContactParams!: FormGroup;
    billingAddressParams!: FormGroup;
    customerContactParams!: FormGroup;
    paymentForm!: FormGroup;
    attachmentParams!: FormGroup;
    isSubmitForm = false;
    isLoading: boolean = true;
    showpaySettingsForm: any = [];
    selectedTab: string = 'credit';
    companyList: any[] = [];
    countryList: any[] = [];
    stateList: any[] = [];
    cityList: any[] = [];
    currencyList: any[] = [];
    paymentTermsList: any[] = [];
    billingAddressList: any[] = [];
    contactList: any = [];
    advanceList: any = [];
    customerAdvanceLog:any[] = [];
    isSubmitbillingAddressParams = false;
    creditAllowed: string = '0';
    chequetableData: any[] = [];
    maxDate!: string;
    isIndividual: boolean = false;
    customerId!: any;
    edit_address: boolean = false;
    addressListID: any;
    attach_valid: boolean = false;
    isattachmentSubmitParams: boolean = false;
    hasAttachment: boolean = false;
    attachmentUrl: string | ArrayBuffer | null = null;
    attachment: any;
    iscontactListSubmitForm = false;
    today: string = '';
    is_btn_active: boolean = false;
    minDate!: string;
    customerList: any[] = [];
    totaladvanceAmount = 0.0;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    salesOrderList: any[] = [];
    salesPaymentList: any[] = [];
    settlementList: any[] = [];
    SalesTotalList: any = [];
    orderLoaded = false;
    paymentLoaded = false;
    advanceLoaded = false;
    salesOrderTotal: number = 0;
    salesPaymentTotal: number = 0;
    advanceLogTotal: number = 0;
    salesOrderPage: any;
    salesPaymentPage: any;
    advanceLogPage: any;
    isLoadingSalesOrders: boolean = false;
    isLoadingSalesPayment: boolean = false;
    isload: boolean = false;
    isPaymentSubmitForm = false;
    paymentMethodsList: any[] = [];
    paymentMethod: any;
    userList: any[] = [];
    tableData: any[] = [];
    bankList: any[] = [];
    isSubmitParams = false;
    formData: any = {
        chequenumber: '',
        chequedate: '',
        chequeamount: '',
        documentUpload: null,
        startdate: '',
        enddate: '',
    };

    salesSettlementParams: any = {
        customerId: null,
        page: 1,
        size: 10,
    };

    
    advanceLogParams: any = {
        customerId: null,
        page: 1,
        size: 10,
    };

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
        private router: Router,
        private appService: AppService,
        private route: ActivatedRoute
    ) {
        this.getAllCountryList();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const creditAllowedValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
            const creditAllowed = control.get('customerIscredit')?.value;
            const customerPaymentTermsId = control.get('customerPaymentTermsId')?.value;
            const customerCreditLimit = control.get('customerCreditLimit')?.value;
            if (creditAllowed === 1 && (!customerPaymentTermsId || !customerCreditLimit)) {
                return {
                    customerPaymentTermsId: !customerPaymentTermsId ? true : null,
                    customerCreditLimit: !customerCreditLimit ? true : null,
                };
            }
            return null;
        };
        this.customerContactParams = this.fb.group({
            customerContactSalutation: ['1', Validators.required],
            customerContactName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z\s]+$/)]],
            customerContactEmail: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(10), Validators.email]],
            customerContactCountryCode: ['971'],
            customerContactPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
            custAddressPrimary: [0],
        });
        this.createCustomerParams = this.fb.group(
            {
                customerId: [''],
                customerType: ['', [Validators.required]],
                customerCompanyName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4)]],
                customerContactName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4)]],
                customerCountryCode: ['971'],
                customerContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(1)]],
                customerContactEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
                customerIsIncentive: [true, Validators.required],
                customerCompany: [Object],
                customerCompanyId: ['', Validators.required],
                customerPAN: ['', Validators.pattern('[0-9]+')],
                customerTaxNumber: ['', [Validators.pattern('[0-9]+')]],
                customerCurrency: [Object],
                customerCurrencyId: ['', [Validators.required]],
                customerPaymentMethod: [''],
                customerDiscount: ['0', Validators.pattern('^[0-9]+(\\.[0-9]{1,2})?$')],
                customerIscredit: [this.creditAllowed],
                customerPaymentTermsId: [''],
                customerPaymentTerms: [Object],
                customerCreditLimit: [''],
                customerCreditLReached: [''],
                customerCreditBalance: [''],
                customerStatusFlag: [false],
                customerAddress: [Object, [Validators.required]],
                customerContacts: [],
                customerAdvance: [],
                customerIsVAT: [true],
                customerIsVATValue: [1],
                custCountryId: [1],
                customerCountry: [Object],
                customerCCEmails: [''],
                customerToEmail: [''],
                customerIsLoginNeeded: [false],
                customerIsInvoiceNeeded: [false],
                customerIspartnumberFlag: [false],
                customerIsAdvanceNeeded:[false],
                customerIsbrandFlag: [false],
                customerIstypeFlag: [false],
                loginEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
                loginPassword: ['', [Validators.maxLength(20)]],
                customeradvanceBalance:[0]
            },
            { validators: creditAllowedValidator }
        );
        this.createCustomerParams.get('customerCurrencyId')?.updateValueAndValidity();
        this.createCustomerParams.get('customerType')?.valueChanges.subscribe((value) => {
            this.toggleCustomerContactNameValidation(value);
        });
        this.reset_forum();
        this.reset_contactList();
        this.attachments_params();
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.onCompanyChange(this.selectedCompanyId);
            this.createCustomerParams.patchValue({
                customerCompany: this.companyList.find((item: any) => item.companyId == this.selectedCompanyId),
                customerCompanyId: this.selectedCompanyId.toString(),
            });
        }
    }

    getMaxLength(): number {
        const countryCode = this.createCustomerParams.get('customerCountryCode')?.value;
        if (countryCode === '971' || countryCode === '968') {
            return 9;
        }
        return 10;
    }

    custgetMaxLength(): number {
        const custCountryCode = this.customerContactParams.get('customerContactCountryCode')?.value;
        if (custCountryCode === '971' || custCountryCode === '968') {
            return 9;
        }
        return 10;
    }

    limitInput(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const maxLength = this.getMaxLength();
        if (input.value.length >= maxLength && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            event.preventDefault();
        }
    }

    custlimitInput(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const maxLength = this.custgetMaxLength();
        if (input.value.length >= maxLength && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            event.preventDefault();
        }
    }

    validateDecimalPlaces(event: any): void {
        let value = event.target.value;
        if (value === '' || value === '.') return;
        if (value.includes('.')) {
            let parts = value.split('.');
            if (parts[1].length > 2) {
                event.target.value = `${parts[0]}.${parts[1].substring(0, 2)}`;
                this.createCustomerParams.patchValue({ customerDiscount: event.target.value }, { emitEvent: false });
            }
        }
    }

    restrictInput(event: KeyboardEvent): boolean {
        const input = event.target as HTMLInputElement;
        const key = event.key;
        const value = input.value;
        if (!/[0-9.]/.test(key) && key !== 'Backspace') {
            event.preventDefault();
            return false;
        }
        if (key === '.' && value.includes('.')) {
            event.preventDefault();
            return false;
        }
        const parts = value.split('.');
        if (parts.length === 2 && parts[1].length >= 2) {
            event.preventDefault();
            return false;
        }
        return true;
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

    ngOnInit(): void {
        this.getAllCompanyList();
        this.gellAllCurrency();
        this.getPaymentTerms();
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedTab = 'payment';
        } else {
            this.selectedTab = 'credit';
        }
        this.createCustomerParams.get('customerType')?.valueChanges.subscribe((value) => {
            this.isIndividual = value === '2';
        });
        this.createCustomerParams.get('customerIscredit')?.valueChanges.subscribe((value) => {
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
        this.updateValidators(this.createCustomerParams.get('customerIscredit')?.value);
        this.route.queryParams.subscribe((params) => {
            this.customerId = Number(atob(atob(params['param'])));
            this.salesSettlementParams.customerId = this.customerId;
        });
        if (this.customerId != 0) {
            this.getCustomerById();
            this.getCustomerSalesByCustomerId();
            this.selectTab(this.selectedTab);
        }
        setTimeout(() => {
            this.isLoading = false;
        }, 600);
    }

    getSalesOrderListBycustomerId() {
        this.isLoadingSalesOrders = true;
        if (!this.salesSettlementParams.customerId) {
            console.warn('Customer ID is missing. Skipping API call.');
            return;
        }
        this.salesOrderList = [];
        this.service.getSalesOrderListBycustomerId(this.salesSettlementParams).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.salesOrderPage = rData.data;
                this.salesOrderList = rData.data.content;
                this.salesOrderTotal = rData.data.totalElements;
                this.isLoadingSalesOrders = false;
            } else {
                this.isLoadingSalesOrders = false;
            }
        });
    }

    onOrderPageChange(event: any): void {
        this.salesSettlementParams.page = event.page;
        this.salesSettlementParams.size = event.size;
        this.getSalesOrderListBycustomerId();
    }

    getSalesSettlementBycustomerId() {
        this.isLoadingSalesPayment = true;
        if (!this.salesSettlementParams.customerId) {
            console.warn('Customer ID is missing. Skipping API call.');
            return;
        }
        this.salesPaymentList = [];
        console.log('payment', this.salesSettlementParams);
        this.service.getSalesSettlementBycustomerId(this.salesSettlementParams).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.salesPaymentPage = rData.data;
                this.salesPaymentList = rData.data.content;
                this.advanceLogTotal = rData.data.totalElements;
                this.isLoadingSalesPayment = false;
            } else {
                this.isLoadingSalesPayment = false;
            }
        });
    }

    onPaymentPageChange(event: any): void {
        this.salesSettlementParams.page = event.page;
        this.salesSettlementParams.size = event.size;
        this.getSalesSettlementBycustomerId();
    }

    getCustomerSalesByCustomerId() {
        this.service.getCustomerSalesByCustomerId({ customerId: this.customerId }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.SalesTotalList = rData.data;
                console.log(this.SalesTotalList);
            }
        });
    }

    toggleCustomerContactNameValidation(customerType: any) {
        const customerContactNameControl = this.createCustomerParams.get('customerContactName');
        const customerCompanyNameControl = this.createCustomerParams.get('customerCompanyName');
        if (customerType === '2') {
            customerContactNameControl?.setValidators([Validators.required, Validators.maxLength(60), Validators.minLength(4)]);
            customerCompanyNameControl?.clearValidators();
        } else {
            customerContactNameControl?.setValidators([Validators.maxLength(60), Validators.minLength(4)]);
            customerCompanyNameControl?.setValidators([Validators.required, Validators.maxLength(60), Validators.minLength(4)]);
        }
        customerContactNameControl?.updateValueAndValidity();
        customerCompanyNameControl?.updateValueAndValidity();
    }

    getCustomerById() {
        this.service.getCustomerDetailsById({ customerId: this.customerId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.contactList = rData.data?.customerContacts;
                this.advanceList = rData?.data?.customerAdvance;
                this.onCustomerCountryChange(rData.data.customerCountry?.countryId);
                this.createCustomerParams.patchValue({
                    custCountryId: rData.data.customerCountry?.countryId,
                    customerId: rData.data.customerId,
                    customerName: rData.data.customerName,
                    customerType: String(rData.data.customerType),
                    customerCompanyName: rData.data?.customerCompanyName?this.toCamelCase(rData.data?.customerCompanyName):null,
                    customerContactName: rData.data.customerContactName,
                    customerContactEmail: rData.data.customerContactEmail,
                    customerContactNumber: rData.data.customerContactNumber,
                    customerIsIncentive: rData.data.customerIsIncentive,
                    customerPhone: rData.data.customerPhone,
                    customerWhatsApp: rData.data.customerWhatsApp,
                    customerCountryCode: rData.data.customerCountryCode,
                    customerWbCountryCode: ['971'],
                    customerEmail: rData.data.customerEmail,
                    customerCompany: rData.data.customerCompany,
                    customerCompanyId: rData.data.customerCompany.companyId,
                    customerCountry: rData.data.customerCountry ? rData.data.customerCountry : '',
                    customerState: rData.data.customerCity ? rData.data.customerCity : '',
                    customerCityId: rData.data.customerCity ? rData.data.customerCity.cityId : '',
                    customerAddres: '',
                    customerPAN: rData.data.customerPAN ? rData.data.customerPAN : '',
                    customerPaymentMethod: rData.data.customerPaymentMethod == 1 ? '1' : '2',
                    customerTaxNumber: rData.data.customerTaxNumber,
                    customerCurrency: rData.data.customerCurrency ? rData.data.customerCurrency : null,
                    customerCurrencyId: rData.data.customerCurrency ? rData.data.customerCurrency.currencyId : '',
                    customerDiscount: rData.data.customerDiscount,
                    customerPaymentTermsId: rData.data.customerPaymentTerms != null ? rData.data.customerPaymentTerms.paymentTermsId : '',
                    customerPaymentTerms: rData.data.customerPaymentTerms != null ? rData.data.customerPaymentTerms : '',
                    customerCreditLimit: rData.data.customerCreditLimit ? rData.data.customerCreditLimit.toFixed(2) : 0.0,
                    customerCreditLReached: rData.data.customerCreditLReached ? rData.data.customerCreditLReached.toFixed(2) : '0.00',
                    customerCreditBalance:
                        rData.data.customerCreditLimit && rData.data.customerCreditLReached
                            ? (parseFloat(rData.data.customerCreditLimit) - parseFloat(rData.data.customerCreditLReached)).toFixed(2)
                            : rData.data.customerCreditLimit,
                    customerStatusFlag: rData.data.customerStatusFlag,
                    customerIscredit: rData.data.customerIscredit ? '1' : '0',
                    customerIsVAT: rData.data.customerIsVAT,
                    customerIsVATValue: rData.data.customerIsVAT ? 1 : 0,
                    customerToEmail: rData.data.customerToEmail ?? '',
                    customerCCEmails: rData.data.customerCCEmails ?? '',
                    customerIsInvoiceNeeded: rData.data.customerIsInvoiceNeeded ?? false,
                    customerIspartnumberFlag: rData.data.customerIspartnumberFlag ?? false,
                    customerIsbrandFlag: rData.data.customerIsbrandFlag ?? false,
                    customerIstypeFlag: rData.data.customerIstypeFlag ?? false,
                    customerIsLoginNeeded: rData.data.customerIsLoginNeeded,
                    customerIsAdvanceNeeded:rData.data.customerIsAdvanceNeeded,
                    loginEmail: rData.data.loginEmail,
                    loginPassword: rData.data.loginPassword,
                    customeradvanceBalance:rData.data?.customeradvanceBalance
                    // customerCreditLReached:rData.data.customerCreditLReached ? rData.data.customerCreditLReached : rData.data.customerCreditLReached,
                });
                this.getCustomerAddressById(rData.data.customerAddress);
                this.add_attachment_data(rData.data.customerAttachments, true);
                // this.toggleCustomerTaxValidation(String(rData.data.customerType));
            }
        });
    }

    closeModal() {
        // this.pmethod = '';
        // this.paymentMethod = null;
        this.ReceiptPaymentMethodModal.close();
    }
    delete_advance(index: number) {}
    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    getCustomerAddressById(customerAddress: any = []) {
        customerAddress.map(
            (address: {
                custAddressId: any;
                custAddressDetails: any;
                custAddressPrimary: any;
                custAddressCity: { cityId: any; cityState: { stateCountry: { countryId: any }; stateId: any } };
                custAddressBuildingName: string;
                custAddressStreetName: string;
                custAddressLandMark: string;
                custAddressType: any;
            }) => {
                this.reset_forum();
                this.billingAddressParams.patchValue({
                    custAddressId: address.custAddressId,
                    custAddressDetails: address.custAddressDetails,
                    custAddressCity: address.custAddressCity,
                    custAddressCityID: address.custAddressCity.cityId,
                    customerCountry: address.custAddressCity.cityState.stateCountry.countryId,
                    customerState: address.custAddressCity.cityState.stateId,
                    custAddressPrimary: address.custAddressPrimary,
                    custAddressBuildingName: address.custAddressBuildingName,
                    custAddressStreetName: address.custAddressStreetName,
                    custAddressLandMark: address.custAddressLandMark,
                    custAddressType: address.custAddressType == false ? false : true,
                });
                this.billingAddressList.push(this.billingAddressParams.value);
            }
        );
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

    // toggleCustomerTaxValidation(customerType: string): void {
    //   const taxControl = this.createCustomerParams.get('customerTaxNumber');
    //   if (customerType === '1') {
    //     //company
    //     taxControl?.setValidators([
    //       Validators.required,
    //       Validators.maxLength(15),
    //       Validators.minLength(15),
    //       Validators.pattern('[0-9]+')
    //     ]);
    //   } else {
    //     //Individual
    //     taxControl?.clearValidators();
    //   }
    //   taxControl?.updateValueAndValidity();
    // }

    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data.organisationCompanys;
                if (this.userRoleLevel == 5) {
                    this.createCustomerParams.patchValue({
                        customerCompany: this.companyList.find((item: any) => item.companyId == this.selectedCompanyId),
                        customerCompanyId: this.selectedCompanyId,
                    });
                }
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
            }
        });
    }

    onCompanyChange(event: any) {
        if (event) {
            this.createCustomerParams.patchValue({
                customerCompanyId: event,
                customerCompany: this.companyList.find((item: any) => item.companyId === parseInt(event)),
            });
        }
    }

    onCustomerTypeChange(event: any): void {
        const selectedValue = event?.value || event;
        // this.toggleCustomerTaxValidation(selectedValue);
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            if (selectedValue) {
                this.selectedTab = 'payment';
                this.contactList = [];
            }
        } else {
            if (selectedValue) {
                this.selectedTab = 'credit';
                this.contactList = [];
            }
        }
    }

    getPaymentTerms() {
        this.service.payment_term_list({ companyId: 1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentTermsList = rData.data;
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
            }
        });
    }

    onPaymentTermsChange($event: any) {
        if ($event) {
            this.createCustomerParams.patchValue({
                customerPaymentTermsId: $event,
                customerPaymentTerms: this.paymentTermsList.find((term: any) => term.paymentTermsId === parseInt($event)),
            });
        }
    }

    toggleDetailsModal() {
        this.showDetailsModal.open();
    }

    gellAllCurrency() {
        this.service.get_all_currency().subscribe((rdata) => {
            if (rdata.status == 'Success') {
                this.currencyList = rdata.data;
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
            }
        });
    }

    onCurrencyChange(event: any) {
        if (event) {
            this.createCustomerParams.patchValue({
                customerCurrencyId: event,
                customerCurrency: this.currencyList.find((item: any) => item.currencyId === parseInt(event)),
            });
        }
    }

    getAllCountryList() {
        this.service.get_all_country().subscribe((rdata) => {
            if (rdata.status == 'Success') {
                this.countryList = rdata.data;
                if (this.customerId != 0) {
                    this.createCustomerParams.patchValue({
                        custCountryId: rdata.data[0].countryId,
                        customerCountry: rdata.data[0],
                        customerIsVAT: rdata.data[0].countryIsVATFlag,
                    });
                }
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'danger');
            }
        });
    }

    onCustomerCountryChange(countryId: string) {
        if (countryId) {
            const country = this.countryList.find((item: any) => item.countryId === parseInt(countryId));
            this.createCustomerParams.patchValue({
                custCountryId: countryId,
                customerCountry: country,
                customerIsVAT: country?.countryIsVATFlag == 1 ? false : true,
            });
        }
    }

    onCountryChange(countryId: string) {
        if (countryId) {
            this.createCustomerParams.patchValue({
                custCountryId: countryId,
                customerCountry: this.countryList.find((item: any) => item.countryId === parseInt(countryId)),
                // customerCountryCode:this.countryList.find((item: any) => item.countryId === parseInt(countryId)).countryPhonecode,
                customerIsVAT: this.countryList.find((item: any) => item.countryId === parseInt(countryId)).countryIsVATFlag,
            });
            this.service.get_all_state(countryId).subscribe((rdata) => {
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
            this.service.get_all_city(stateId).subscribe((rdata) => {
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
            this.billingAddressParams.patchValue({
                customerCityId: event,
                custAddressCity: this.cityList.find((city: any) => city.cityId === parseInt(event)),
            });
        }
    }

    hasCreditAllowed() {}

    hasPaymentSettingsErrors(): boolean {
        const controls = this.createCustomerParams.controls;
        return (this.isSubmitForm && controls['customerCurrencyId'].errors !== null) || controls['customerPaymentMethod'].errors !== null;
    }

    toggle_multiple_contact() {
        this.iscontactListSubmitForm = false;
        this.MultipleContactModal.open();
    }

    get paymentData(): FormArray {
        return this.paymentForm.get('paymentData') as FormArray;
    }
    addPaymentDetails(): void {
        this.isPaymentSubmitForm = true;
        const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
        if (paymentMethod === 1) {
            const requiredFields = ['paymentMethod', 'advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 2) {
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 3) {
            const requiredFields = ['paymentBank', 'advanceChequeNumber', 'paymentExpiryDate', 'advanceAmount', 'advanceReceivedDate'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 4) {
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 5) {
            const requiredFields = ['advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 6) {
            // Amazon (same as Card)
            const requiredFields = ['advanceTransactionNumber', 'advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else if (paymentMethod === 7) {
            // Contra Entry (same as Cash)
            const requiredFields = ['paymentMethod', 'advanceReceivedDate', 'advanceAmount'];
            let isValid = true;
            requiredFields.forEach((field) => {
                const control = this.paymentForm.get(field);
                if (control?.invalid) {
                    control.markAsTouched();
                    isValid = false;
                }
            });
            if (!isValid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        } else {
            if (!this.paymentForm.valid) {
                this.appService.createToast('Please enter required fields.', 'warning');
                return;
            }
        }
        let totalpaying = 0.0;
        if (this.tableData.length > 0) {
            totalpaying = this.tableData.reduce((acc, control) => {
                return acc + parseFloat(control.amount);
            }, 0);
        }
        totalpaying += this.paymentForm.get('advanceAmount')?.value;
        // if (totalpaying > this.createSalesParams.value.salesorderAmount) {
        //     this.appService.createToast('Enter a valid amount', 'warning');
        //     return;
        // }
        this.totaladvanceAmount = totalpaying;
        const row = {
            paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
            receiverName: this.getReceiverName(this.paymentForm.get('advanceCreatedBy')?.value),
            cardNumber: this.paymentForm.get('advanceCardNumber')?.value || '',
            cardName: this.paymentForm.get('advanceCardName')?.value || '',
            referenceNumber: this.paymentForm.get('advanceReferenceNumber')?.value || '',
            bankName: this.paymentForm.get('paymentBank')?.value || null,
            chequeNumber: this.paymentForm.get('advanceChequeNumber')?.value || '',
            transactionNumber: this.paymentForm.get('advanceTransactionNumber')?.value || '',
            chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
            amount: this.paymentForm.get('advanceAmount')?.value || '',
        };
        this.tableData.push(row);
        const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
        const ReceiverDetails = this.userList.find((usr) => usr.userId === this.paymentForm.get('advanceCreatedBy')?.value);
        this.paymentData.push(
            this.fb.group({
                paymentSalesId: '',
                advanceCardNumber: this.paymentForm.get('advanceCardNumber')?.value || '',
                advanceCardName: this.paymentForm.get('advanceCardName')?.value || '',
                advanceReferenceNumber: this.paymentForm.get('advanceReferenceNumber')?.value || '',
                advanceTransactionNumber: this.paymentForm.get('advanceTransactionNumber')?.value || '',
                advanceReceivedDate: this.paymentForm.get('advanceReceivedDate')?.value || new Date(),
                advanceAmount: this.paymentForm.get('advanceAmount')?.value || '',
                advancepaymentType: selectedMethod,
                advanceNote: this.paymentForm.get('advanceNote')?.value || '',
                paymentBank: this.paymentForm.get('paymentBank')?.value || null,
                advanceChequeNumber: this.paymentForm.get('advanceChequeNumber')?.value || '',
                paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                paymentReceivedBy: ReceiverDetails,
            })
        );
        this.paymentForm.patchValue({
            paymentMethod: '',
            paymentBank: null,
            advanceChequeNumber: '',
            advanceCardNumber: '',
            advanceReferenceNumber: '',
            advanceCardName: '',
            advanceTransactionNumber: '',
            paymentExpiryDate: '',
            advanceAmount: '',
            paymentMethodIsReferenceNumber: false,
            paymentMethodIsCardName: false,
            paymentMethodIsCardNumber: false,
            paymentMethodIsTransactionNumber: false,
            paymentMethodIsBankName: false,
            paymentMethodIsChequeNumber: false,
            paymentMethodIsExpiryDate: false,
        });
    }
    toggle_add_advance() {
        // this.iscontactListSubmitForm = false;
        this.paymentForm = this.fb.group({
            paymentId: [null],
            paymentCustomer: [Object, Validators.required],
            paymentSalesId: [Object, Validators.required],
            advanceTransactionNumber: ['', Validators.required],
            advanceCardNumber: [''],
            advanceCardName: [''],
            advanceReferenceNumber: [''],
            advanceReceivedDate: [new Date(), Validators.required],
            advanceNote: [''],
            advanceAmount: [null, [Validators.required, Validators.min(0)]],
            paymentBranch: [null, Validators.required],
            advancepaymentType: [Object, Validators.required],
            paymentTypeName: [''],
            paymentMethod: ['', Validators.required],
            advanceCreatedBy: ['', Validators.required],
            receiverName: [''],
            paymentReceivedBy: [Object],
            advanceChequeNumber: [''],
            advanceCustomer: [Object],
            paymentExpiryDate: ['', Validators.required],
            advancepaymentBankId: [null],
            paymentBank: [null],
            paymentMethodIsCardNumber: [false],
            paymentMethodIsCardName: [false],
            paymentMethodIsBankName: [false],
            paymentMethodIsReferenceNumber: [false],
            paymentMethodIsChequeNumber: [false],
            paymentMethodIsExpiryDate: [false],
            paymentMethodIsTransactionNumber: [false],
            paymentData: this.fb.array([]),
            paymentContactId: [],
            paymentContactName: [''],
            paymentContactNumber: [''],
        });
        this.service.payment_method_list_Sales().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentMethodsList = rData.data;
            }
        });
        this.ReceiptPaymentMethodModal.open();
    }

    toggle_create_address() {
        this.reset_forum();
        this.BillingAddressModal.open();
    }

    add_customer_address() {
        this.isSubmitbillingAddressParams = true;
        if (this.billingAddressParams.valid) {
            this.billingAddressParams.value['custAddressPrimary'] = this.billingAddressList.length == 0 ? 1 : 0;
            this.billingAddressList.push(this.billingAddressParams.value);
            this.BillingAddressModal.close();
            this.reset_forum();
        }
    }

    toggle_edit_address(addressDetails: any, addressListID: any) {
        this.reset_forum();
        if (this.customerId != 0) {
            this.onCountryChange(addressDetails.customerCountry);
            this.onStateChange(addressDetails.customerState);
            this.onCityChange(addressDetails.custAddressCityID);
        }
        this.billingAddressParams.patchValue({
            custAddressId: addressDetails.custAddressId ? addressDetails.custAddressId : [''],
            custAddressDetails: addressDetails.custAddressDetails ? addressDetails.custAddressDetails : '',
            custAddressCity: addressDetails.custAddressCity ? addressDetails.custAddressCity : [''],
            custAddressCityID: addressDetails.custAddressCityID ? addressDetails.custAddressCityID : [''],
            customerCountry: addressDetails.customerCountry ? addressDetails.customerCountry : [''],
            customerState: addressDetails.customerState ? addressDetails.customerState : [''],
            custAddressPrimary: addressDetails.custAddressPrimary ? addressDetails.custAddressPrimary : '',
            custAddressBuildingName: addressDetails.custAddressBuildingName ? addressDetails.custAddressBuildingName : '',
            custAddressStreetName: addressDetails.custAddressStreetName ? addressDetails.custAddressStreetName : '',
            custAddressLandMark: addressDetails.custAddressLandMark ? addressDetails.custAddressLandMark : '',
            custAddressType: !!addressDetails.custAddressType,
        });
        this.edit_address = true;
        this.addressListID = addressListID;
        this.BillingAddressModal.open();
    }

    patchEdited_adrress() {
        this.isSubmitbillingAddressParams = true;
        if (this.billingAddressParams.valid) {
            this.billingAddressList[this.addressListID] = this.billingAddressParams.value;
            this.isSubmitbillingAddressParams = false;
            this.BillingAddressModal.close();
        }
    }

    paymentSettingsParams(params: any) {
        this.createCustomerParams.patchValue({
            customerPAN: params.customerPAN,
            customerTaxNumber: params.customerTaxNumber,
            customerCurrency: params.customerCurrency,
            customerCurrencyId: params.customerCurrencyId,
            customerPaymentMethod: params.customerPaymentMethod,
            customerDiscount: params.customerDiscount,
            creditAllowed: params.creditAllowed,
            customerPaymentTerms: params.customerPaymentTerms,
            customerCreditLimit: params.customerCreditLimit,
        });
    }

    reset_forum() {
        this.isSubmitbillingAddressParams = false;
        this.edit_address = false;
        this.billingAddressParams = this.fb.group({
            custAddressId: [''],
            custAddressDetails: [''],
            custAddressCity: ['', [Validators.required]],
            custAddressCityID: ['', [Validators.required]],
            customerCountry: ['', [Validators.required]],
            customerState: ['', [Validators.required]],
            custAddressPrimary: [0],
            custAddressBuildingName: ['', [Validators.required, Validators.maxLength(100), Validators.pattern('^[a-zA-Z0-9 ,./\\\\\\-\\n]+$')]],
            custAddressStreetName: [''],
            custAddressLandMark: [''],
            custAddressType: [false],
        });
    }

    attachments_params() {
        const currentDate = new Date();
        this.today = currentDate.toISOString().split('T')[0];
        this.attach_valid = false;
        this.attachmentParams = this.fb.group({
            customerAttachmentId: [''],
            customerAttachmentType: ['0'],
            customerAttachmentfile: [null, this.fileValidator.bind(this)],
            customerAttachmentDate: ['', Validators.required],
            customerAttachmentNumber: ['', [Validators.required]],
            customerAttachmentAmount: ['', [Validators.required]],
            customerAttachmentStatus: ['0'],
            customerAttachments: '',
        });
    }

    onFileChanged(event: any) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                this.attachmentUrl = reader.result;
                this.attachment = file;
                this.hasAttachment = true;
            };
            reader.readAsDataURL(file);
            this.attachmentParams.patchValue({
                customerAttachmentfile: file,
            });
        }
    }

    saveChequeDetails() {
        this.isattachmentSubmitParams = true;
        if (this.attachmentParams.valid) {
            this.attach_valid = true;
            this.createCustomerParams.patchValue({
                customerAttachments: this.attachmentParams.value,
            });
            this.attach_valid = true;
            this.add_attachment_data(this.attachmentParams.value, false);
            this.hasAttachment = true;
            this.showDetailsModal.close();
        }
    }

    add_attachment_data(attachmentParams: any, type: boolean) {
        if (type == false) {
            let chequetableData = {
                customerAttachmentNumber: attachmentParams['customerAttachmentNumber'],
                customerAttachmentDate: attachmentParams['customerAttachmentDate'],
                customerAttachmentAmount: attachmentParams['customerAttachmentAmount'],
                customerAttachmentType: attachmentParams['customerAttachmentType'],
            };
            this.chequetableData.push(chequetableData);
        } else {
            attachmentParams.map(
                (attachmentParams: {
                    customerAttachmentDate: any;
                    customerAttachmentNumber: any;
                    customerAttachmentAmount: any;
                    customerAttachmentType: any;
                    customerAttachmentUrl: any;
                }) => {
                    const dateObject = new Date(attachmentParams.customerAttachmentDate);
                    const formattedDate = dateObject.toISOString().substring(0, 10);
                    let chequetableData = {
                        customerAttachmentNumber: attachmentParams['customerAttachmentNumber'],
                        customerAttachmentDate: this.formatDate(formattedDate),
                        customerAttachmentAmount: attachmentParams['customerAttachmentAmount'],
                        customerAttachmentType: attachmentParams['customerAttachmentType'],
                        customerAttachmentUrl: attachmentParams['customerAttachmentUrl'],
                    };
                    this.chequetableData.push(chequetableData);
                }
            );
        }
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    delete_attachment_data(attachment_id: any) {
        this.chequetableData.splice(attachment_id, 1);
        this.attachments_params();
    }

    fileValidator(control: FormControl): { [key: string]: any } | null {
        const file = control.value;
        if (file) {
            const allowedTypes = ['image/jpeg', 'image/png'];
            const maxSize = 5 * 1024 * 1024; // 5 MB
            if (!allowedTypes.includes(file.type)) {
                return { invalidFileType: true };
            }
            if (file.size > maxSize) {
                return { invalidFileSize: true };
            }
        }
        return null;
    }

    save_attachments(customer_id: any) {
        const formData = new FormData();
        const date = this.attachmentParams.value['customerAttachmentDate'];
        const formattedDate = this.formatDateToLocalDateTime(date);
        this.attachmentParams.patchValue({
            customerAttachmentDate: formattedDate,
            customerAttachments: customer_id,
        });
        for (const key in this.attachmentParams.controls) {
            if (this.attachmentParams.controls.hasOwnProperty(key)) {
                const value = this.attachmentParams.get(key)?.value;
                formData.append(key, value);
            }
        }
        this.service.customer_attachment_upload(formData).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                return;
            } else if (rData.statusCode === 1008) {
            }
        });
    }

    formatDateToLocalDateTime(date: any): string {
        const parsedDate = new Date(date);
        const year = parsedDate.getFullYear();
        const month = (parsedDate.getMonth() + 1).toString().padStart(2, '0');
        const day = parsedDate.getDate().toString().padStart(2, '0');
        const hours = parsedDate.getHours().toString().padStart(2, '0');
        const minutes = parsedDate.getMinutes().toString().padStart(2, '0');
        const seconds = parsedDate.getSeconds().toString().padStart(2, '0');
        const milliseconds = parsedDate.getMilliseconds().toString().padStart(3, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}.${milliseconds}`;
    }

    toggleshowpaySettingsModal(paysettingsId: any, type: string) {
        this.showpaySettingsForm = [];
        if (type === '0') {
            this.showpaySettingsForm = this.chequetableData[paysettingsId];
        }
        this.showpaySettingsModal.open();
    }

    createMultipleContact() {
        this.iscontactListSubmitForm = true;
        if (this.customerContactParams.valid) {
            this.customerContactParams.value['customerContactPrimary'] = this.contactList.length == 0 ? 1 : 0;
            this.contactList.push(this.customerContactParams.value);
            this.reset_contactList();
            this.MultipleContactModal.close();
        }
    }

    reset_contactList() {
        this.customerContactParams = this.fb.group({
            customercontactId: [''],
            customerContactName: ['', [Validators.required]],
            customerContactSalutation: ['1'],
            customerContactPhone: ['', [Validators.required]],
            customerContactCountryCode: ['971'],
            customerContactEmail: ['', [Validators.required, Validators.email]],
            customerContactPrimary: [0],
        });
    }

    onChangeReceiver(event: any) {
        this.paymentForm.patchValue({
            paymentReceivedBy: event,
            advanceCreatedBy: event.userId,
        });
    }
    getPaymentMethodName(paymentMethodId: number): string {
        const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
        return method ? method.paymentMethodName : '';
    }

    getReceiverName(advanceCreatedBy: number): string {
        const receiver = this.userList.find((u) => u.userId === advanceCreatedBy);
        return receiver ? receiver.userName : '';
    }
    removePaymentRow(i: any) {
        this.totaladvanceAmount = this.totaladvanceAmount - this.tableData[i].amount;
        this.tableData.splice(i, 1);
        this.paymentData.removeAt(i);
    }
    onBankChange(data: any) {
        this.paymentForm.patchValue({
            paymentBank: data,
        });
    }
    delete_contact(contact_id: any) {
        this.contactList.splice(contact_id, 1);
    }

    set_address_primary(index: any) {
        this.billingAddressList = this.billingAddressList.map((address: any, i: any) => ({
            ...address,
            custAddressPrimary: i === index ? 1 : 0,
        }));
    }

    set_contact_primary(index: any) {
        this.contactList = this.contactList.map((contact: any, i: any) => ({
            ...contact,
            customerContactPrimary: i === index ? 1 : 0,
        }));
    }

    createCustomer() {
        this.isSubmitForm = true;
        this.is_btn_active = true;
        this.createCustomerParams.patchValue({
            customerAddress: this.billingAddressList,
            customerContacts: this.contactList,
        });
        const isValidForm = this.createCustomerParams.valid && this.billingAddressList.length !== 0;
        if (isValidForm) {
            const isCreditAllowed = this.createCustomerParams.get('customerIscredit')?.value !== '0';
            this.createCustomerParams.patchValue({
                customerIscredit: isCreditAllowed,
            });
            if (!isCreditAllowed) {
                this.createCustomerParams.patchValue({
                    customerPaymentTerms: null,
                    customerPaymentTermsId: null,
                });
            }
            const params = this.createCustomerParams.value;
            if (params.customerCountry?.countryCode !== 'AE') {
                this.createCustomerParams.patchValue({
                    customerIsVAT: false,
                });
            }
            if (this.customerId === 0) {
                this.service.customer_creation(this.createCustomerParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (this.createCustomerParams.value['customerPaymentTermsId']) {
                            this.save_attachments(rData.data);
                        }
                        this.router.navigate(['/access-module/sales/customer-list']);
                        this.appService.createToast('Customer Created Successfully', 'success');
                    } else if (rData.statusCode === 1008) {
                        this.appService.createToast('Enter Required field', 'danger');
                        this.is_btn_active = false;
                    }
                });
            } else {
                this.createCustomerParams.patchValue({ customerAddress: this.billingAddressList });
                this.service.customer_update(this.createCustomerParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (this.createCustomerParams.value['customerPaymentTermsId'] && this.chequetableData.length > 0 && this.attachmentParams.valid) {
                            this.save_attachments(rData.data.customerId);
                        }
                        this.router.navigate(['/access-module/sales/customer-list']);
                        this.appService.createToast('Customer Updated Successfully', 'success');
                    } else if (rData.statusCode === 1008) {
                        this.is_btn_active = false;
                        this.appService.createToast('Enter Required field', 'danger');
                        this.createCustomerParams.patchValue({
                            supplierIscreditallowed: this.createCustomerParams.get('customerIscredit')?.value === true ? '1' : '0',
                        });
                    }
                });
            }
        } else {
            this.is_btn_active = false;
            this.appService.createToast('Validation error: Please check required fields', 'danger');
            this.logFormValidationErrors(this.createCustomerParams);
        }
    }

    onToggle(event: any) {
        const isChecked = (event.target as HTMLInputElement).checked;
        const customerStatusFlag = !isChecked;
        if (customerStatusFlag) {
            Swal.fire({
                title: 'Are you sure?',
                text: 'Change the current status of the vendor?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes',
            }).then((result) => {
                if (result.isConfirmed) {
                    this.service.customer_inactive({ customerId: this.customerId }).subscribe((rData: any) => {
                        if (rData.status === 'Success') {
                            this.createCustomerParams.get('customerStatusFlag')?.setValue(customerStatusFlag);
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
            this.service.customer_inactive({ customerId: this.customerId }).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.createCustomerParams.get('customerStatusFlag')?.setValue(customerStatusFlag);
                    this.appService.createToast('Status changed to active', 'success');
                } else {
                    event.target.checked = !isChecked;
                }
            });
        }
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

    delete_address(addressId: any) {
        this.billingAddressList.splice(addressId, 1);
    }

    selectTab(tab: string) {
        this.selectedTab = tab;
        if (tab === 'order_history' && !this.orderLoaded) {
            this.getSalesOrderListBycustomerId();
            this.orderLoaded = true;
        }
        if (tab === 'payment_history' && !this.paymentLoaded) {
            this.getSalesSettlementBycustomerId();
            this.paymentLoaded = true;
        }
        if (tab === 'advance_history' && !this.advanceLoaded) {
            this.getAdvanceLogBycustomerId();
            this.advanceLoaded = true;
        }
    }
getAdvanceLogBycustomerId(){
    this.advanceLogParams.customerId = this.customerId;
        this.service.getAdvanceLogBycustomerId(this.advanceLogParams).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.salesPaymentPage = rData.data;
                this.customerAdvanceLog = rData.data.content;
                console.log("-------creeeeeee-----",this.customerAdvanceLog)
                this.advanceLogTotal = rData.data.totalElements;
                this.isLoading = false;
            } else {
                this.isLoading= false;
            }
        });


}
    onSubmit() {
        console.log('-----------input---------', this.paymentData.value);
        this.advanceList = this.paymentData.value;
        this.createCustomerParams.patchValue({
            customerAdvance: this.paymentData.value,
        });
        this.ReceiptPaymentMethodModal.close();
    }
    toUpperCase(text: string): string {
        return text.toUpperCase();
    }
    toggleConditionalFields(paymentMethod: any) {
        if (paymentMethod && paymentMethod.paymentMethodIsChequeNumber) {
            this.paymentForm.get('advanceChequeNumber')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('advanceChequeNumber')?.clearValidators();
        }
        if (paymentMethod && paymentMethod.paymentMethodIsExpiryDate) {
            this.paymentForm.get('paymentExpiryDate')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentExpiryDate')?.clearValidators();
        }
        if (paymentMethod && paymentMethod.paymentMethodIsBankName) {
            this.paymentForm.get('paymentBank')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentBank')?.clearValidators();
        }
        this.paymentForm.get('advanceChequeNumber')?.updateValueAndValidity();
        this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
        this.paymentForm.get('paymentBank')?.updateValueAndValidity();
        this.paymentForm.patchValue({
            advancepaymentType: paymentMethod,
            paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
            paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
            paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
            paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
            paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
            paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
            paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
        });
    }
    onChangePaymentMethod(event: any) {
        if (event) {
            const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === event);
            this.service.get_user_list().subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.userList = rData.data.map((item: any) => {
                        return {
                            ...item,
                            userNameView: this.toUpperCase(item.userName),
                        };
                    });
                    const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
                    const matchingUser = this.userList.find((user) => String(user.userId) === localUserId);
                    if (matchingUser) {
                        this.paymentForm.patchValue({ advanceCreatedBy: matchingUser.userId });
                    } else {
                    }
                }
            });
            if (event == 3 || event == 4) {
                this.service.getBankList().subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.bankList = rData.data;
                    }
                });
            }
            this.toggleConditionalFields(selectedMethod);
        }
    }
}
