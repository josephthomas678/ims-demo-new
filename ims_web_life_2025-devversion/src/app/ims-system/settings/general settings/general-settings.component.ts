import { Component, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators, ValidationErrors, AbstractControl, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-general-settings',
    templateUrl: './general-settings.component.html',
    styleUrls: ['./general-settings.component.css'],
})

export class GeneralSettingsComponent implements OnInit {

    @ViewChild('PricingStandardModal') PricingStandardModal!: ModalComponent;
    @ViewChild('NofDaysModal') NofDaysModal!: ModalComponent;
    @ViewChild('TaxingSchemeModal') TaxingSchemeModal!: ModalComponent;
    @ViewChild('PaymentTermsModal') PaymentTermsModal!: ModalComponent;
    @ViewChild('PaymentMethodsModal') PaymentMethodsModal!: ModalComponent;
    @ViewChild('ExpenseModal') ExpenseModal!: ModalComponent;
    @ViewChild('SalesAvailabilityModal') SalesAvailabilityModal!: ModalComponent;
    @ViewChild('SalesMarginModal') SalesMarginModal!: ModalComponent;
    @ViewChild('POTypeModal') POTypeModal!: ModalComponent;
    @ViewChild('SequenceGeneratorModal') SequenceGeneratorModal!: ModalComponent;
    @ViewChild('PurchaseConfigModal') PurchaseConfigModal!: ModalComponent;
    @ViewChild('SalesMarginSettingsModal') SalesMarginSettingsModal!: ModalComponent;
    @ViewChild('EmailTemplateListModal') EmailTemplateListModal!: ModalComponent;
    @ViewChild('PermittedIpListModal') PermittedIpListModal!: ModalComponent;
    activeTab = 'global';
    tab21: string = 'home';
    taxingSchemeParams!: FormGroup;
    paymentTermsParams!: FormGroup;
    paymentMethodsParams!: FormGroup;
    expenseParams!: FormGroup;
    poTypeParams!: FormGroup;
    salesAvailabilityParams!: FormGroup;
    salesMarginParams!: FormGroup;
    sequenceGeneratorParams!: FormGroup;
    purchaseConfigParams!: FormGroup;
    settingsForm!: FormGroup;
    settingsStandardParams!: FormGroup;
    permittedIPParams!: FormGroup;
    isSubmitForm = false;
    isPaymentTermsSubmitForm = false;
    isPaymentMethodsSubmitForm = false;
    isExpenseSubmitForm = false;
    isPOTypeSubmitForm = false;
    isSalesAvailabilitySubmitForm = false;
    isSalesMarginSubmitForm = false;
    isPricingStandardSubmitForm = false;
    isSequenceGeneratorSubmitForm = true;
    is_btn_active: boolean = false;
    showAddForm = false;
    showAvailabilityForm = false;
    showMarginForm = false;
    showStandardForm = false;
    showpermittedForm = false;
    sequenceGeneratorForm = true;
    subTotal: number = 100;
    freight: number = 20;
    taxingNameValue: string = '';
    taxingRateValue: number = 0;
    companyList: any[] = [];
    allcompanyList: any[] = [];
    taxingSchemeList: any[] = [];
    is_edit: boolean = false;
    is_sales_edit: boolean = false;
    is_standard_edit: boolean = false;
    is_ip_edit: boolean = false;
    create_paymentTermsList: any = [];
    paymentTermsList: any = [];
    isSwitchChecked: boolean = false;
    isCustomerChecked: boolean = false;
    isSalesmanChecked: boolean = false;
    isWIPChecked: boolean = false;
    create_POList: any = [];
    poList: any = [];
    expenseTypeList: any = [];
    allSalesAvailabilityList: any = [];
    allSalesMarginList: any = [];
    allSequenceList: any = [];
    paymentMethodsList: any = [];
    create_paymentMethodsList: any = [];
    create_expenseTypeList: any = [];
    salesAvailabilityList: any = [];
    salesMarginList: any[] = [];
    sequenceGeneratorList: any = [];
    allPricingStandardList: any = [];
    branchList: any[] = [];
    PricingStandardList: any = [];
    is_valid = true;
    isSubmit = false;
    isShowbuffer = false;
    isConfigVisible: boolean = false;
    companySelected: boolean = false;
    salesMarginForm!: FormGroup;
    itemsLoad: boolean = true;
    templateList: any[] = [];
    permittedIpList: any[] = [];
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';

    PricingStandard = [
        { PSid: 1, PSname: 'INDIA', PScode: 'IND' },
        { PSid: 2, PSname: 'UAE', PScode: 'UAE' },
    ];

    cols: any[] = [
        { field: 'templateName', title: 'Title' },
        { field: 'emailTempCompany', title: 'Company' },
        { field: 'emailTempSourceType', title: 'Module' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];
    cols1: any[] = [
        { field: 'permitedipAddress', title: 'IP Address' },
        { field: 'permitedipDescription', title: 'Description' },
        { field: 'companyName', title: 'Company' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
    ];

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        public appService: AppService,
        private router: Router
    ) {
        this.taxingSchemeParams = this.fb.group({
            taxingSchemeId: [''],
            taxingSchemeName: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            // taxingName: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            taxingCompany: [Object],
            taxingCompanyId: ['', Validators.required],
            taxingRate: ['0.00'],
        });
        this.paymentTermsParams = this.fb.group({
            paymentTermsName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            paymentTermsDueDays: ['', [Validators.required]],
        });
        this.paymentMethodsParams = this.fb.group({
            paymentMethodId: [''],
            paymentMethodName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
        });
        this.poTypeParams = this.fb.group(
            {
                purchaseTypeName: ['', [Validators.required, Validators.maxLength(40), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
                purchaseTypePercentage: ['', [Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
                purchaseTypeEstimatedDays: [1],
                purchaseTypeIsCustomerFlag: [false],
                purchaseTypeIsSalesFlag: [false],
                purchaseTypeIsWipFlag: [false],
                purchaseTypeIsAdvanceFlag: [false],
            },
            { validators: this.percentageRequiredValidator }
        );
        this.expenseParams = this.fb.group({
            expenseName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
        });
        this.salesAvailabilityParams = this.fb.group({
            salesAvailabilityNoOfDays: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4)]],
        });
        this.sequenceGeneratorParams = this.fb.group({
            sequenceId: [''],
            purchaseOrderCompany: [Object],
            purchaseOrderCompanyId: ['', Validators.required],
            sequenceBranch: [Object, Validators.required],
            purchaseOrderBranchId: [null, Validators.required],
            sequencePO: ['', [Validators.required]],
            sequencePOPrefix: ['', [Validators.required]],
            sequenceCostSheet: ['', [Validators.required]],
            sequenceCostSheetPrefix: ['', [Validators.required]],
            sequenceSalesOrder: ['', [Validators.required]],
            sequenceSalesOrderPrefix: ['', [Validators.required]],
            sequenceSalesQuotation: ['', [Validators.required]],
            sequenceSalesQuotationPrefix: ['', [Validators.required]],
            sequenceSalesInvoice: ['', [Validators.required]],
            sequenceSalesInvoicePrefix: ['', [Validators.required]],
        });
        this.purchaseConfigParams = this.fb.group({
            settingsId: [''],
            priceOption: [false],
            approvalOption: [false],
            firstPrice: ['', [Validators.required]],
            lastPrice: ['', [Validators.required]],
            averagePrice: ['', [Validators.required]],
            isPOApproval: [0, [Validators.required]],
            isCostsheetApproval: ['', [Validators.required]],
            isBoth: ['', [Validators.required]],
            settingsTypeofCostcalculation: [0, [Validators.required]],
            settingsPoApproval: [0, [Validators.required]],
            settingsAllowedBuffer: [''],
            settingsNofPurchases: [''],
            settingsCompanyId: ['', Validators.required],
            settingsCompany: [Object],
            settingsNofDays: ['']
        });
        this.salesMarginParams = this.fb.group({
            salesMarginId: [''],
            salesMargin: ['', [Validators.required, Validators.maxLength(10), Validators.pattern('[0-9]+')]],
            salesMarginCompanyId: ['', Validators.required],
            salesMarginCompany: [Object],
        });
        this.settingsForm = this.fb.group({
            settingsId: [''],
            settingsSalesMargin: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            settingsNofPurchases: [''],
            settingsTypeofCostcalculation: [''],
            settingsCompanyId: ['', Validators.required],
            settingsCompany: [Object],
            settingsAvgPrice: [''],
            taxingRate: ['0.00'],
            settingsNofDays: ['']
        });
        this.settingsStandardParams = this.fb.group({
            priceStandardName: ['', [Validators.required]],
            priceStandardCompany: [Object],
            priceStandardCompanyId: ['', Validators.required],
            priceStandardId: [''],
        });
        this.permittedIPParams = this.fb.group({
            permitedipId: [''],
            permitedipDescription: [''],
            permitedipAddress: ['', [Validators.required]],
            permitedipReason: [''],
            permitedipCompany: [Object],
            permitedipCompanyId: ['', Validators.required],
        });
        this.salesMarginForm = this.fb.group({
            marginCompany: [Object],
            salesMarginCompanyId: [''],
            marginType: ["0"],
            salesMargins: this.fb.array([]),
        });
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.onCompanyChange(this.selectedCompanyId);
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.onCompanyChange(this.selectedCompanyId);
        } else {
            this.getAllCompanyList();
        }
    }

    ngOnInit(): void {
        this.getAllTaxingScheme();
        this.getPaymentTerms();
        this.getPaymentMethods();
        this.getPurchaseTypes();
        this.getAllExpenseType();
        this.getAllAvailabityList();
        this.getAllSalesMarginList();
        this.getAllPricingStandardList();
        this.getAllCompanyList();
        this.getAllEmailTemplateList();
        this.taxingSchemeParams.get('taxingRate')?.valueChanges.subscribe(() => {
            this.calculateTotal();
        });
    }

    get salesMargins(): FormArray {
        return this.salesMarginForm.get('salesMargins') as FormArray;
    }

    createMarginRow(): FormGroup {
        return this.fb.group({
            marginId: [''],
            marginLimitStart: ['0', [Validators.required, Validators.pattern('^[0-9]*$')]],
            marginLimitEnd: ['0', [Validators.required, Validators.pattern('^[0-9]*$')]],
            salesMargin: ['', [Validators.required, Validators.maxLength(3), Validators.pattern('^[0-9]*$'), Validators.min(0), Validators.max(100)]],
            marginCompanyId: [0],
            marginCompany: [Object],
            margindeleteFlag: [0],
        });
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    percentageRequiredValidator(control: AbstractControl): ValidationErrors | null {
        const purchaseTypeIsAdvanceFlag = control.get('purchaseTypeIsAdvanceFlag')?.value;
        const purchaseTypePercentage = control.get('purchaseTypePercentage')?.value;
        if (purchaseTypeIsAdvanceFlag && !purchaseTypePercentage) {
            return { percentageRequired: true };
        }
        return null;
    }

    toggleTaxingSchemeModal() {
        this.reset_form();
        this.showAddForm = false;
        this.is_edit = false;
        this.TaxingSchemeModal.open();
    }

    toggleEditTaxingSchemeModal(taxingId: any) {
        this.showAddForm = !this.showAddForm;
        this.updatePreview();
        this.is_edit = true;
        this.service.get_taxing_details_by_id({ taxingId: taxingId }).subscribe((rData: any) => {
            this.taxingSchemeParams.patchValue({
                taxingSchemeId: rData.data.taxingSchemeId,
                taxingSchemeName: rData.data.taxingSchemeName,
                taxingCompany: rData.data.taxingCompany,
                taxingCompanyId: rData.data.taxingCompany.companyId,
                taxingRate: rData.data.taxingRate,
            });
            this.taxingNameValue = rData.data.taxingName;
            this.taxingRateValue = rData.data.taxingRate;
            this.freight = 20;
        });
        this.TaxingSchemeModal.open();
    }

    togglePaymentTermsModal() {
        this.reset_form();
        this.is_edit = false;
        this.showAddForm = false;
        this.PaymentTermsModal.open();
    }

    toggleEditPaymentTermsModal(paymentTerms: any) {
        this.showAddForm = !this.showAddForm;
        this.is_edit = true;
        this.paymentTermsParams.patchValue({
            paymentTermsName: paymentTerms.paymentTermsName,
            paymentTermsDueDays: paymentTerms.paymentTermsDueDays,
        });
        this.paymentTermsParams.addControl('paymentTermsId', this.fb.control(paymentTerms.paymentTermsId, [Validators.required]));
    }

    toggleExpenseTypeModal() {
        this.reset_form();
        this.is_edit = false;
        this.showAddForm = false;
        this.ExpenseModal.open();
    }

    togglePOConfigurationModal(cmpId: any, activeTab: any) {
        this.reset_form();
        this.is_edit = false;
        this.showAvailabilityForm = false;
        let companyId = cmpId;
        this.service.get_settings_details({ 'companyId': companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.purchaseConfigParams.patchValue({
                    settingsId: rData.data.settingsId,
                    settingsAllowedBuffer: rData.data.settingsAllowedBuffer,
                    settingsNofPurchases: rData.data.settingsNofPurchases,
                    settingsCompany: rData.data.settingsCompany,
                    settingsCompanyId: rData.data.settingsCompany.companyId,
                    settingsNofDays: rData.data.settingsNofDays
                });
                let selectedPOOption: string;
                this.isShowbuffer = false;
                switch (rData.data.settingsPoApproval) {
                    case 0:
                        selectedPOOption = 'isPOApproval';
                        this.isShowbuffer = true;
                        break;
                    case 1:
                        selectedPOOption = 'isCostsheetApproval';
                        break;
                    default:
                        selectedPOOption = 'isBoth';
                }
                this.purchaseConfigParams.patchValue({
                    approvalOption: selectedPOOption,
                });
                let selectedOption: string;
                switch (rData.data.settingsTypeofCostcalculation) {
                    case 0:
                        selectedOption = 'firstPrice';
                        break;
                    case 1:
                        selectedOption = 'lastPrice';
                        break;
                    default:
                        selectedOption = 'averagePrice';
                }

                this.purchaseConfigParams.patchValue({
                    priceOption: selectedOption,
                });
                this.tab21 = activeTab
            }
        });
        this.PurchaseConfigModal.open();
    }

    toggleSalesAvailabilityModal() {
        this.reset_form();
        this.is_edit = false;
        this.showAvailabilityForm = false;
        this.SalesAvailabilityModal.open();
    }

    toggleSalesMarginModal() {
        this.showMarginForm = false;
        this.reset_form();
        this.is_sales_edit = false;
        this.SalesMarginModal.open();
    }

    toggleAddSalesMarginForm() {
        this.showMarginForm = !this.showAddForm;
        this.reset_form();
    }

    toggleEditExpenseTypeModal(expenseType: any) {
        this.showAddForm = !this.showAddForm;
        this.is_edit = true;
        this.expenseParams.patchValue({
            expenseTypeName: expenseType.expenseTypeName,
        });
        this.expenseParams.addControl('expenseTypeId', this.fb.control(expenseType.expenseTypeId, [Validators.required]));
    }

    toggleEditSalesAvailabilityModal(avail: any) {
        console.log(avail);
        this.showAvailabilityForm = !this.showAvailabilityForm;
        this.is_edit = true;
        this.salesAvailabilityParams.patchValue({
            salesAvailabilityNoOfDays: avail.salesAvailabilityNoOfDays,
        });
        this.salesAvailabilityParams.addControl('salesAvailabilityId', this.fb.control(avail.salesAvailabilityId, [Validators.required]));
    }

    toggleEditSalesMarginModal(marginId: any, company: any, margin: any) {
        this.showMarginForm = !this.showMarginForm;
        this.is_sales_edit = true;
        this.salesMarginParams.patchValue({
            salesMarginId: marginId,
            salesMargin: margin,
            salesMarginCompany: company,
            salesMarginCompanyId: company.companyId,
        });
        this.SalesMarginModal.open();
    }

    toggleEditSequenceGeneratorModal(seq: any) {
    }

    togglePaymentMethodsModal() {
        this.reset_form();
        this.is_edit = false;
        this.showAddForm = false;
        this.PaymentMethodsModal.open();
    }

    toggleEditPaymentMethodModal(paymentMethods: any) {
        this.showAddForm = !this.showAddForm;
        this.is_edit = true;
        this.paymentMethodsParams.patchValue({
            paymentMethodId: paymentMethods.paymentMethodId,
            paymentMethodName: paymentMethods.paymentMethodName,
        });
        this.paymentTermsParams.addControl('paymentMethodId', this.fb.control(paymentMethods.paymentMethodId, [Validators.required]));
    }

    toggleSequenceGeneratorModal() {
        this.reset_form();
        this.is_edit = false;
        this.SequenceGeneratorModal.open();
    }

    togglePurchaseConfigModal() {
        this.reset_form();
        this.is_edit = false;
        this.PurchaseConfigModal.open();
    }

    togglePOTypeModal() {
        this.reset_form();
        this.is_edit = false;
        this.showAddForm = false;
        this.POTypeModal.open();
    }

    toggleEditPOtypesModal(types: any) {
        this.showAddForm = !this.showAddForm;
        this.is_edit = true;
        this.poTypeParams.patchValue({
            purchaseTypeName: types.purchaseTypeName,
            purchaseTypePercentage: types.purchaseTypePercentage,
            purchaseTypeIsAdvanceFlag: types.purchaseTypeIsAdvanceFlag,
            purchaseTypeEstimatedDays: types.purchaseTypeEstimatedDays,
            purchaseTypeIsSalesFlag: types.purchaseTypeIsSalesFlag,
            purchaseTypeIsWipFlag: types.purchaseTypeIsWipFlag,
            purchaseTypeIsCustomerFlag: types.purchaseTypeIsCustomerFlag,
        });
        this.poTypeParams.addControl('purchaseTypeId', this.fb.control(types.purchaseTypeId, [Validators.required]));
        this.isSwitchChecked = types.purchaseTypeIsAdvanceFlag ? true : false;
        this.isCustomerChecked = types.purchaseTypeIsCustomerFlag ? true : false;
        this.isSalesmanChecked = types.purchaseTypeIsSalesFlag ? true : false;
        this.isWIPChecked = types.purchaseTypeIsWipFlag ? true : false;
    }

    getAllTaxingScheme() {
        this.service.taxing_scheme_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.taxingSchemeList = rData.data;
            }
        });
    }

    getPaymentTerms() {
        this.service.payment_term_list({ companyId: 1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentTermsList = rData.data;
            }
        });
    }

    getPurchaseTypes() {
        this.service.purchase_order_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.poList = rData.data;
            }
        });
    }

    getAllExpenseType() {
        this.service.expense_type_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.expenseTypeList = rData.data;
            }
        });
    }

    getAllAvailabityList() {
        this.service.sales_availability_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allSalesAvailabilityList = rData.data;
            }
        });
    }

    getAllSalesMarginList() {
        this.service.sales_margin_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allSalesMarginList = rData.data;
            }
        });
    }

    getPaymentMethods() {
        this.service.payment_method_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentMethodsList = rData.data;
            }
        });
    }

    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allcompanyList = rData.data.organisationCompanys;
            }
        });
    }

    onsalesCompanyselect($event: any) {
        const selectedCompany = this.companyList.find((comp) => comp.companyId === $event);
        if (selectedCompany) {
            this.settingsForm.patchValue({
                settingsCompany: selectedCompany,
                settingsCompanyId: selectedCompany.companyId,
            });
        }
    }

    onCompanyselect($event: any) {
        this.isConfigVisible = false;
        this.is_btn_active = false;
        const selectedCompany = this.companyList.find((comp) => comp.companyId === $event);
        this.isConfigVisible = true;
        this.sequenceGeneratorParams.patchValue({
            purchaseOrderCompanyId: $event,
            purchaseOrderCompany: selectedCompany,
            purchaseOrderBranchId: null,
        });
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
            }
        });
    }

    onCompanyChange(event: any) {
        if (event) {
            this.taxingSchemeParams.patchValue({
                taxingCompanyId: event,
                taxingCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.paymentTermsParams.patchValue({
                paymentCompanyId: event,
                paymentTermsCompany: this.companyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.poTypeParams.patchValue({
                purchaseTypeCompanyId: event,
                purchaseTypeCompany: this.companyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.purchaseConfigParams.patchValue({
                settingsCompanyId: event,
                settingsCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.settingsForm.patchValue({
                settingsCompanyId: event,
                settingsCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.salesMarginParams.patchValue({
                salesMarginCompanyId: event,
                salesMarginCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.settingsStandardParams.patchValue({
                priceStandardCompanyId: event,
                priceStandardCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
            this.permittedIPParams.patchValue({
                permitedipCompanyId: event,
                permitedipCompany: this.allcompanyList.find((item: any) => item.companyId === parseInt(event)),
            });
        }
    }

    onBranchChange(event: any) {
        this.sequenceGeneratorParams.patchValue({
            purchaseOrderBranch: event,
        });
        this.service.getSequenceDetails({ branchId: event.branchId }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.sequenceGeneratorParams.patchValue({
                    sequenceId: rData.data.sequenceId,
                    sequencePOPrefix: rData.data.sequencePOPrefix,
                    sequencePO: rData.data.sequencePO,
                    sequenceCostSheet: rData.data.sequenceCostSheet,
                    sequenceCostSheetPrefix: rData.data.sequenceCostSheetPrefix,
                    sequenceSalesOrder: rData.data.sequenceSalesOrder,
                    sequenceSalesOrderPrefix: rData.data.sequenceSalesOrderPrefix,
                    sequenceSalesQuotation: rData.data.sequenceSalesQuotation,
                    sequenceSalesQuotationPrefix: rData.data.sequenceSalesQuotationPrefix,
                    sequenceSalesInvoice: rData.data.sequenceSalesInvoice,
                    sequenceSalesInvoicePrefix: rData.data.sequenceSalesInvoicePrefix,
                    purchaseTypeCompanyId: event,
                });
            }
        });
        this.is_btn_active = true;
    }

    get taxingRate() {
        return this.taxingSchemeParams.get('taxingRate');
    }

    updatePreview() {
        this.taxingRateValue = this.taxingRate?.value;
    }

    calculateTotal(): void {
        const taxingRate = this.taxingSchemeParams.get('taxingRate')?.value || 0;
        const total = this.subTotal + taxingRate + this.freight;
        const totalElement = document.getElementById('totalAmount');
        if (totalElement) {
            totalElement.innerText = total.toFixed(2);
        }
    }

    toggleAddTaxingForm() {
        this.showAddForm = !this.showAddForm;
        this.reset_form();
    }

    createTaxingScheme() {
        this.isSubmitForm = true;
        this.is_btn_active = true;
        const currentCompanyId = this.taxingSchemeParams.value.taxingCompany.companyId;
        const existingScheme = this.taxingSchemeList.find((scheme) => scheme.taxingCompany.companyId === currentCompanyId);
        if (existingScheme) {
            this.appService.createToast('Warning: Only One Taxing Scheme Can Be Added Per Company.', 'error');
            this.is_btn_active = false;
            return;
        }
        if (this.taxingSchemeParams.valid) {
            this.is_btn_active = true;
            this.service.taxing_scheme_creation(this.taxingSchemeParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('Taxing Scheme Created Successfully!!', 'success');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                }
            });
        } else {
            this.is_btn_active = false;
        }
    }

    editTaxingScheme() {
        this.isSubmitForm = true;
        this.is_btn_active = true;
        if (this.taxingSchemeParams.valid) {
            this.is_btn_active = true;
            this.service.taxing_scheme__updation(this.taxingSchemeParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('Taxing Scheme Updated Successfully!!', 'success');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                }
            });
        } else {
            this.is_btn_active = false;
        }
    }

    deletetaxingScheme(id: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'Delete',
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup',
            },
        }).then((result) => {
            if (result.value) {
                this.service.taxing_scheme_delete({ paymentTermsdeleteFlag: true }).subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.appService.createToast('Taxing sheme deleted.', 'success');
                        this.taxingSchemeList = [];
                    }
                });
            }
        });
    }

    toggleAddPaymentTermsForm() {
        this.showAddForm = true;
    }

    toggleAddPaymentMethodForm() {
        this.showAddForm = true;
    }

    createPaymentTerms() {
        this.isPaymentTermsSubmitForm = true;
        if (this.paymentTermsParams.valid && this.is_valid == true) {
            this.add_payment_terms(true);
            if (!this.create_paymentTermsList.length) return;
            this.is_btn_active = true;
            this.service.payment_term_creation(this.create_paymentTermsList).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Payment Term Created Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.create_paymentTermsList = [];
                    this.reset_form();
                }
            });
        }
    }

    editPaymentTerms() {
        this.isPaymentTermsSubmitForm = true;
        if (this.paymentTermsParams.valid) {
            this.is_btn_active = true;
            this.service.payment_term_updation(this.paymentTermsParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.getAllTaxingScheme();
                    this.appService.createToast('Payment Term Updated Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    createPaymentMethods() {
        this.isPaymentMethodsSubmitForm = true;
        if (this.paymentMethodsParams.valid) {
            this.add_payment_methods(true);
            if (!this.create_paymentMethodsList.length) return;
            this.is_btn_active = true;
            this.service.payment_method_creation(this.create_paymentMethodsList).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.create_paymentMethodsList = [];
                    this.reset_form();
                }
            });
        }
    }

    editPaymentMethods() {
        this.isPaymentMethodsSubmitForm = true;
        if (this.paymentMethodsParams.valid) {
            this.is_btn_active = true;
            this.service.payment_method_updation(this.paymentMethodsParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Payment Method Updated Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    get expenseTypes(): FormArray {
        return this.expenseParams.get('expenseTypes') as FormArray;
    }

    onExpenseTypeChange(event: any, index: number) {
        const selectedCompany = this.companyList.find((item: any) => item.companyId === parseInt(event));
        if (selectedCompany) {
            const expenseParams = this.expenseTypes.at(index) as FormGroup;
            expenseParams.patchValue({
                expenseTypeCompany: selectedCompany,
            });
        }
    }

    removeExpenseType(index: number): void {
        this.create_expenseTypeList.splice(index, 1);
    }

    removeSalesAvailabilityType(index: number): void {
        this.salesAvailabilityList.splice(index, 1);
    }

    removeSalesMarginType(index: number): void {
        this.salesMarginList.splice(index, 1);
    }

    removePricingStandard(index: number): void {
        this.PricingStandardList.splice(index, 1);
    }

    createExpense() {
        this.isExpenseSubmitForm = true;
        if (this.expenseParams.valid && this.is_valid == true) {
            this.addNewExpenseType(true);
            if (!this.create_expenseTypeList.length) return;
            this.is_btn_active = true;
            this.service.expense_type_creation(this.create_expenseTypeList).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Expense Type Created Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.create_expenseTypeList = [];
                    this.reset_form();
                }
            });
        }
    }

    deleteExpense(expenseId: any) {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'DELETE',
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup',
            },
        }).then((result) => {
            if (result.value) {
                this.service.expense_type_deletion({ expenseTypeId: expenseId }).subscribe((rData) => {
                    if (rData.status == 'Success') {
                        this.appService.createToast('Expense Type Deleted!!');
                        this.reset_form();
                        this.getAllExpenseType();
                    }
                });
            }
        });
    }

    createSequence() {
        this.isSequenceGeneratorSubmitForm = true;
    }

    createSalesAvailability() {
        this.isSalesAvailabilitySubmitForm = true;
        if (this.salesAvailabilityParams.valid) {
            this.addNewSalesAvailability(true);
            if (!this.salesAvailabilityList.length) return;
            this.is_btn_active = true;
            console.log(this.salesAvailabilityList);
            this.service.sales_availability_creation(this.salesAvailabilityList).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Sales Availability Created Successfully!!');
                    this.ngOnInit();
                    this.showAvailabilityForm = !this.showAvailabilityForm;
                    this.is_btn_active = false;
                    this.salesAvailabilityList = [];
                    this.reset_form();
                }
            });
        }
    }

    createSalesMargin() {
        this.isSalesMarginSubmitForm = true;
        this.addNewSalesMargin(true);
        const currentCompanyId = this.salesMarginParams.value.salesMarginCompany.companyId;
        const existingMargin = this.allSalesMarginList.find(
            (margin: { salesMarginCompany: { companyId: any } }) => margin.salesMarginCompany.companyId === currentCompanyId
        );
        if (existingMargin) {
            this.appService.createToast('Warning: Only One Sales Margin Can Be Added Per Company.', 'error');
            this.is_btn_active = false;
            return;
        }
        if (this.salesMarginParams.valid) {
            this.is_btn_active = true;
            this.service.sales_margin_creation(this.salesMarginParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('Sales Margin Created Successfully!!', 'success');
                    this.ngOnInit();
                    this.showMarginForm = !this.showMarginForm;
                    this.is_btn_active = false;
                    this.salesMarginList = [];
                    this.reset_form();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    editExpenseType() {
        this.isExpenseSubmitForm = true;
        if (this.expenseParams.valid) {
            this.is_btn_active = true;
            this.service.expense_type_updation(this.expenseParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Expense Type Updated Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                }
            });
        }
    }

    editSalesAvailability() {
        this.isSalesAvailabilitySubmitForm = true;
        this.addNewSalesAvailability(true);
        if (!this.salesAvailabilityList.length) return;
        this.is_btn_active = true;
        this.service.sales_availability_update(this.salesAvailabilityList[0]).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Sales Availability Updated Successfully!!');
                this.ngOnInit();
                this.showAvailabilityForm = !this.showAvailabilityForm;
                this.is_btn_active = false;
                this.salesAvailabilityList = [];
                this.reset_form();
            }
        });
    }

    editSequenceGenerator() {
        this.isSequenceGeneratorSubmitForm = true;
    }

    editSalesMargin() {
        this.isSalesMarginSubmitForm = true;
        this.addNewSalesMargin(true);
        const currentCompanyId = this.salesMarginParams.value.salesMarginCompany.companyId;
        const existingMargin = this.allSalesMarginList.find(
            (margin: { salesMarginCompany: { companyId: any } }) => margin.salesMarginCompany.companyId === currentCompanyId
        );
        if (existingMargin) {
            this.appService.createToast('Warning: Only One Sales Margin Can Be Added Per Company.', 'error');
            this.is_btn_active = false;
            return;
        }
        if (this.salesMarginParams.valid) {
            this.is_btn_active = true;
            this.service.sales_margin_update(this.salesMarginParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Sales Margin Updated Successfully!!', 'success');
                    this.ngOnInit();
                    this.showMarginForm = !this.showMarginForm;
                    this.is_btn_active = false;
                    this.salesMarginList = [];
                    this.reset_form();
                }
            });
        } else {
            this.is_btn_active = false;
        }
    }

    toggleAddPOForm() {
        this.showAddForm = true;
    }

    createPurchaseConfiguration() {
        if (this.purchaseConfigParams.value.priceOption == 'lastPrice') {
            this.purchaseConfigParams.patchValue({
                settingsTypeofCostcalculation: 1,
            });
        } else if (this.purchaseConfigParams.value.priceOption == 'averagePrice') {
            this.purchaseConfigParams.patchValue({
                settingsTypeofCostcalculation: 2,
            });
        }
        if (this.purchaseConfigParams.value.approvalOption == 'isCostsheetApproval') {
            this.purchaseConfigParams.patchValue({
                settingsPoApproval: 1,
            });
        } else if (this.purchaseConfigParams.value.approvalOption == 'isBoth') {
            this.purchaseConfigParams.patchValue({
                settingsPoApproval: 2,
            });
        }
        this.service.settings_updation(this.purchaseConfigParams.value).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.ngOnInit();
                this.appService.createToast('Purchase Order Configurations Updated Successfully!!');
                this.PurchaseConfigModal.close();
                this.is_btn_active = false;
                this.reset_form();
            } else {
                this.is_btn_active = false;
            }
        });
    }

    createPOType() {
        this.isPOTypeSubmitForm = true;
        if (this.poTypeParams.valid && this.is_valid == true) {
            this.add_po_List(true);
            if (!this.create_POList.length) return;
            this.is_btn_active = true;
            this.service.purchase_order_type_creation(this.create_POList).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Purchase Order Type Created Successfully!!');
                    this.ngOnInit();
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.create_POList = [];
                    this.reset_form();
                }
            });
        }
    }

    editPOType() {
        this.isPOTypeSubmitForm = true;
        if (this.poTypeParams.valid) {
            this.is_btn_active = true;
            this.service.purchase_order_updation(this.poTypeParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.ngOnInit();
                    this.appService.createToast('Purchase Order Type Updated Successfully!!');
                    this.showAddForm = !this.showAddForm;
                    this.is_btn_active = false;
                    this.reset_form();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    reset_form() {
        this.isSubmitForm = false;
        this.isConfigVisible = false;
        this.isPaymentTermsSubmitForm = false;
        this.isPaymentMethodsSubmitForm = false;
        this.isExpenseSubmitForm = false;
        this.isPOTypeSubmitForm = false;
        this.isSalesAvailabilitySubmitForm = false;
        this.isSalesMarginSubmitForm = false;
        this.isPricingStandardSubmitForm = false;
        this.showStandardForm = false;
        this.create_paymentTermsList = [];
        this.create_POList = [];
        this.create_expenseTypeList = [];
        this.salesAvailabilityList = [];
        this.salesMarginList = [];
        this.PricingStandardList = [];
        this.sequenceGeneratorList = [];
        this.is_edit = false;
        this.isSwitchChecked = false;
        this.is_btn_active = false;
        this.isSubmit = false;
        this.taxingSchemeParams = this.fb.group({
            taxingSchemeId: [''],
            taxingSchemeName: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            taxingCompany: [Object],
            taxingCompanyId: ['', Validators.required],
            // taxingName: ['', [Validators.required, Validators.maxLength(100), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            taxingRate: ['0.00'],
        });
        this.paymentTermsParams = this.fb.group({
            paymentTermsName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            paymentTermsDueDays: ['', [Validators.required]],
        });
        this.paymentMethodsParams = this.fb.group({
            paymentMethodId: [''],
            paymentMethodName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(2), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
        });
        this.poTypeParams = this.fb.group({
            purchaseTypeName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            purchaseTypePercentage: ['', [Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            purchaseTypeEstimatedDays: [1],
            purchaseTypeIsCustomerFlag: [false],
            purchaseTypeIsSalesFlag: [false],
            purchaseTypeIsAdvanceFlag: [false],
            purchaseTypeIsWipFlag: [false],
        });
        this.expenseParams = this.fb.group({
            expenseTypeName: ['', Validators.required],
        });
        this.salesAvailabilityParams = this.fb.group({
            salesAvailabilityNoOfDays: ['', Validators.required],
        });
        this.salesMarginParams = this.fb.group({
            salesMarginId: [''],
            salesMargin: ['', [Validators.required, Validators.maxLength(10), Validators.pattern('[0-9]+')]],
            salesMarginCompanyId: ['', Validators.required],
            salesMarginCompany: [Object],
        });
        this.sequenceGeneratorParams = this.fb.group({
            sequenceId: [''],
            purchaseOrderCompany: [Object],
            purchaseOrderCompanyId: ['', Validators.required],
            sequenceBranch: [Object, Validators.required],
            purchaseOrderBranchId: [null, Validators.required],
            sequencePO: ['', [Validators.required]],
            sequencePOPrefix: ['', [Validators.required]],
            sequenceCostSheet: ['', [Validators.required]],
            sequenceCostSheetPrefix: ['', [Validators.required]],
            sequenceSalesOrder: ['', [Validators.required]],
            sequenceSalesOrderPrefix: ['', [Validators.required]],
            sequenceSalesQuotation: ['', [Validators.required]],
            sequenceSalesQuotationPrefix: ['', [Validators.required]],
            sequenceSalesInvoice: ['', [Validators.required]],
            sequenceSalesInvoicePrefix: ['', [Validators.required]],
        });
        this.settingsStandardParams = this.fb.group({
            priceStandardName: ['', [Validators.required]],
            priceStandardCompany: [Object],
            priceStandardCompanyId: ['', Validators.required],
            priceStandardId: [''],
        });
        this.purchaseConfigParams.patchValue({
            settingsId: [''],
            settingsAllowedBuffer: [''],
            settingsNofPurchases: [''],
            settingsCompany: [''],
            settingsCompanyId: [''],
        });
        this.permittedIPParams = this.fb.group({
            permitedipId: [''],
            permitedipDescription: [''],
            permitedipAddress: ['', [Validators.required]],
            permitedipReason: [''],
            permitedipCompany: [Object],
            permitedipCompanyId: ['', Validators.required],
        });
    }

    addNewExpenseType(event: boolean) {
        let n = this.create_expenseTypeList.length;
        if (n > 10) return;
        this.create_expenseTypeList[n] = this.expenseParams.value;
        if (event == false) this.expenseParams.reset();
    }

    addNewSalesAvailability(event: boolean) {
        let n = this.salesAvailabilityList.length;
        if (n > 30) return;
        this.salesAvailabilityList[n] = this.salesAvailabilityParams.value;
        if (event == false) this.salesAvailabilityParams.reset();
    }

    addNewSalesMargin(event: boolean) {
        let n = this.salesMarginList.length;
        if (n > 30) return;
        this.salesMarginList[n] = this.salesMarginParams.value;
        if (event == false) this.salesMarginParams.reset();
    }

    add_payment_terms(event: boolean) {
        let n = this.create_paymentTermsList.length;
        if (n > 10) return;
        this.create_paymentTermsList[n] = this.paymentTermsParams.value;
        if (event == false) this.paymentTermsParams.reset();
    }

    add_payment_methods(event: boolean) {
        let n = this.create_paymentMethodsList.length;
        if (n > 10) return;
        this.create_paymentMethodsList[n] = this.paymentMethodsParams.value;
        if (event == false) this.paymentMethodsParams.reset();
    }

    addNewPricingStandard(event: boolean) {
        let n = this.PricingStandardList.length;
        if (n > 30) return;
        this.PricingStandardList[n] = this.settingsStandardParams.value;
        if (event == false) this.settingsStandardParams.reset();
    }

    onCompanyChangeList(event: any, n: any) {
        if (event) {
            this.create_paymentTermsList[n]['paymentCompanyId'] = event;
            this.create_paymentTermsList[n]['paymentTermsCompany'] = this.companyList.find((item: any) => item.companyId === parseInt(event));
            this.create_POList[n]['purchaseTypeCompanyId'] = event;
            this.create_POList[n]['purchaseTypeCompany'] = this.companyList.find((item: any) => item.companyId === parseInt(event));
        }
    }

    deletecreate_paymentTermsList(index: number) {
        this.create_paymentTermsList.splice(index, 1);
    }

    deletecreate_poList(index: number) {
        this.create_POList.splice(index, 1);
    }

    deletecreate_paymentMethodList(index: number) {
        this.create_paymentMethodsList.splice(index, 1);
    }

    add_po_List(event: boolean) {
        if (this.create_POList.length > 10) return;
        this.create_POList.push(this.poTypeParams.value);
        if (event == false) this.reset_potypes();
        this.isSwitchChecked = false;
        this.isCustomerChecked = false;
        this.isSalesmanChecked = false;
    }

    update_adv_poList(index: any, event: any) {
        this.is_edit = !event == false ? true : false;
        this.create_POList[index]['purchaseTypeIsAdvanceFlag'] = !event;
    }

    update_cust_poList(index: any, event: any) {
        this.is_edit = !event == false ? true : false;
        this.create_POList[index]['purchaseTypeIsCustomerFlag'] = !event;
    }

    update_salesman_poList(index: any, event: any) {
        this.is_edit = !event == false ? true : false;
        this.create_POList[index]['purchaseTypeIsSalesFlag'] = !event;
    }

    update_wipFlag_poList(index: any, event: any) {
        this.is_edit = !event == false ? true : false;
        this.create_POList[index]['purchaseTypeIsWipFlag'] = !event;
    }

    reset_potypes() {
        this.isPOTypeSubmitForm = false;
        this.is_edit = false;
        this.isSwitchChecked = false;
        this.isCustomerChecked = false;
        this.isSalesmanChecked = false;
        this.poTypeParams = this.fb.group({
            purchaseTypeName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            purchaseTypePercentage: ['', [Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            purchaseTypeIsAdvanceFlag: [false],
            purchaseTypeIsCustomerFlag: [false],
            purchaseTypeIsSalesFlag: [false],
            purchaseTypeIsWipFlag: [false],
            purchaseTypeEstimatedDays: [1],
        });
    }

    validation_change($event: any) {
        this.is_valid = $event ? true : false;
    }

    updateSequence() {
        this.isSubmit = true;
        this.service.sequence_updation(this.sequenceGeneratorParams.value).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.ngOnInit();
                this.appService.createToast('Sequence data Updated Successfully!!');
                this.SequenceGeneratorModal.close();
                this.reset_form();
                this.is_btn_active = false;
                this.isSubmit = false;
            } else {
                this.isSubmit = false;
            }
        });
    }

    testFn() {
        const selectedPriceOption = this.purchaseConfigParams.value.approvalOption;
        if (selectedPriceOption == false || selectedPriceOption == 'isPOApproval') {
            this.isShowbuffer = true;
        } else {
            this.isShowbuffer = false;
        }
    }

    getAllPricingStandardList() {
        this.service.PriceStandardList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allPricingStandardList = rData.data;
            }
        });
    }

    toggleNoofDaysModal() {
        this.reset_form();
        this.showStandardForm = false;
        this.NofDaysModal.open();
        this.service.get_settings_details({ 'companyId': 1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.settingsForm.patchValue({
                    settingsId: rData.data.settingsId,
                    settingsCompany: rData.data.settingsCompany,
                    settingsNofDays: rData.data.settingsNofDays,
                    settingsCompanyId: rData.data.settingsCompany.companyId
                });
            }
        });
    }

    toggleEditNofdaysModal(settingsId: any) {
        this.is_standard_edit = true;
        this.showStandardForm = true;
    }

    editNofdays() {
        if (this.settingsStandardParams.valid) {
            this.is_btn_active = true;
            // this.service.updateNofDays(this.settingsStandardParams.value).subscribe((rData: any) => {
            //     if (rData.status == 'Success') {
            //         this.appService.createToast('Pricing Standard Updated Successfully!!', 'success');
            //         this.ngOnInit();
            //         this.showStandardForm = !this.showStandardForm;
            //         this.is_btn_active = false;
            //         this.PricingStandardList = [];
            //         this.reset_form();
            //     }
            // });
        } else {
            this.is_btn_active = false;
        }
    }

    togglePricingStandardModal() {
        this.reset_form();
        this.showStandardForm = false;
        this.PricingStandardModal.open();
    }

    toggleEditPricingStandardModal(priceStandardId: any, company: any, priceStandardName: any) {
        this.showStandardForm = !this.showStandardForm;
        this.is_standard_edit = true;
        this.settingsStandardParams.patchValue({
            priceStandardId: priceStandardId,
            priceStandardName: priceStandardName,
            priceStandardCompany: company,
            priceStandardCompanyId: company.companyId,
        });
    }

    toggleEditPermittedIPModal(ipData: any) {
        this.showpermittedForm = !this.showpermittedForm;
        this.is_ip_edit = true;
        this.permittedIPParams.patchValue({
            permitedipId: ipData.permitedipId,
            permitedipDescription: ipData.permitedipDescription,
            permitedipAddress: ipData.permitedipAddress,
            permitedipCompany: ipData.permitedipCompany,
            permitedipCompanyId: ipData.permitedipCompanyId,
        });
    }

    toggleAddPricingStandardForm() {
        this.reset_form();
        this.showStandardForm = !this.showStandardForm;
    }

    createPricingStandard() {
        this.isPricingStandardSubmitForm = true;
        this.addNewPricingStandard(true);
        const currentCompanyId = this.settingsStandardParams.value.priceStandardCompany.companyId;
        const existingStandard = this.allPricingStandardList.find(
            (standard: { priceStandardCompany: { companyId: any } }) => standard.priceStandardCompany.companyId === currentCompanyId
        );
        if (existingStandard) {
            this.appService.createToast('Warning: Only One Pricing Standard Can Be Added Per Company.', 'error');
            this.is_btn_active = false;
            return;
        }
        if (this.settingsStandardParams.valid) {
            this.is_btn_active = true;
            this.service.savePriceStandard(this.settingsStandardParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('Pricing Standard Created Successfully!!', 'success');
                    this.ngOnInit();
                    this.showStandardForm = !this.showStandardForm;
                    this.is_btn_active = false;
                    this.PricingStandardList = [];
                    this.reset_form();
                } else {
                    this.is_btn_active = false;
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

    updateAllowedIP() {
        this.isPricingStandardSubmitForm = true;
        this.logFormValidationErrors(this.permittedIPParams);
        if (this.permittedIPParams.valid) {
            this.is_btn_active = true;
            this.service.updateAllowedIP(this.permittedIPParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('IP Address updated to the Allowed IP List Successfully!!', 'success');
                    this.showpermittedForm = !this.showpermittedForm;
                    this.is_btn_active = false;
                    this.permittedIpList = [];
                    this.reset_form();
                    this.getAllPermittedList();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    createAllowedIP() {
        this.isPricingStandardSubmitForm = true;
        if (this.permittedIPParams.valid) {
            this.is_btn_active = true;
            this.service.saveAllowedIP(this.permittedIPParams.value).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    this.appService.createToast('IP Address added to the Allowed IP List Successfully!!', 'success');
                    this.showpermittedForm = !this.showpermittedForm;
                    this.is_btn_active = false;
                    this.permittedIpList = [];
                    this.reset_form();
                    this.getAllPermittedList();
                } else {
                    this.is_btn_active = false;
                }
            });
        }
    }

    editPricingStandard() {
        this.isPricingStandardSubmitForm = true;
        this.addNewPricingStandard(true);
        const currentCompanyId = this.settingsStandardParams.value.priceStandardCompany.companyId;
        const existingStandard = this.allPricingStandardList.find(
            (standard: { priceStandardCompany: { companyId: any } }) => standard.priceStandardCompany.companyId === currentCompanyId
        );
        if (existingStandard) {
            this.appService.createToast('Warning: Only One Pricing Standard Can Be Added Per Company.', 'error');
            this.is_btn_active = false;
            return;
        }
        if (this.settingsStandardParams.valid) {
            this.is_btn_active = true;
            this.service.updatePriceStandard(this.settingsStandardParams.value).subscribe((rData: any) => {
                if (rData.status == 'Success') {
                    this.appService.createToast('Pricing Standard Updated Successfully!!', 'success');
                    this.ngOnInit();
                    this.showStandardForm = !this.showStandardForm;
                    this.is_btn_active = false;
                    this.PricingStandardList = [];
                    this.reset_form();
                }
            });
        } else {
            this.is_btn_active = false;
        }
    }

    toggleSalesMarginSettingsModal() {
        this.createMarginRow();
        this.SalesMarginSettingsModal.open();
    }

    addSalesMarginRow() {
        const newMargin = this.fb.group({
            marginLimitStart: ['0', [Validators.required, Validators.pattern('^[0-9]*$')]],
            marginLimitEnd: ['0', [Validators.required, Validators.pattern('^[0-9]*$')]],
            marginSales: ['0', [Validators.required, Validators.maxLength(3), Validators.pattern('^[0-9]*$'), Validators.min(0), Validators.max(100)]],
            marginCompanyId: [0],
            marginCompany: this.salesMarginForm.get('marginCompany')?.value,
            margindeleteFlag: [0],
            marginId: 0,
            marginType: this.salesMarginForm.get('marginType')?.value,
        });
        this.salesMargins.push(newMargin);
    }

    removeSalesMarginRow(index: number) {
        const salesMargins = this.salesMarginForm.get('salesMargins') as FormArray;
        let margindeleteFlag = salesMargins.value[index]['margindeleteFlag'];
        this.salesMargins.at(index).patchValue({
            margindeleteFlag: !(margindeleteFlag)
        });
    }

    salesMarginSubmit(): void {
        const updatedMargins = this.salesMarginForm.value;
        this.service.SavesalesMarginSubmit(this.salesMargins.value).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.appService.createToast('Margins Updated Successfully!!');
                this.showAddForm = !this.showAddForm;
                this.is_btn_active = false;
                this.salesMarginForm.reset();
                this.companySelected = false;
                this.SalesMarginSettingsModal.close();
            }
        });
    }

    onSalesMarginCompanyChange(event: any) {
        if (event) {
            this.salesMarginList = [];
            this.companySelected = true;
            const selectedCompany = this.allcompanyList.find(comp => comp.companyId === event);
            this.salesMargins.clear();
            this.salesMarginForm.patchValue({ marginCompany: selectedCompany });
            if (this.salesMarginForm.value['marginType']) {
                this.service.getMarginSettingsBycompanyId({ companyId: event, marginType: this.salesMarginForm.value['marginType'] }).subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        this.salesMarginList = rData.data;
                        this.salesMargins.clear();
                        if (this.salesMarginList.length > 0) {
                            this.salesMargins.clear();
                            rData.data.forEach((margin: {
                                marginId: any; marginLimitStart: any; marginLimitEnd: any; marginSales: any; marginCompany: any; marginType: any
                            }) => {
                                this.salesMargins.push(this.fb.group({
                                    marginId: [margin.marginId],
                                    marginLimitStart: [margin.marginLimitStart],
                                    marginLimitEnd: [margin.marginLimitEnd],
                                    marginSales: [margin.marginSales],
                                    marginCompany: [margin.marginCompany],
                                    margindeleteFlag: [0],
                                    marginType: [margin.marginType]
                                }));
                            });
                        } else {
                            const salesMargins = this.salesMarginForm.get('salesMargins') as FormArray;
                            salesMargins.clear();
                            this.addSalesMarginRow();
                        }
                    }
                });
            }
        } else {
            this.companySelected = false;
            const salesMargins = this.salesMarginForm.get('salesMargins') as FormArray;
            salesMargins.clear();
        }
    }

    onCustomFieldValueChange(row: any, index: any) {
        const salesMargins = this.salesMarginForm.get('salesMargins') as FormArray;
        const currentStart = salesMargins.value[index]['marginLimitStart'];
        const currentEnd = salesMargins.value[index]['marginLimitEnd'];
        const marginSales = salesMargins.value[index]['marginSales'];
        this.salesMargins.at(index).patchValue({
            currentStart: currentStart,
            currentEnd: currentEnd,
            marginSales: marginSales,
            margindeleteFlag: 0
        });
        // let isStartOverlap = false;
        // let isEndOverlap = false;
        // let isRangeWithin =false;
        // // Loop through all previous rows
        // for (let i = 0; i < this.salesMargins.length; i++) {
        //     if (i === index) continue; // Skip current row
        //     const otherRow = this.salesMargins.at(i) as FormGroup;
        //     const otherStart = +otherRow?.get('marginLimitStart')?.value;
        //     const otherEnd = +otherRow?.get('marginLimitEnd')?.value;
        //     // Check overlap for Limit Start
        //     if (currentStart > otherStart && currentStart < otherEnd) {
        //         isStartOverlap = true;
        //     }
        //     // Check overlap for Limit End
        //     if (currentEnd > otherStart && currentEnd < otherEnd) {
        //         isEndOverlap = true;
        //     }
        //     // Check if the entire range is within another range
        //  isRangeWithin = currentStart >= otherStart && currentEnd <= otherEnd;
        // }
        // // Set or clear errors independently for Start and End fields
        // if (isStartOverlap || isEndOverlap || isRangeWithin) {
        //     this.setOrClearError(row?.get('marginLimitStart'), 'overlap', isStartOverlap);
        //     this.setOrClearError(row?.get('marginLimitEnd'), 'overlap', isEndOverlap);
        //     this.setOrClearError(row?.get('marginLimitStart'), 'isRangeWithin', isRangeWithin);
        //     this.setOrClearError(row?.get('marginLimitEnd'), 'isRangeWithin', isRangeWithin);
        //   } else {
        //     this.setOrClearError(row?.get('marginLimitStart'), 'overlap', false);
        //     this.setOrClearError(row?.get('marginLimitEnd'), 'overlap', false);
        //   }
    }

    setOrClearError(control: AbstractControl, errorKey: string, condition: boolean) {
        if (condition) {
            control.setErrors({ [errorKey]: true });
        } else {
            if (control.hasError(errorKey)) {
                control.setErrors(null);
            }
        }
    }

    getAllEmailTemplateList() {
        this.itemsLoad = true;
        this.service.getAllEmailTemplate({ "emailTempSourceType": 0, "companyId": this.selectedCompanyId }).subscribe((rData: any) => {
            if (rData.data && rData.data.length > 0) {
                this.templateList = rData.data.map((template: any) => {
                    return {
                        ...template,
                        templateName: template.emailTempTitle,
                        emailTempCompany: template.emailTempCompany.companyName,
                        emailTempSourceType: template.emailTempSourceType == 1
                            ? "Purchase"
                            : template.emailTempSourceType == 2
                                ? "Quote"
                                : template.emailTempSourceType == 3
                                    ? "Customer"
                                    : ""
                    };
                });
            } else {
                this.templateList = [];
            }
            this.itemsLoad = false;
        }, () => {
            this.templateList = [];
            this.itemsLoad = false;
        });
    }

    getAllPermittedList() {
        this.itemsLoad = true;
        this.service.getAllPermittedList().subscribe((rData: any) => {
            if (rData.data && rData.data.length > 0) {
                this.permittedIpList = rData.data.map((template: any) => {
                    return {
                        ...template,
                        permitedipCompanyId: template.permitedipCompany.companyId,
                        companyName: template.permitedipCompany.companyName,
                    };
                });
            } else {
                this.permittedIpList = [];
            }
            this.itemsLoad = false;
        }, () => {
            this.permittedIpList = [];
            this.itemsLoad = false;
        });
    }

    toggleEmailTemplateModal() {
        this.EmailTemplateListModal.open();
    }

    togglePermittedTemplateModal() {
        this.getAllPermittedList();
        this.PermittedIpListModal.open();
    }

    navigateToEmailTemplate() {
        this.router.navigate(['/access-module/settings/general-settings/email-template'])
    }

    navigateToPermittedIp() {
        this.showpermittedForm = !this.showpermittedForm;
    }

    navigateToEditPermittedIp(permitedipId: any) {
        this.showpermittedForm = !this.showpermittedForm;
    }

    navigateToEditTemplate(value: any) {
        const encryptedParams = CryptoJS.AES.encrypt(String(value), environment.secret_key).toString();
        this.router.navigate(['/access-module/settings/general-settings/email-template'], { queryParams: { param: encryptedParams } });
    }

    deleteEmailTemplate(value: any) {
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
                this.service.deleteEmailTemplete({
                    'emailTempId': value,
                }).subscribe((rData: any) => {
                    if (rData.status == "Success") {
                        this.appService.createToast('Template Deleted.', 'success');
                        this.getAllEmailTemplateList();
                    }
                });
            }
        });
    }

    togglePermittedIPStandardForm() {
        this.reset_form();
        this.showpermittedForm = !this.showpermittedForm;
    }

    toggleStockAdjustment() {
        this.router.navigate(['/access-module/settings/item-adjustment']);

    }
    toggleSalesReorder() {
        this.router.navigate(['/access-module/settings/sales-reorder']);

    }
    toggleBulkStockAdjustment(){
        this.router.navigate(['/access-module/settings/bulk-item-adjustment']);

    }

    
    navigateToRiskSettings() {
        this.router.navigate(['/access-module/settings/general-settings/risk-settings'])
    }
}
