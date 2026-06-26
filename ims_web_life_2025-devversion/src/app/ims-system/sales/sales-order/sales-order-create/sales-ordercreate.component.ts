import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';
import { map } from 'rxjs';
import Swal from 'sweetalert2';
import { ChangeDetectorRef, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray } from '@angular/forms';
import { debounceTime, Subject, switchMap } from 'rxjs';
import { NgSelectComponent } from '@ng-select/ng-select';

interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
    selector: 'app-sales-ordercreate',
    templateUrl: './sales-ordercreate.component.html',
    styleUrls: ['./sales-ordercreate.component.css'],
})
export class SalesOrdercreateComponent implements OnInit {
    @ViewChild('SalesPreviousHistoryModal') SalesPreviousHistoryModal!: ModalComponent;
    @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
    @ViewChild('PartSearchModal') PartSearchModal!: ModalComponent;
    @ViewChildren('nextField') nextFields!: QueryList<NgSelectComponent>;
    @ViewChildren('attributeField') attributeFields!: QueryList<NgSelectComponent>;
    @ViewChild('branchSelect') branchSelect!: NgSelectComponent;
    @ViewChild('superseded') supersededInput!: ElementRef<HTMLInputElement>;
    @ViewChild('customerSelect') customerSelect!: NgSelectComponent;
    @ViewChildren('salesItemSelect') salesItemSelects!: QueryList<NgSelectComponent>;
    @ViewChildren('salesItemdropdownSelect') salesItemdropdownSelects!: QueryList<NgSelectComponent>;
    @ViewChild('vinInput') vinInput!: ElementRef;
    @ViewChildren('tableRow') tableRows!: QueryList<ElementRef>;
    createSalesParams!: FormGroup;
    quickCustomerForm!: FormGroup;
    showCustomerModal = false;
    emailForm!: FormGroup;
    form!: FormGroup;
    paymentForm!: FormGroup;
    itemList: any[] = [];
    companyList: any[] = [];
    branchList: any[] = [];
    customerList: any[] = [];
    customerContactList: any[] = [];
    brandList: any[] = [];
    typeList: any[] = [];
    attributeList: any[] = [];
    salesMarginData: any = [];
    finalsalesItems: any[] = [];
    purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
    paymentMethodsList: any[] = [];
    userList: any[] = [];
    tableData: any[] = [];
    testtableData: any[] = [];
    bankList: any[] = [];
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    searchPartNumber = new Subject<string>();
    is_btn_active: boolean = false;
    isValid: boolean = false;
    isLoading: boolean = true;
    isSubmitForm = false;
    isPaymentSubmitForm = false;
    isAdminApproval: boolean = false;
    showLSP: boolean = false;
    isSubmitParams = false;
    showpayLaterView: boolean = false;
    isFirstLoad = true;
    isPrint: boolean = false;
    poHistory: boolean = false;
    cashallowFlag = true;
    tab: string = 'purchase';
    contactNumber: string = '';
    shippingAddress: string = '';
    emailId: string = '';
    customername: string = '';
    minDate!: string;
    maxDate!: string;
    search: string = '';
    partnumber: string = '';
    brandname: string = '';
    typename: string = '';
    typedValue: string = '';
    customerAvailableCredit: string = '';
    vat: any = 0;
    tempVat: any = 0;
    salesMargin: any = 0;
    salesLSPMargin: any = 0;
    itemTotalStock: number = 0.0;
    LoggeduserDiscount = 0;
    CustomererDiscount = 0;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    selectedIndex: number = 0;
    selectedRowIndex: number = 0;
    totalRowsPO: number = 0;
    totalRowsSO: number = 0;
    saleMargin: string = '0';
    selectedItem: any;
    paymentMethod: any;
    selectedCustomer: any;
    salesId!: any;
    pricestandardData: any;
    cheqminDate!: string;
    customerUtilizedCredit: any;
    customerCreditLimit: any;
    itemPartNumber: any;
    companyName: any;
    userId: any;
    salesMan: any;
    roleName: any;
    userContact: any;
    customerIsInvoiceNeeded: any;
    purchaseTotal: any;
    salesTotal: any;
    emailFrommail: any;
    emailPassword: any;
    updatedEmailBody: any;
    filteredParamsPO = { page: 1, size: 20 };
    filteredParamsSO = { page: 1, size: 20 };
    loadingMessage ='';
    isSaving =false;
    emailBody = `
    Hello
    Greetings from Germanparts.ae
    PFA {{{sales_inv_number}}}
    Best Regards,
    {{{user_name}}} / {{{user_custom_designation}}}
    {{{user_custom_company_mail_id}}}
    {{{user_company}}}
    P : {{{user_phone}}}`;

    filteredParams = {
        page: 1,
        size: 10,
    };

    purchaseHistorycols: any[] = [
        { field: 'costsheetNumber', title: 'Cost-Sheet No:' },
        { field: 'supplierName', title: 'Vendor Name' },
        { field: 'costsheetUpdatedOn', title: 'Stock Date' },
        { field: 'costsheetItems', title: 'Qty', headerClass: 'rightHead', sort: false },
        { field: 'itemMasterFob', title: 'FOB Cost', headerClass: 'rightHead', sort: false },
        { field: 'costsheetItemLandedCost', title: 'Landed Cost', headerClass: 'rightHead', sort: false },
    ];

    salesHistorycols: any[] = [
        { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
        { field: 'salesorderInvoiceDate', title: 'Sale Date' },
        { field: 'customerName', title: 'Customer Name' },
        { field: 'salesItemQuantity', title: 'Quantity', headerClass: 'rightHead', sort: false },
        { field: 'salesItemUnitprice', title: 'Unit Price', headerClass: 'rightHead', sort: false },
        { field: 'salesItemNetprice', title: 'Net Price', headerClass: 'rightHead', sort: false },
    ];

    constructor(
        public fb: FormBuilder,
        public itemasterService: ItemMasterService,
        private service: PostAuthService,
        private appService: AppService,
        private router: Router,
        private route: ActivatedRoute,
        private cd: ChangeDetectorRef
    ) {
        this.createSalesParams = this.fb.group({
            salesorderId: [''],
            salesorderInvoiceNumber: [''],
            salesorderCustomerId: ['', [Validators.required]],
            salesorderCustomerMultiContactId: [''],
            salesorderCustomer: [Object],
            salesorderCustomerMultiContact: [Object],
            salesorderInvoiceDate: [new Date().toISOString().split('T')[0], [Validators.required]],
            // salesorderInvoiceDate: [{ value: new Date().toISOString().split('T')[0], disabled: true }, [Validators.required]],
            salesorderCompanyId: ['', [Validators.required]],
            salesorderCompany: [Object],
            salesorderBranchId: ['', [Validators.required]],
            salesorderBranch: [Object],
            isItemNumberAllowed: [false],
            isRemoveSpecialCharaAllowed: [false],
            isBrandAllowed: [false],
            isItemTypeAllowed: [false],
            salesItems: this.fb.array([]),
            salesorderType: [0],
            salesorderNote: [''],
            salesorderStatus: ['0'],
            salesorderTotal: ['0.00'],
            salesorderDiscount: ['0.00'],
            salesorderAmount: ['0.00'],
            salesorderMaxDiscountt: ['0.00'],
            salesorderVAT: ['0.00'],
            salesorderLPONumber: [''],
            salesorderregorvinNumber: [''],
            salesordercustomerName: [''],
            salesordercustomerContact: [''],
        });
        this.emailForm = this.fb.group({
            companyId: ['', [Validators.required]],
            emailTemplate: [[]],
            emailCustomerContacts: ['', [Validators.required]],
            emailFromName: ['', [Validators.required]],
            emailFrommail: ['', [Validators.required]],
            emailPassword: [''],
            emailCC: [''],
            emailBCC: ['', Validators.email],
            emailSubject: ['', [Validators.required]],
            emailBody: ['', [Validators.required]],
            pdfData: [Object],
            itemId: [''],
            isItemNumberAllowed: [false],
            isRemoveSpecialCharaAllowed: [false],
            isItemTypeAllowed: [false],
            isBrandAllowed: [false],
        });
        this.createSalesParams.get('salesorderType')?.valueChanges.subscribe((value) => { });
        this.setupValueChanges();
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.emailForm.patchValue({
                companyId: this.selectedCompanyId,
            });
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.onCompanyChange(this.selectedCompanyId, '');
            this.createSalesParams.patchValue({
                salesorderCompanyId: this.selectedCompanyId.toString(),
            });
            this.emailForm.patchValue({
                companyId: this.selectedCompanyId.toString(),
            });
        }
    }

    ngOnInit() {
        this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
        // this.route.queryParams.subscribe((params) => {
        //     const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesId']), environment.secret_key);
        //     this.salesId = bytes.toString(CryptoJS.enc.Utf8);
        // });
        this.route.queryParams.subscribe((params) => {
            if (params['salesId']) {
                try {
                    const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesId']), environment.secret_key);
                    this.salesId = parseInt(bytes.toString(CryptoJS.enc.Utf8), 10);
                } catch (e) {
                    console.error('Failed to decrypt salesquotationId', e);
                    this.salesId = 0;
                }
            } else {
                this.salesId = 0;
            }
        });
        this.getUserDetails();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
        const today1 = new Date();
        today1.setMonth(today.getMonth() - 3);
        this.cheqminDate = today1.toISOString().split('T')[0];
        const localUserId = atob(atob(atob(localStorage.getItem('userId')!)));
        this.getLoggedUserDetails(localUserId);
        if (this.salesId != 0) {
            if (this.userRoleLevel != 1 && this.userRoleLevel != 4) {
                this.getAllCompanyList();
            }
            this.getSalesOrderDetailsById();
        } else {
            if (this.userRoleLevel != 1 && this.userRoleLevel != 4) {
                this.getAllCompanyList();
            }
            this.salesId = '';
            this.createSalesOrderRow();
            this.addSalesRow();
            this.isLoading = false;
        }
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getUniqueItemMasterListByBranchId({
                        companyId: this.createSalesParams.value.salesorderCompanyId,
                        partNumber: partNumber,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.itemList = rdata.data.map((item: any) => {
                        return {
                            ...item,
                            itemasterId: item.itemasterId,
                            itemasterNumber: this.capitalize(item.itemasterNumber),
                            unitName: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                            itemUnitId: item.itemasterUnitId.unitID,
                            itemdisplay: `${this.capitalize(item.itemasterNumber)} - ${this.capitalize(item.itemasterName)}`,
                        };
                    });
                }
            });
        this.searchPartNumber
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getSupersededItemDetailsbyPartnumber({
                        companyId: this.createSalesParams.value.salesorderCompanyId,
                        itemasterNumber: partNumber,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.testtableData = rdata.data.map((item: any) => {
                        return {
                            ...item,
                            itemasterId: item.itemasterId,
                            itemNumber: this.capitalize(item.itemasterNumber),
                            brand: item.brandName,
                            type: item.typeName,
                            unit: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                            subType: item.superitemNumber != null ? 'Superseded' : 'Substitute',
                            stockInHand: item?.itemInventoryDetails[0].iteminventoryStockQuantity,
                            price: item?.itemasterAverageprice,
                            valueId: item?.itemAttribute[0]?.itemattributeValueId?.attributevalueId,
                        };
                    });
                }
            });

this.paymentForm.get('paymentMethod')?.valueChanges.subscribe(value => {
    const receiverCtrl = this.paymentForm.get('receiverId');

    if (value === 9) {
        receiverCtrl?.disable();   // ✅ works
        receiverCtrl?.reset();     // optional: clear value
    } else {
        receiverCtrl?.enable();    // ✅ works
    }
});
    }

    getUserDetails() {
        this.service.get_user_details_by_id({ userId: this.userId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.salesMan = rData.data.userName;
                this.roleName = rData.data.userRole.roleName;
                this.userContact = rData.data.userPhoneCode + rData.data.userPhone;
            }
        });
    }

    onCheckboxTypeChange(type: number, event: Event) {
        const input = event.target as HTMLInputElement;
        if (input.checked) {
            this.createSalesParams.patchValue({ salesorderType: type });
        } else {
            input.checked = true;
        }
    }

    ngAfterViewInit() {
        this.attributeFields.changes.subscribe(() => { });
        setTimeout(() => {
            this.isFirstLoad = false;
        }, 500);
    }

    getLoggedUserDetails(userId: any) {
        this.service.get_user_details_by_id({ userId: userId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.LoggeduserDiscount = rData.data.userRole.roleDiscount;
            } else {
                this.appService.createToast('User Details Not Found', 'error');
                return;
            }
        });
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
    }

    preventNegativeValue(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (parseFloat(input.value) < 0) {
            input.value = input.value.replace('-', '');
            input.dispatchEvent(new Event('input'));
        }
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    formatPrice(value: number, format: string, noCommas: boolean = false): string {
        const truncatedValue = Math.round(value * 100) / 100;
        if (noCommas) {
            return truncatedValue.toFixed(2);
        }
        switch (format) {
            case 'UAE':
                return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(truncatedValue);
            case 'IND':
                return this.formatIndianNumber(truncatedValue);
            default:
                return truncatedValue.toFixed(2);
        }
    }

    getLockedatributeList(companyId: any) {
        this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.attributeList = rdata.data;
            } else {
            }
        });
    }

    onBankChange(data: any) {
        this.paymentForm.patchValue({
            paymentBank: data,
        });
    }

    loadInitialData(companyId: any) {
        this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: companyId, partNumber: '' }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.itemList = rdata.data.map((item: any) => {
                    return {
                        ...item,
                        itemasterId: item.itemasterId,
                        itemasterNumber: this.toUpperCase(item.itemasterNumber),
                        unitName: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                        itemdisplay: `${this.capitalize(item.itemasterNumber)} - ${this.capitalize(item.itemasterName)}`,
                    };
                });
            }
        });
    }

    isValidInput(attribute: any): boolean {
        return attribute.attributevalueId ? true : false;
    }

    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data.organisationCompanys.map((item: any) => {
                    return {
                        ...item,
                        companyNameView: this.toUpperCase(item.companyName),
                    };
                });
                if (this.userRoleLevel == 5 && this.salesId == 0) {
                    this.createSalesParams.patchValue({
                        salesorderCompanyId: this.selectedCompanyId,
                    });
                    this.emailForm.patchValue({
                        companyId: this.selectedCompanyId,
                    });
                    this.onCompanyChange(this.selectedCompanyId, '');
                }
            }
        });
    }

    setupValueChanges(): void {
        this.createSalesParams.get('salesorderType')?.valueChanges.subscribe((value) => {
            const creditControl = this.createSalesParams.get('salesorderType');
            if (value === 0 && this.selectedCustomer?.customerIscredit === false) {
                creditControl?.setValue(0, { emitEvent: false });
                creditControl?.disable({ emitEvent: false });
            } else {
                creditControl?.enable({ emitEvent: false });
            }
            creditControl?.updateValueAndValidity({ emitEvent: false });
        });
    }

    async getSalesOrderDetailsById() {
        this.service.getSalesDraftDetailsById({ salesorderId: this.salesId }).subscribe(async (rData: any) => {
            if (rData.status == 'Success') {
                if (rData.data.companyMarginList.length == 0) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Margins are not yet created?',
                        text: 'This action will redirect the margin settings page. Do you want to proceed?',
                        showCancelButton: true,
                        confirmButtonText: 'OK',
                        cancelButtonText: 'CANCEL',
                        reverseButtons: true,
                        padding: '2em',
                        allowOutsideClick: false,
                        customClass: {
                            popup: 'sweet-alert-popup',
                        },
                    }).then((result) => {
                        if (result.value) {
                            this.router.navigate(['/access-module/settings/general-settings'], {});
                        }
                    });
                }
                this.salesMargin = 0.0;
                this.salesLSPMargin = 0.0;
                this.salesMarginData = rData.data !== null ? rData.data.companyMarginList : [];
                this.companyName = rData.data.salesorderCompany.companyName;
                this.getTaxingDetailsbycompanyId(rData.data.salesorderCompany.companyId);
                this.loadInitialData(rData.data.salesorderCompany.companyId);
                this.contactNumber =
                    rData.data.salesorderCustomer != null
                        ? rData.data.salesorderCustomer?.customerCountryCode + rData.data.salesorderCustomer?.customerContactNumber
                        : 'Email not registered';
                this.emailId = rData.data.salesorderCustomer != null ? rData.data.salesorderCustomer?.customerContactEmail : 'Email not registered';
                this.customername =
                    rData.data.salesorderCustomer?.customerType === 1
                        ? rData.data.salesorderCustomer?.customerCompanyName
                        : rData.data.salesorderCustomer?.customerContactName;
                this.vat = !rData.data.salesorderCustomer?.customerIsVAT ? 0.0 : this.vat;
                const primaryAddress = rData.data.salesorderCustomer?.customerAddress.find(
                    (addr: { custAddressPrimary: number }) => addr.custAddressPrimary === 1
                );
                if (primaryAddress) {
                    this.shippingAddress = `
          ${primaryAddress.custAddressBuildingName ? primaryAddress.custAddressBuildingName + ',' : ''}
          ${primaryAddress.custAddressStreetName ? primaryAddress.custAddressStreetName + ',' : ''}
          ${primaryAddress.custAddressLandMark ? primaryAddress.custAddressLandMark + ',' : ''} 
          ${primaryAddress.custAddressCity?.cityName || ' - '} ,
          ${primaryAddress.custAddressCity?.cityState?.stateName || ' - '},
          ${primaryAddress.custAddressCity?.cityState?.stateCountry?.countryName || ' - '}
          `.trim();
                } else {
                    this.shippingAddress = 'Address not available';
                }
                this.onCompanyChange(rData.data.salesorderCompany.companyId, rData.data.salesorderCustomer?.customerId);
                this.createSalesParams.patchValue({
                    salesorderId: rData.data.salesorderId,
                    salesorderInvoiceNumber: rData.data.salesorderInvoiceNumber,
                    salesorderCustomerMultiContact: rData.data.salesorderCustomerMultiContact ? rData.data.salesorderCustomerMultiContact : null,
                    salesorderCustomerMultiContactId: rData.data.salesorderCustomerMultiContact
                        ? rData.data.salesorderCustomerMultiContact.customercontactId
                        : '',
                    salesorderCustomerId: rData.data.salesorderCustomer?.customerId,
                    salesorderCustomer: rData.data.salesorderCustomer,
                    salesorderInvoiceDate: new Date(rData.data.salesorderInvoiceDate).toISOString().split('T')[0],
                    salesorderCompanyId: rData.data.salesorderCompany.companyId,
                    salesorderCompany: rData.data.salesorderCompany,
                    salesorderBranchId: rData.data.salesorderBranch.branchId,
                    salesorderBranch: rData.data.salesorderBranch,
                    salesorderType: rData.data.salesorderType,
                    salesorderStatus: rData.data.salesorderStatus,
                    salesorderNote: rData.data.salesorderNote,
                    salesorderTotal: rData.data.salesorderTotal.toFixed(2),
                    salesorderDiscount: rData.data.salesorderDiscount ? rData.data.salesorderDiscount.toFixed(2) : '0.00',
                    salesorderVAT: rData.data.salesorderVAT.toFixed(2),
                    salesorderAmount: (rData.data.salesorderTotal + rData.data.salesorderVAT - rData.data.salesorderDiscount || 0).toFixed(2),
                    salesorderLPONumber: rData.data.salesorderLPONumber,
                    salesorderregorvinNumber: rData.data.salesorderregorvinNumber,
                });
                this.cashallowFlag = rData.data.salesorderBranch?.branchcashallowedFlag;
                rData.data.salesItems.forEach((item: any, index: number) => {
                    this.onPOItemChange(item.salesitemitemmaster.itemMaster, index, false);
                    if (Array.isArray(item.attributeList)) {
                        const outputArray: any[] = [];
                        item.attributeList.forEach((attrItem: any) => {
                            const parentAttribute = attrItem.itemattributeParentId;
                            const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                            if (existingAttribute) {
                                existingAttribute.attributeValueItems.push(attrItem.itemattributeValueId);
                            } else {
                                const newAttribute = {
                                    ...parentAttribute,
                                    attributeValueItems: [attrItem.itemattributeValueId],
                                };
                                outputArray.push(newAttribute);
                            }
                        });
                        let LSPAvgcost = '0.00';
                        if (item.salesitemitemmaster.itemMaster.itemasterAverageprice) {
                            if (item.salesitemitemmaster.itemMaster.itemasterSpecialprice != 0 && item.salesitemitemmaster.itemMaster.itemasterSpecialprice != null) {
                                item.salesitemitemmaster.itemMaster.itemasterAverageprice = item.salesitemitemmaster.itemMaster.itemasterSpecialprice;
                                // console.log("--------rdata.data.itemMaster.itemasterAverageprice--------",rdata.data.itemMaster.itemasterAverageprice)
                            }
                            const filteredRow = this.salesMarginData.find(
                                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                    row.marginType === 1 &&
                                    item.salesitemitemmaster.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                    item.salesitemitemmaster.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                            );
                            const LSPfilteredRow = this.salesMarginData.find(
                                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                    row.marginType === 0 &&
                                    item.salesitemitemmaster.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                    item.salesitemitemmaster.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                            );
                            if (filteredRow) {
                                this.salesMargin = filteredRow.marginSales;
                            } else {
                                this.salesMargin = 0;
                            }

                            if (LSPfilteredRow) {
                                this.salesLSPMargin = LSPfilteredRow.marginSales;
                            } else {
                                this.salesLSPMargin = 0;
                            }
                            // old lsp calc ->Calculated lsp again based on calculated avg price
                            // LSPAvgcost = parseFloat(rdata.data.itemMaster.itemasterAverageprice + parseFloat(rdata.data.itemMaster.itemasterAverageprice) * parseFloat(LSPfilteredRow.marginSales) / 100).toFixed(2);
                            LSPAvgcost = parseFloat(item.salesitemitemmaster.itemMaster.itemasterAverageprice).toFixed(2);
                            // let unitPrice = parseFloat(LSPAvgcost + (parseFloat(LSPAvgcost) * parseFloat(this.salesMargin)/100)).toFixed(2);
                            let LSPprice = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesLSPMargin) / 100)).toFixed(2);
                            let RSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (parseFloat(this.salesMargin) / 100)).toFixed(2);
                            let discountAmount = '0';
                            if (this.LoggeduserDiscount > 0) {
                                discountAmount = (((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * this.LoggeduserDiscount) / 100).toFixed(2);
                                LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
                            }
                            if (Number(this.CustomererDiscount) > 0) {
                                LSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (this.CustomererDiscount / 100)).toFixed(2);
                            }
                            if (parseFloat(LSPprice) > parseFloat(item.salesitemUnitcost)) {
                                this.isAdminApproval = true;
                            }
                            this.salesItems.push(
                                this.fb.group({
                                    salesitemId: [item.salesitemId],
                                    salesitemAveragetcost: [item.salesitemAveragetcost],
                                    salesitem: [item.salesitemitemmaster.itemMaster.itemasterId],
                                    salesitembrand: [item.salesitemitemmaster.iteminventoryBrandId.brandId],
                                    salesitemtype: null,
                                    salesitemValueId: [item.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueId],
                                    salesitemitemmaster: [item.salesitemitemmaster],
                                    salesitemName: [item.salesitemitemmaster.itemMaster.itemasterName],
                                    salesitemQuantity: [item.salesitemQuantity.toFixed(2), Validators.required],
                                    salesitemUnitcost: [item.salesitemUnitcost.toFixed(2), Validators.required],
                                    salesitemogUnitcost: [item.salesitemUnitcost],
                                    salesitemVAT: [item.salesitemVAT],
                                    salesitemDisplayVAT: [(item.salesitemVAT * item.salesitemQuantity).toFixed(2)],
                                    LSPcost: LSPprice,
                                    RSPcost: RSPprice,
                                    amount: [(item.salesitemUnitcost * item.salesitemQuantity + item.salesitemVAT * item.salesitemQuantity).toFixed(2)],
                                    salesitemCreatedBy: [item.salesitemCreatedBy],
                                    salesitemCreatedOn: [item.salesitemCreatedOn],
                                    salesitemUpdatedBy: [item.salesitemUpdatedBy],
                                    salesitemUpdatedOn: [item.salesitemUpdatedOn],
                                    salesitemdeleteFlag: [item.salesitemdeleteFlag],
                                    deleteFlag: [item.salesitemdeleteFlag],
                                    attributeList: [outputArray],
                                    itemStock: [
                                        item.salesitemitemmaster.reservedStockQuantity
                                            ? parseFloat(item.salesitemitemmaster.iteminventoryStockQuantity) -
                                            parseFloat(item.salesitemitemmaster.reservedStockQuantity)
                                            : item.salesitemitemmaster.iteminventoryStockQuantity,
                                    ],
                                    salesitemBin: [
                                        (item.salesitemitemmaster.iteminventoryIsle && item.salesitemitemmaster.iteminventoryIsle.branchBinconfigIsleName
                                            ? this.toUpperCase(item.salesitemitemmaster.iteminventoryIsle.branchBinconfigIsleName)
                                            : '-') +
                                        '-' +
                                        (item.salesitemitemmaster.iteminventoryRack ? item.salesitemitemmaster.iteminventoryRack : '-'),
                                    ],
                                    itemClass:item.salesitemitemmaster?.itemMaster?.itemasterStockClass
                                })
                            );
                        }
                        this.finalsalesItems = this.salesItems.value;
                    } else {
                    }
                });
                this.itemList = rData.data.salesItems.map((item: any) => {
                    return {
                        ...item.salesitemId,
                        itemasterId: item.salesitemitemmaster.itemMaster.itemasterId,
                        itemasterNumber: this.toUpperCase(item.salesitemitemmaster.itemMaster.itemasterNumber),
                        unitName: ' (' + this.capitalize(item.salesitemitemmaster.itemMaster.itemasterUnitId.unitName) + ')',
                        itemUnitId: item.salesitemitemmaster.itemMaster.itemasterUnitId.unitID,
                        itemdisplay: `${this.capitalize(item.salesitemitemmaster.itemMaster.itemasterNumber)} - ${this.capitalize(
                            item.salesitemitemmaster.itemMaster.itemasterName
                        )}`,
                    };
                });
                this.isLoading = false;
            } else {
                this.isLoading = false;
            }
        });
    }

    onCompanyChange($event: any, customerID: any) {
        if (this.salesItems.length > 0) {
            this.salesItems.clear();
            this.updateNetAmount();
        }
        if ($event && this.salesId == 0) {
            this.createSalesOrderRow();
            this.addSalesRow();
        }
        const selectedCompany = this.companyList.find((comp) => comp.companyId == $event);
        this.createSalesParams.patchValue({
            salesorderCompany: selectedCompany,
            salesorderCustomerId: '',
            salesorderCustomer: '',
            salesorderBranchId: '',
            salesorderBranch: '',
        });
        this.createSalesParams.patchValue({
            salesorderCompany: selectedCompany,
        });
        this.getLockedatributeList($event);
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data.map((item: any) => {
                    return {
                        ...item,
                        branchNameView: this.toUpperCase(item.branchName),
                    };
                });
                if (this.salesId == 0) {
                    this.service.sales_margin_list_by_companyId({ companyId: $event }).subscribe((rData: any) => {
                        if (rData.status == 'Success') {
                            if (rData.data.length == 0) {
                                Swal.fire({
                                    icon: 'warning',
                                    title: 'Margins are not yet created?',
                                    text: 'This action will redirect the margin settings page. Do you want to proceed?',
                                    showCancelButton: true,
                                    confirmButtonText: 'OK',
                                    cancelButtonText: 'CANCEL',
                                    reverseButtons: true,
                                    padding: '2em',
                                    allowOutsideClick: false,
                                    customClass: {
                                        popup: 'sweet-alert-popup',
                                    },
                                }).then((result) => {
                                    if (result.value) {
                                        this.router.navigate(['/access-module/settings/general-settings'], {});
                                    }
                                });
                            }
                            this.salesMargin = 0.0;
                            this.salesMarginData = rData.data !== null ? rData.data : [];
                        }
                    });
                }
                if (this.userRoleLevel == 5 && this.salesId == 0) {
                    this.createSalesParams.patchValue({
                        salesorderBranchId: this.selectedBranchId,
                    });
                    this.onBranchChange(this.selectedBranchId);
                }
            }
            if (this.createSalesParams.value.salesorderId == '') {
                this.getTaxingDetailsbycompanyId($event);
            }
        });
        this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => {
                        console.log("------customer.id---",customer.customerId);
                        console.log("------customer.customerCompanyName---",customer.customerCompanyName);
                        const customerName =
                            customer.customerType === 1 ? this.toUpperCase(customer.customerCompanyName) : this.toUpperCase(customer.customerContactName);
                        return {
                            ...customer,
                            customerId: customer.customerId,
                            customerName: `${customerName}`,
                        };
                    });
                if (this.salesId != 0 && customerID != '') {
                    this.onCustomerChange(customerID, true);
                }
            }
        });
        this.getDatasForPurchase($event);
        setTimeout(() => {
            if (this.branchSelect) {
                this.branchSelect.focus();
            }
        }, 100);
    }

    getTaxingDetailsbycompanyId($event: any) {
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.vat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.0;
                this.tempVat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.0;
            }
        });
    }

    focusNextInputcustomer() {
        setTimeout(() => {
            const nextInput = document.querySelector(`#dateInput`) as HTMLElement;
            if (nextInput) {
                nextInput.focus();
            }
        }, 100);
    }

    focusNextInputDate() {
        setTimeout(() => {
            const nextIndex = this.salesItems.length - 1;
            const nextSelect = this.salesItemSelects.toArray()[nextIndex];
            if (nextSelect) {
                nextSelect.focus();
            } else {
            }
        }, 300);
        this.isFirstLoad = false;
    }

    focusNextInput(index: number) {
        setTimeout(() => {
            const nextField = this.nextFields.toArray()[index];
            if (nextField) {
                nextField.focus();
            }
        }, 100);
    }

    focusNextInput2(index: number) {
        setTimeout(() => {
            const nextInput = document.querySelector(`#next-input2-${index}`) as HTMLElement;
            if (nextInput) {
                nextInput.focus();
            }
        }, 100);
    }

    focusAttributeField(index: number) {
        setTimeout(() => {
            const attributeFieldsArray = this.attributeFields.toArray();
            if (attributeFieldsArray.length > index) {
                attributeFieldsArray[index].focus();
            }
        }, 200);
    }

    focusNextInputStock(index: number) {
        setTimeout(() => {
            const nextInput = document.querySelector(`#next-input3-${index}`) as HTMLElement;
            if (nextInput) {
                nextInput.focus();
            }
        }, 100);
    }

    addSalesRowAndFocus(index: number): void {
        this.addSalesRow();
        setTimeout(() => {
            const nextInput = document.getElementById(`next-input3-${index + 1}`) as HTMLInputElement;
            if (nextInput) {
                nextInput.focus();
            }
        }, 100);
    }

    onCustomerChange(event: any, editFlag: boolean): void {
            if (!event || typeof event === 'string') {
        return;
    }

    const selectedCustomer = this.customerList.find(
        (cust) => cust.customerId === event
    );

    if (!selectedCustomer) {
        return;
    }
        // const selectedCustomer = this.customerList.find((cust) => cust.customerId === event);
        this.customerIsInvoiceNeeded = selectedCustomer.customerIsInvoiceNeeded;
        this.createSalesParams.patchValue({
            salesorderCustomer: selectedCustomer,
        });
        this.vat = !selectedCustomer?.customerIsVAT ? 0.0 : this.tempVat;
        this.CustomererDiscount = selectedCustomer?.customerDiscount ? selectedCustomer.customerDiscount : 0.0;
        this.service.getCustomerDetailsById({ customerId: event }).subscribe((rData) => {
            if (rData.status === 'Success') {
                setTimeout(() => {
                    this.vinInput.nativeElement.focus();
                });
                this.selectedCustomer = rData.data;
                if (this.selectedCustomer.customerIscredit && !this.cashallowFlag) {
                    this.createSalesParams.get('salesorderType')?.disable({ emitEvent: false });
                    this.createSalesParams.patchValue({
                        salesorderType: 1,
                    });
                } else {
                    this.createSalesParams.get('salesorderType')?.enable({ emitEvent: false });
                    if (this.selectedCustomer.customerIscredit) {
                    }
                }
                if (this.selectedCustomer.customerIscredit == false) {
                    if (editFlag == false) {
                        this.createSalesParams.get('salesorderType')?.enable({ emitEvent: false });
                        this.createSalesParams.patchValue({
                            salesorderType: 0,
                        });
                    }
                } else {
                    if (editFlag == false) {
                        this.createSalesParams.patchValue({
                            salesorderType: 1,
                        });
                    }
                    this.customerUtilizedCredit =
                        this.selectedCustomer.customerCreditLReached == null
                            ? (0).toFixed(2)
                            : this.pricestandardData
                                ? this.formatPrice(
                                    Number(this.selectedCustomer.customerCreditLReached.toFixed(2)),
                                    this.pricestandardData['priceStandardName'],
                                    false
                                )
                                : this.selectedCustomer.customerCreditLReached.toFixed(2);
                    const customerAvailableCredit = (
                        parseFloat(this.selectedCustomer.customerCreditLimit) - parseFloat(this.selectedCustomer.customerCreditLReached)
                    ).toFixed(2);
                    this.customerAvailableCredit =
                        this.selectedCustomer.customerCreditLReached == null
                            ? this.formatPrice(Number(this.selectedCustomer.customerCreditLimit.toFixed(2)), this.pricestandardData['priceStandardName'], false)
                            : this.pricestandardData
                                ? this.formatPrice(Number(customerAvailableCredit), this.pricestandardData['priceStandardName'], false)
                                : customerAvailableCredit;
                    this.customerCreditLimit = this.pricestandardData
                        ? this.formatPrice(this.selectedCustomer.customerCreditLimit.toFixed(2), this.pricestandardData['priceStandardName'], false)
                        : this.selectedCustomer.customerCreditLimit.toFixed(2);
                }
                this.customername =
                    this.selectedCustomer?.customerType === 1 ? this.selectedCustomer?.customerCompanyName : this.selectedCustomer?.customerContactName;
                this.contactNumber = this.selectedCustomer.customerCountryCode + this.selectedCustomer.customerContactNumber;
                this.emailId = this.selectedCustomer.customerContactEmail || ' - ';
                this.customerContactList = this.selectedCustomer.customerContacts;
                const address = this.selectedCustomer.customerAddress.find((addr: { custAddressPrimary: string }) => addr.custAddressPrimary === '1');
                this.shippingAddress = `
        ${address.custAddressBuildingName ? address.custAddressBuildingName + ',' : ''}
        ${address.custAddressStreetName ? address.custAddressStreetName + ',' : ''}
        ${address.custAddressLandMark ? address.custAddressLandMark + ',' : ''} 
        ${address.custAddressCity?.cityName || ' - '} ,
        ${address.custAddressCity?.cityState?.stateName || ' - '},
        ${address.custAddressCity?.cityState?.stateCountry?.countryName || ' - '}
        `.trim();
                this.cd.detectChanges();
                // const isCredit = rData.data.customerIscredit;
                // this.createSalesParams.patchValue({
                //   salesorderType: isCredit ? 1 : 0
                // });
            }
        });
        if (!selectedCustomer?.customerIsVAT) {
            this.appService.createToast('VAT is Excluded for this customer', 'warning');
        }
    }

    onCustomerContactChange(event: any, editFlag: boolean) {
        const selectedCustomerContact = this.customerContactList.find((contact) => contact.customercontactId === event);
        this.createSalesParams.patchValue({
            salesorderCustomerMultiContact: selectedCustomerContact,
        });
    }

    focusSalesItemDropdown(index: number, event: Event) {
        event.preventDefault();
        setTimeout(() => {
            const ngSelectArray = this.salesItemSelects.toArray();
            if (ngSelectArray[index]) {
                ngSelectArray[index].focus();
            }
        });
    }

    onSearch(term: any): void {
        this.typedValue = term.term;
        this.createSalesParams.patchValue({ salesordercustomerName: term.term });
    }

    validateInput(event: any): void {
        const matchedCustomer = this.customerList.find((customer) => customer.customerName.toLowerCase() === this.typedValue.toLowerCase());
        if (matchedCustomer) {
            this.createSalesParams.get('salesordercustomerName')?.setValue(matchedCustomer.customerName);
        } else if (this.typedValue) {
            this.createSalesParams.get('salesordercustomerName')?.setValue(this.typedValue);
        }
    }

    onBranchChange($event: any) {
        this.isFirstLoad = true;
        const selectedBranch = this.branchList.find((branch) => branch.branchId == $event);
        this.createSalesParams.patchValue({ salesorderBranchId: $event, salesorderBranch: selectedBranch });
        this.cashallowFlag = selectedBranch?.branchcashallowedFlag;
        this.itemList = [];
        this.brandList = [];
        if (this.salesItems.length > 0) {
            this.salesItems.clear();
            this.updateNetAmount();
            this.createSalesOrderRow();
            this.addSalesRow();
        }
        setTimeout(() => {
            if (this.customerSelect) {
                this.customerSelect.focus();
            }
        }, 100);
    }

    onItemChange(event: any, index: number): void {
        const partNumber = event.target.value;
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
    }

    onSubItemChange(partNumber: any): void {
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchPartNumber.next(partNumber);
            this.searchSubject.next(partNumber);
        }
    }

    onMouseWheel(event: WheelEvent): void {
        (event.target as HTMLInputElement).blur();
        event.preventDefault();
    }

    onValueChange(eachItem: any, index: number): void {
        if (eachItem.value.itemStock < eachItem.value.salesitemQuantity) {
            this.appService.createToast('Item Quantity exceeds the Stock Quantity', 'warning');
            this.salesItems.at(index).patchValue({
                salesitemQuantity: '',
                invalidUnitcostCSS: '',
                salesitemVAT: '',
                salesitemDisplayVAT: '',
                amount: '',
            });
            this.updateNetAmount();
        } else if (
            this.salesId != 0
                ? this.checkLSPCost(eachItem.value.LSPcost, eachItem.value.salesitemUnitcost)
                : this.checkLSPCost(eachItem.value.salesitemogUnitcost, eachItem.value.salesitemUnitcost)
        ) {
            this.appService.createToast('The Unit Cost must be greater than the LSP. This order needs Admin Approval.', 'warning');
            this.isAdminApproval = true;
            const quantity = eachItem.controls.salesitemQuantity.value;
            const unitCost = eachItem.controls.salesitemUnitcost.value;
            const unitVat = (unitCost * parseFloat(this.vat)).toFixed(2);
            const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
            let amount = (unitCost * quantity + parseFloat(vat)).toFixed(2);
            this.salesItems.at(index).patchValue({
                // unitCost:unitCost.toFixed(2),
                salesitemUnitcost: parseFloat(unitCost).toFixed(2),
                salesitemVAT: unitVat,
                salesitemDisplayVAT: vat,
                amount: amount,
                invalidUnitcostCSS: 'red',
            });
            this.updateNetAmount();
            // this.updateNetAmount();
            // this.salesItems.at(index).patchValue({
            //   salesitemVAT: "",
            //   invalidUnitcostCSS:'red',
            //   amount: ""
            // });
        } else {
            this.isAdminApproval = false;
            const quantity = eachItem.controls.salesitemQuantity.value;
            const unitCost = eachItem.controls.salesitemUnitcost.value;
            // const LSPfilteredRow = this.salesMarginData.find((row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
            //   row.marginType === 0 &&
            //   unitCost >= row.marginLimitStart &&
            //   unitCost <= row.marginLimitEnd
            // );
            // LSPAvgcost = parseFloat(unitCost + parseFloat(unitCost) * parseFloat(LSPfilteredRow.marginSales)/100).toFixed(2);
            const unitvat = (unitCost * parseFloat(this.vat)).toFixed(2);
            const vat = (quantity * unitCost * parseFloat(this.vat)).toFixed(2);
            let amount = (unitCost * quantity + parseFloat(vat)).toFixed(2);
            this.salesItems.at(index).patchValue({
                // unitCost:unitCost.toFixed(2),
                salesitemUnitcost: parseFloat(unitCost).toFixed(2),
                salesitemVAT: unitvat,
                salesitemDisplayVAT: vat,
                invalidUnitcostCSS: '',
                amount: amount,
            });
            this.updateNetAmount();
        }
    }

    checkLSPCost(lspcost: any, unitCost: any): boolean {
        return parseFloat(lspcost) > parseFloat(unitCost) ? true : false;
    }

    getItemDetails(itemasterId: any) {
        return this.itemasterService.getItemDetails({ itemasterId }).pipe(
            map((rData: any) => {
                if (rData.status == 'Success') {
                    return rData.data;
                } else {
                    return null;
                }
            })
        );
    }

    onPOItemChange(event: any, index: number, type: boolean): void {
        const selectedItemID = event.itemasterId;
        let itemMaster: any;
        if (selectedItemID) {
            let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
            if (itemDetails.length > 0) {
                itemMaster = itemDetails[0];
                this.processSalesItem(itemMaster, index, type);
                this.itemList = [];
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    itemMaster = fetchedItemMaster;
                    if (itemMaster) {
                        this.processSalesItem(itemMaster, index, type);
                    } else {
                    }
                });
            }
            const salesItems = this.createSalesParams.get('salesItems') as FormArray;
            if (salesItems.at(index)) {
                salesItems.at(index).patchValue({
                    salesitemQuantity: 0,
                    itemStock: 0,
                    salesitemUnitcost: '',
                    invalidUnitcostCSS: '',
                    LSPcost: null,
                    RSPcost: null,
                    salesitemValueId: '',
                    salesitembrand: '',
                    attributeList: [],
                    itemasterName: '',
                });
            }
        }
    }

    processSalesItem(itemMaster: any, index: number, type: boolean) {
        if (type) {
            const salesItems = this.createSalesParams.get('salesItems') as FormArray;
            salesItems.at(index).patchValue({
                salesitemitemmaster: { iteminventoryId: '', itemMaster },
                salesitemName: itemMaster.itemasterName,
                salesitembrand: '',
                attributeList: [],
            });
        }
        this.itemasterService
            .getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.createSalesParams.value.salesorderCompanyId })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.brandList = rdata.data;
                }
            });
    }

    createSalesOrderRow(): FormGroup {
        return this.fb.group({
            salesitem: ['', Validators.required],
            salesitemitemmaster: [Object],
            salesitemAttributeId: [''],
            salesitemValueId: ['', Validators.required],
            salesitembrand: ['', Validators.required],
            salesitemQuantity: ['0', [Validators.required, Validators.min(1)]],
            salesitemUnitcost: ['', [Validators.required, Validators.min(0)]],
            salesitemAveragetcost: [''],
            invalidUnitcostCSS: [''],
            salesitemogUnitcost: [''],
            salesitemVAT: [0.0, Validators.required],
            salesitemDisplayVAT: [0.0],
            attributeList: [[]],
            LSPcost: [{ value: 0, disabled: true }, Validators.required],
            RSPcost: [{ value: 0, disabled: true }, Validators.required],
            amount: [{ value: 0, disabled: true }, Validators.required],
            itemStock: [''],
            salesitemName: [''],
            salesitemBin: [''],
            itemClass:[''],
            salesitemdeleteFlag: [false],
            deleteFlag: [false],
        });
    }

    get salesItems(): FormArray {
        return this.createSalesParams.get('salesItems') as FormArray;
    }

    addSalesRow() {
        this.salesItems.push(this.createSalesOrderRow());
        this.onChanges();
        setTimeout(() => {
            if (!this.isFirstLoad) {
                const nextIndex = this.salesItems.length - 1;
                const nextSelect = this.salesItemSelects.toArray()[nextIndex];
                if (nextSelect) {
                    nextSelect.focus();
                } else {
                }
            }
        }, 300);
    }

    removeSalesRow(item: any, index: number): void {
        if (item.value.salesitem != '') {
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
                    if (this.salesItems.length > 1) {
                        if (item.value.salesitemId) {
                            let index = this.finalsalesItems.findIndex((eachitem) => eachitem.salesitemId == item.value.salesitemId);
                            this.finalsalesItems[index].salesitemdeleteFlag = true;
                        }
                        this.salesItems.removeAt(index);
                        this.updateNetAmount();
                    }
                }
            });
        } else {
            if (this.salesItems.length > 1) {
                if (item.value.salesitemId) {
                    let index = this.finalsalesItems.findIndex((eachitem) => eachitem.salesitemId == item.value.salesitemId);
                    this.finalsalesItems[index].salesitemdeleteFlag = true;
                }
                this.salesItems.removeAt(index);
                this.updateNetAmount();
            }
        }
    }

    changeTab(tabName: any) {
        this.tab = tabName;
    }

    ngOnChanges() {
    }

    // togglePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
    //     this.selectedItem = item.value;
    //     this.selectedItem['item_avg_price'] = (this.selectedItem.salesitemitemmaster.itemMaster.itemasterAverageprice + this.selectedItem.salesitemitemmaster.itemMaster.itemasterAverageprice * (this.salesMargin / 100)).toFixed(2);
    //     if (!preserveTab) {
    //         this.tab = 'purchase';
    //     }
    //     this.poHistory = true;
    //     this.purchaseHistoryList = [];
    //     this.salesHistoryList = [];
    //     this.isLoading = true;
    //     this.service.getItem_transaction_details_by_masterId(
    //         {
    //             itemMasterId: this.salesId != 0 ? item.value.salesitemId : item.value.salesitem,
    //             companyId: this.createSalesParams.value.salesorderCompanyId,
    //             page: this.filteredParams.page - 1,
    //             size: this.filteredParams.size,
    //         }).subscribe((rData: any) => {
    //             if (rData.status === 'Success') {
    //                 this.isLoading = false;
    //                 this.poHistory = false;
    //                 const Data = rData.data;
    //                 const purchaseHistory = rData.data.purchaseHistory;
    //                 const saleHistory = rData.data.saleHistory;
    //                 this.totalRowsPO = rData.data.purchaseHistory.totalElements;
    //                 this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
    //                     return {
    //                         ...item,
    //                         supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier ? this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierName) : 'Unknown Supplier',
    //                         costsheetNumber: this.capitalize(item.costsheetNumber),
    //                         costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
    //                     };
    //                 });
    //                 this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
    //                 this.salesTotal = rData.data.totalUnitCostSumSO;
    //                 this.totalRowsSO = rData.data.saleHistory.totalElements;
    //                 this.salesHistoryList = saleHistory.content.map((item: any) => {
    //                     return {
    //                         ...item,
    //                         customerName: item.salesorderCustomer.customerContactName ? this.toCamelCase(item.salesorderCustomer.customerContactName) : this.toCamelCase(item.salesorderCustomer.customerCompanyName),
    //                         salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
    //                     };
    //                 });
    //                 this.partnumber = item.value.salesitemitemmaster.itemMaster.itemasterNumber;
    //                 this.partnumber = item.value.salesitemitemmaster.itemMaster.itemasterNumber;
    //                 this.brandname = item.value.salesitemitemmaster.itemMaster.itemasterBrandId.brandName;
    //                 this.typename = item.value.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
    //                 this.SalesPreviousHistoryModal.open();
    //                 this.itemTotalStock = rData.data.totalStock;
    //             } else {
    //                 this.isLoading = false;
    //                 this.appService.createToast('Cant fetch details', 'danger');
    //             }
    //         });
    // }

    togglePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
        this.selectedItem = item.value;
        this.selectedItem['item_avg_price'] = (
            this.selectedItem.salesitemitemmaster.itemMaster.itemasterAverageprice +
            this.selectedItem.salesitemitemmaster.itemMaster.itemasterAverageprice * (this.salesMargin / 100)
        ).toFixed(2);
        if (!preserveTab) {
            this.tab = 'purchase';
        }
        this.poHistory = true;
        this.purchaseHistoryList = [];
        this.salesHistoryList = [];
        this.filteredParams.page = 1;
        this.loadPurchaseHistory();
        this.loadSalesHistory();
        this.partnumber = item.value.salesitemitemmaster.itemMaster.itemasterNumber;
        this.brandname = item.value.salesitemitemmaster.itemMaster.itemasterBrandId.brandName;
        this.typename = item.value.salesitemitemmaster.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueCode;
        this.SalesPreviousHistoryModal.open();
    }

    loadPurchaseHistory() {
        this.service.getItem_transaction_details_by_masterId({
            itemMasterId: this.salesId != 0 ? this.selectedItem.salesitemId : this.selectedItem.salesitem,
            companyId: this.createSalesParams.value.salesorderCompanyId,
            page: this.filteredParamsPO.page - 1,
            size: this.filteredParamsPO.size,
        }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.poHistory = false;
                this.totalRowsPO = rData.data.purchaseHistory.totalElements;
                this.purchaseHistoryList = rData.data.purchaseHistory.content.map((item: any) => ({
                    ...item,
                    supplierName: item.costsheetPurchaseOrder.purchaseorderSupplier
                        ? this.toCamelCase(item.costsheetPurchaseOrder.purchaseorderSupplier.supplierName)
                        : 'Unknown Supplier',
                    costsheetNumber: this.capitalize(item.costsheetNumber),
                    costsheetUpdatedOn: this.formatDate(item.costsheetUpdatedOn),
                }));
                this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
                this.itemTotalStock = rData.data.totalStock;
            }
        });
    }

    loadSalesHistory() {
        this.service.getItem_transaction_details_by_masterId({
            itemMasterId: this.salesId != 0 ? this.selectedItem.salesitemId : this.selectedItem.salesitem,
            companyId: this.createSalesParams.value.salesorderCompanyId,
            page: this.filteredParamsSO.page - 1,
            size: this.filteredParamsSO.size,
        }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.totalRowsSO = rData.data.saleHistory.totalElements;
                this.salesHistoryList = rData.data.saleHistory.content.map((item: any) => ({
                    ...item,
                    customerName: item.salesorderCustomer.customerContactName
                        ? this.toCamelCase(item.salesorderCustomer.customerContactName)
                        : this.toCamelCase(item.salesorderCustomer.customerCompanyName),
                    salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
                }));
                this.salesTotal = rData.data.totalUnitCostSumSO;
            }
        });
    }

    changePurchaseServer(data: any) {
        this.filteredParamsPO.page = data.current_page;
        this.filteredParamsPO.size = data.pagesize;
        this.loadPurchaseHistory();
    }

    changeSalesServer(data: any) {
        this.filteredParamsSO.page = data.current_page;
        this.filteredParamsSO.size = data.pagesize;
        this.loadSalesHistory();
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    onChanges(): void {
        this.salesItems.controls.forEach((control, index) => {
            const quantityControl = control.get('salesitemQuantity');
            const unitCostControl = control.get('salesitemUnitcost');
            quantityControl?.valueChanges.subscribe(() => {
                this.updateAmount(index);
            });
            unitCostControl?.valueChanges.subscribe(() => {
                this.updateAmount(index);
            });
        });
    }

    onDiscountChanges(): void {
        this.createSalesParams.get('salesorderDiscount')?.valueChanges.subscribe(() => {
            this.updateNetAmount();
        });
    }

    updateAmount(index: number) {
        const salesGroup = this.salesItems.at(index) as FormGroup;
        const quantity = salesGroup.get('salesitemQuantity')?.value || 0;
        const unitCost = salesGroup.get('salesitemUnitcost')?.value || 0;
        const amount = quantity * unitCost;
        salesGroup.get('amount')?.setValue(amount, { emitEvent: false });
        this.updateNetAmount();
    }

    updateNetAmount() {
        this.isAdminApproval = false;
        const totalAmount = this.salesItems.controls.reduce((acc, control) => {
              if (control.get('salesitemdeleteFlag')?.value === true) {
                    return acc;
                }
            const amount = control.get('salesitemUnitcost')?.value;
            const quantity = control.get('salesitemQuantity')?.value;
            if (
                this.salesId != 0
                    ? this.checkLSPCost(control.get('LSPcost')?.value, control.get('salesitemUnitcost')?.value)
                    : this.checkLSPCost(control.get('salesitemogUnitcost')?.value, control.get('salesitemUnitcost')?.value)
            ) {
                this.isAdminApproval = true;
            }
            return acc + (Number(amount) * Number(quantity) || 0);
        }, 0);
        const allowedDiscount = this.salesItems.controls.reduce((acc, control) => {
            if (control.get('salesitemdeleteFlag')?.value === true) {
                    return acc;
                }
            const amount = control.get('salesitemUnitcost')?.value;
            const lsp = control.get('LSPcost')?.value;
            const quantity = control.get('salesitemQuantity')?.value;
            if (
                this.salesId != 0
                    ? this.checkLSPCost(control.get('LSPcost')?.value, control.get('salesitemUnitcost')?.value)
                    : this.checkLSPCost(control.get('salesitemogUnitcost')?.value, control.get('salesitemUnitcost')?.value)
            ) {
                this.isAdminApproval = true;
            }
            return acc + (Number(amount) * Number(quantity) - Number(lsp) * Number(quantity) || 0);
        }, 0);
        let discount = parseFloat(this.createSalesParams.get('salesorderDiscount')?.value) || 0;
        if (discount > allowedDiscount) {
            discount = 0.0;
            this.createSalesParams.get('salesorderDiscount')?.setValue(0.0, { emitEvent: false });
        }
        const vat = (totalAmount * parseFloat(this.vat)).toFixed(2);
        const netAmount = (totalAmount - discount + parseFloat(vat)).toFixed(2);
        this.createSalesParams.get('salesorderTotal')?.setValue(Number(totalAmount).toFixed(2), { emitEvent: false });
        this.createSalesParams.get('salesorderVAT')?.setValue(vat, { emitEvent: false });
        this.createSalesParams.get('salesorderAmount')?.setValue(netAmount, { emitEvent: false });
        this.createSalesParams.get('salesorderMaxDiscountt')?.setValue(allowedDiscount.toFixed(2), { emitEvent: false });
    }

    getSubTotal(item: any): number {
        const quantity = item.get('salesitemQuantity')?.value || 0;
        const unitCost = item.get('salesitemUnitcost')?.value || 0;
        const subTotal = quantity * unitCost;
        return parseFloat(subTotal.toFixed(2));
    }

    onFinalize(status: any) {
        this.is_btn_active = true;
        // if(status==0){
        this.isValid = true;
        // }
        this.createSalesParams.patchValue({
            salesorderStatus: status,
        });
        // this.isSubmitForm = true;
        // if (this.createSalesParams.invalid) {
        //   this.is_btn_active = false; // keep button enabled
        //   this.createSalesParams.markAllAsTouched();
        //   return;
        // }
        // this.is_btn_active = true; // disable button only if form is valid
        if (status === 1 || status === 0 || status === 4 || status === 5) {
            this.createSalesOrder();
        }
    }

    onCustomFieldValueChange(attributeId: any, value: any, index: number) {
        let LSPAvgcost = '0.00';
        const attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
        const itemMaster = this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster.itemMaster
            ? this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster.itemMaster
            : this.createSalesParams.get('salesItems')?.value[index]?.salesitemitemmaster;
        itemMaster.itemAttribute = [];
        attributeDetails.itemattributeParentId = { attributeId: attributeId };
        attributeDetails.itemattributeValueId = {
            attributevalueId: this.createSalesParams.get('salesItems')?.value[index].salesitemValueId,
            attributevalueContent: '',
        };
        itemMaster.itemAttribute.push(attributeDetails);
        const itemNumber = itemMaster.itemasterNumber;
        const brandId = this.createSalesParams.get('salesItems')?.value[index].salesitembrand;
        const valueId = this.createSalesParams.get('salesItems')?.value[index].salesitemValueId;
        const salesItems = this.createSalesParams.get('salesItems') as FormArray;
        const isDuplicate = salesItems.controls.some(
            (item, i) =>
                i !== index &&
                item.get('salesitemitemmaster')?.value.itemMaster?.itemasterNumber === itemNumber &&
                item.get('salesitembrand')?.value === brandId &&
                item.get('salesitemValueId')?.value === valueId
        );
        if (isDuplicate) {
            this.appService.createToast('Duplicate Item Detected', 'warning');
            salesItems.at(index).patchValue({
                salesitemValueId: '',
            });
            return;
        }
        const branchId = this.createSalesParams.value.salesorderBranchId;
        const unitId = itemMaster.itemasterUnitId.unitID;
        this.itemasterService
            .getSaleItemDetails({ partNumber: itemNumber, brandId: brandId, valueId: valueId, branchId: branchId, unitId: unitId })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    let averagePrice = rdata.data.itemMaster.itemasterAverageprice;
                    if (rdata.data.itemMaster.itemasterAverageprice) {
                        if (rdata.data.itemMaster.itemasterSpecialprice != 0 && rdata.data.itemMaster.itemasterSpecialprice != null) {
                            rdata.data.itemMaster.itemasterAverageprice = rdata.data.itemMaster.itemasterSpecialprice;
                            // console.log("--------rdata.data.itemMaster.itemasterAverageprice--------",rdata.data.itemMaster.itemasterAverageprice)
                        }
                        const filteredRow = this.salesMarginData.find(
                            (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                row.marginType === 1 &&
                                rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                        );
                        const LSPfilteredRow = this.salesMarginData.find(
                            (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                row.marginType === 0 &&
                                rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                        );
                        if (filteredRow) {
                            this.salesMargin = filteredRow.marginSales;
                        } else {
                            this.salesMargin = 0;
                        }
                        if (LSPfilteredRow) {
                            this.salesLSPMargin = LSPfilteredRow.marginSales;
                        } else {
                            this.salesLSPMargin = 0;
                        }
                        LSPAvgcost = rdata.data.itemMaster.itemasterAverageprice.toFixed(2);
                        let LSPprice = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesLSPMargin) / 100)).toFixed(2);
                        let RSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (parseFloat(this.salesMargin) / 100)).toFixed(2);
                        let discountAmount = '0';
                        if (this.LoggeduserDiscount > 0) {
                            discountAmount = (((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * this.LoggeduserDiscount) / 100).toFixed(2);
                            LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
                        }
                        if (Number(this.CustomererDiscount) > 0) {
                            LSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (this.CustomererDiscount / 100)).toFixed(2);
                        }
                        // let totalCost = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin)/100)+ parseFloat(LSPAvgcost) * parseFloat(this.vat)).toFixed(2);
                        salesItems.at(index).patchValue({
                            salesitemitemmaster: { iteminventoryId: rdata.data.iteminventoryId, itemMaster },
                            salesitemQuantity: rdata.data.reservedStockQuantity
                                ? parseFloat(rdata.data.iteminventoryStockQuantity) - parseFloat(rdata.data.reservedStockQuantity) > 0
                                    ? 1
                                    : 0
                                : parseFloat(rdata.data.iteminventoryStockQuantity) > 0
                                    ? 1
                                    : 0,
                            itemStock: rdata.data.reservedStockQuantity
                                ? parseFloat(rdata.data.iteminventoryStockQuantity) - parseFloat(rdata.data.reservedStockQuantity)
                                : rdata.data.iteminventoryStockQuantity,
                            salesitemUnitcost: '',
                            invalidUnitcostCSS: '',
                            LSPcost: LSPprice,
                            RSPcost: RSPprice,
                            salesitemAveragetcost: averagePrice
                                ? averagePrice
                                : rdata.data.itemMaster.itemasterBaseprice,
                            salesitemogUnitcost: LSPprice,
                            salesitemBin:
                                (rdata.data.iteminventoryIsle && rdata.data.iteminventoryIsle.branchBinconfigIsleName
                                    ? this.toUpperCase(rdata.data.iteminventoryIsle.branchBinconfigIsleName)
                                    : '-') +
                                '-' +
                                (rdata.data.iteminventoryRack ? rdata.data.iteminventoryRack : '-'),
                                itemClass:rdata.data.itemMaster?.itemasterStockClass
                            // salesitemVAT: (parseFloat(LSPprice) * parseFloat(this.vat)).toFixed(2),
                            // amount: totalCost
                        });
                        console.log("----------------",salesItems.at(this.selectedRowIndex).value)

                    }
                }
            });
        this.updateNetAmount();
    }

    onBrandChange(brandId: any, index: any, partNumber: any) {
        const salesItems = this.createSalesParams.get('salesItems') as FormArray;
        salesItems.at(index).patchValue({
            salesitemUnitcost: '',
            LSPcost: null,
            RSPcost: null,
            invalidUnitcostCSS: '',
            salesitemVAT: 0,
            salesitemDisplayVAT: 0,
            salesitemValueId: '',
            attributeList: [],
        });
        let unit = salesItems.at(index).value?.salesitemitemmaster?.itemMaster?.itemasterUnitId?.unitID;
        let itemNumber = this.createSalesParams
            .get('salesItems')
            ?.value.filter((item: any) => item.salesitem === partNumber && item.attributeList.length == 0)[0].salesitemitemmaster.itemMaster.itemasterNumber;
        if (brandId) {
            this.itemasterService
                .getItemTypeListByPartNumnberAndBrand({
                    partNumber: itemNumber,
                    brandId: brandId,
                    companyId: this.createSalesParams.value.salesorderCompanyId,
                    unitId: unit,
                })
                .subscribe((rdata: any) => {
                    if (rdata.status === 'Success') {
                        const outputArray: any[] = [];
                        rdata.data.forEach((item: { itemattributeParentId: any; itemattributeValueId: any }) => {
                            const parentAttribute = item.itemattributeParentId;
                            const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                            if (existingAttribute) {
                                existingAttribute.attributeValueItems.push(item.itemattributeValueId);
                            } else {
                                const newAttribute = {
                                    ...parentAttribute,
                                    attributeValueItems: [item.itemattributeValueId],
                                };
                                outputArray.push(newAttribute);
                            }
                        });
                        this.salesItems.controls[index].patchValue({ attributeList: outputArray, salesitemValueId: '' });
                    }
                });
        } else {
            const salesItems = this.createSalesParams.get('salesItems') as FormArray;
            salesItems.at(index).patchValue({
                salesitembrand: '',
                attributeList: [],
            });
        }
    }

    toggleCheckBox(event: Event): void {
        const checkbox = event.target as HTMLInputElement;
        this.showLSP = checkbox.checked;
    }

    createSalesOrder() {
        this.isSubmitForm = true;
        this.is_btn_active = true;
        this.salesItems.controls.forEach((item, i) => {
            const attributeList = item.get('attributeList')?.value;
            if (attributeList && attributeList.length > 0) {
                attributeList.forEach((attribute: any) => {
                    if (attribute.attributeIsmandatory && !item.get('salesitemValueId')?.value) {
                        item.get('salesitemValueId')?.markAsTouched();
                    }
                });
            }
        });
        if (this.createSalesParams.valid) {
            const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
            if (this.salesId == 0) {
                
                if (this.createSalesParams.value.salesorderStatus!=0&&
                    this.selectedCustomer?.customerIscredit === true &&
                    this.createSalesParams.value.salesorderType == 1 &&
                    parseFloat(this.selectedCustomer?.customerCreditLReached ? this.selectedCustomer.customerCreditLReached : 0) +
                    parseFloat(this.createSalesParams.value?.salesorderAmount) >
                    parseFloat(this.selectedCustomer?.customerCreditLimit)
                ) {
                    this.appService.createToast('Credit Limit Exceeded', 'warning');
                    this.is_btn_active = false;
                    this.isValid = false;
                    return;
                } else {
                    if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
                        const creditControl = this.createSalesParams.get('salesorderType');
                        creditControl?.enable({ emitEvent: false });
                        creditControl?.updateValueAndValidity({ emitEvent: false });
                    }
                    if (this.createSalesParams.value.salesorderStatus == 5 && this.createSalesParams.value.salesorderType === 0) {
                        this.paymentForm = this.fb.group({
                            paymentId: [null],
                            paymentCustomer: [Object, Validators.required],
                            paymentSalesId: [Object, Validators.required],
                            paymentTransactionNumber: ['', Validators.required],
                            paymentCardNumber: [''],
                            paymentCardName: [''],
                            paymentReferenceNumber: [''],
                            paymentDate: [new Date(), Validators.required],
                            paymentNote: [''],
                            paymentAmount: [null, [Validators.required, Validators.min(0)]],
                            paymentBranch: [null, Validators.required],
                            paymentType: [Object, Validators.required],
                            paymentTypeName: [''],
                            paymentMethod: ['', Validators.required],
                            receiverId: ['', Validators.required],
                            receiverName: [''],
                            paymentReceivedBy: [Object],
                            paymentChequeNumber: [''],
                            paymentExpiryDate: ['', Validators.required],
                            paymentBankId: [null],
                            paymentBank: [null],
                            paymentMethodIsCardNumber: [false],
                            paymentMethodIsCardName: [false],
                            paymentMethodIsBankName: [false],
                            paymentMethodIsReferenceNumber: [false],
                            paymentMethodIsChequeNumber: [false],
                            paymentMethodIsExpiryDate: [false],
                            paymentMethodIsTransactionNumber: [false],
                            paymentData: this.fb.array([]),
                            paymentContactId: [this.createSalesParams.value.salesorderCustomerId],
                            paymentContactName: [''],
                            paymentContactNumber: [''],
                        });
                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                        this.createSalesParams.patchValue({ salesordercustomerName: selectedCustomer.customerName });
                        this.service.payment_method_list_Sales().subscribe((rData: any) => {
                            if (rData.status == 'Success') {
                                if(this.selectedCustomer?.customerIsAdvanceNeeded ==true){
                                this.paymentMethodsList = rData.data;
                                }else{
                                this.paymentMethodsList = rData.data.filter(
                                    (method: { paymentMethodId: number; }) => method.paymentMethodId !== 9
                                    );

                                }
                            }
                        });
                        this.ReceiptPaymentMethodModal.open();
                    } else {
                        if (this.createSalesParams.value.salesorderStatus!=0 &&
                            this.selectedCustomer?.customerIscredit === true &&
                            this.createSalesParams.value.salesorderType == 1 &&
                            this.createSalesParams.value.salesorderStatus != 0 &&
                            parseFloat(this.selectedCustomer?.customerCreditLReached ? this.selectedCustomer.customerCreditLReached : 0) +
                            parseFloat(this.createSalesParams.value?.salesorderAmount) >
                            parseFloat(this.selectedCustomer?.customerCreditLimit)
                        ) {
                            this.appService.createToast('Credit Limit Reached', 'warning');
                            this.is_btn_active = false;
                            return;
                        } else {
                            
                            this.service.sales_invoice_creation(this.createSalesParams.getRawValue()).subscribe((rData: any) => {
                                if (rData.statusCode == 200 && rData.status === 'Success') {
                                    if (salesorderStatus === 4) {
                                        let emailContacts=[];
                                        const contact = this.createSalesParams.get('salesorderCustomerMultiContact')?.value;
                                        const multiContactId = this.createSalesParams.get('salesorderCustomerMultiContactId')?.value;
                                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                                        if (this.customerIsInvoiceNeeded) {
                                            if(selectedCustomer.customerType==1){
                                                if(multiContactId == null || multiContactId == ''){
                                                    return;
                                                }else{
                                                    emailContacts = contact.customerContactEmail;
                                                }
                                            }else{
                                                if(selectedCustomer.customerToEmail == null || selectedCustomer.customerToEmail == ''){
                                                    return;
                                                }else{
                                                    emailContacts = selectedCustomer.customerToEmail;
                                                }
                                            }
                                            const company = this.createSalesParams.get('salesorderCompany')?.value;
                                            
                                            if (this.selectedCompanyId === '1') {
                                                this.emailFrommail = 'sales@astraautoparts.com';
                                                this.emailPassword = 'jjhywqfhvxpdqfdh';
                                            } else if (this.selectedCompanyId === '2') {
                                                this.emailFrommail = 'sales@germanparts.ae';
                                                this.emailPassword = 'r95jUgMNN2P9';
                                            }
                                            let updatedEmailBody = this.emailBody
                                                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                                                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                                                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
                                                .replace(/{{{user_company}}}/g, company?.companyName)
                                                .replace(/{{{user_phone}}}/g, this.userContact);
                                            this.emailForm.patchValue({
                                                emailCustomerContacts: emailContacts ? [emailContacts] : [],
                                                emailBody: updatedEmailBody,
                                                emailFromName: company?.companyName || '',
                                                emailFrommail: this.emailFrommail,
                                                emailPassword: this.emailPassword,
                                                emailSubject: `Invoice Id: ${rData.data.salesorderInvoiceNumber}`,
                                                itemId: rData.data.salesorderId,
                                                pdfData: {
                                                    companyId: this.selectedCompanyId,
                                                    orderId: rData.data.salesorderId,
                                                    printType: 1,
                                                    isitemNumberFlag: true,
                                                    isRemoveSpecialCharaAllowed: true,
                                                    isbrandFlag: true,
                                                    isitemTypeFlag: true,
                                                },
                                            });
                                            this.service.saleInvoiceEmail(this.emailForm.value).subscribe(
                                                async (rData: any) => {
                                                    if (rData instanceof Blob) {
                                                        try {
                                                            const text = await rData.text();
                                                            rData = JSON.parse(text);
                                                        } catch (error) {
                                                            console.error('Error parsing Blob response:', error);
                                                            this.appService.createToast('E-Mail Send Failed', 'warning');
                                                            return;
                                                        }
                                                    }
                                                    if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
                                                        this.appService.createToast('E-Mail Sent Successfully', 'success');
                                                    } else {
                                                        this.appService.createToast('E-Mail Send Failed', 'warning');
                                                    }
                                                },
                                                (error) => {
                                                    console.error('API Error:', error);
                                                    this.appService.createToast('E-Mail Send Failed', 'warning');
                                                }
                                            );
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        } else {
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        }
                                    } else {
                                        this.router.navigate(['/access-module/sales/sales-list']);
                                        this.appService.createToast('Sales Order Created Successfully', 'success');
                                    }
                                } else if (rData.statusCode == 201) {
                                    this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before Submit', 'error');
                                } else if (rData.statusCode === 1008) {
                                    this.is_btn_active = false;
                                    this.isValid = false;
                                    this.appService.createToast('Enter Required field', 'error');
                                }
                            });
                        }
                    }
                }
            } else {
                if (
                    this.createSalesParams.value.salesorderCustomer?.customerIscredit === true &&
                    this.createSalesParams.value.salesorderType == 1 &&
                    parseFloat(
                        this.createSalesParams.value.salesorderCustomer?.customerCreditLReached
                            ? this.createSalesParams.value.salesorderCustomer.customerCreditLReached
                            : 0
                    ) +
                    parseFloat(this.createSalesParams.value?.salesorderTotal) >
                    parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLimit)
                ) {
                    this.appService.createToast('Credit Limit Reached', 'warning');
                    this.is_btn_active = false;
                    return;
                } else {
                    if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
                        const creditControl = this.createSalesParams.get('salesorderType');
                        creditControl?.enable({ emitEvent: false });
                        creditControl?.updateValueAndValidity({ emitEvent: false });
                    }
                    if (this.createSalesParams.value.salesorderStatus == 5 && this.createSalesParams.value.salesorderType === 0) {
                        this.paymentForm = this.fb.group({
                            paymentId: [null],
                            paymentCustomer: [Object, Validators.required],
                            paymentSalesId: [Object, Validators.required],
                            paymentTransactionNumber: ['', Validators.required],
                            paymentCardNumber: [''],
                            paymentCardName: [''],
                            paymentReferenceNumber: [''],
                            paymentDate: [new Date(), Validators.required],
                            paymentNote: [''],
                            paymentAmount: [null, [Validators.required, Validators.min(0)]],
                            paymentBranch: [null, Validators.required],
                            paymentType: [Object, Validators.required],
                            paymentTypeName: [''],
                            paymentMethod: ['', Validators.required],
                            receiverId: ['', Validators.required],
                            receiverName: [''],
                            paymentReceivedBy: [Object],
                            paymentChequeNumber: ['', Validators.required],
                            paymentExpiryDate: ['', Validators.required],
                            paymentBank: [null],
                            paymentMethodIsCardNumber: [false],
                            paymentMethodIsCardName: [false],
                            paymentMethodIsBankName: [false],
                            paymentMethodIsReferenceNumber: [false],
                            paymentMethodIsChequeNumber: [false],
                            paymentMethodIsExpiryDate: [false],
                            paymentMethodIsTransactionNumber: [false],
                            paymentData: this.fb.array([]),
                            paymentContactId: [this.createSalesParams.value.salesorderCustomerId],
                            paymentContactName: [''],
                            paymentContactNumber: [''],
                        });
                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                        this.createSalesParams.patchValue({ salesordercustomerName: selectedCustomer.customerName });
                        this.service.payment_method_list_Sales().subscribe((rData: any) => {
                            if (rData.status == 'Success') {
                                this.paymentMethodsList = rData.data;
                            }
                        });
                        this.ReceiptPaymentMethodModal.open();
                    } else {
                        const salesItemsFormArray = this.createSalesParams.get('salesItems') as FormArray;
                        const itemsToPush = this.finalsalesItems.filter((item) => item.salesitemdeleteFlag === true &&item.deleteFlag === false);
                        itemsToPush.forEach((item) => {
                            const salesItemFormGroup = this.fb.group({
                                salesitemId: [item.salesitemId],
                                salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
                                salesitembrand: [item.salesitembrand],
                                salesitemValueId: [item.salesitemValueId],
                                salesitemitemmaster: [item.salesitemitemmaster],
                                salesitemQuantity: [item.salesitemQuantity, Validators.required],
                                salesitemUnitcost: [item.salesitemUnitcost, Validators.required],
                                salesitemVAT: [item.salesitemVAT],
                                salesitemDisplayVAT: [item.salesitemDisplayVAT],
                                amount: [(item.salesitemUnitcost * item.salesitemQuantity + parseFloat(item.salesitemDisplayVAT)).toFixed(2)],
                                salesitemCreatedBy: [item.salesitemCreatedBy],
                                salesitemCreatedOn: [item.salesitemCreatedOn],
                                salesitemUpdatedBy: [item.salesitemUpdatedBy],
                                salesitemUpdatedOn: [item.salesitemUpdatedOn],
                                salesitemdeleteFlag: [item.salesitemdeleteFlag],
                            });
                            salesItemsFormArray.push(salesItemFormGroup);
                        });
                        this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
                            if (rData.status === 'Success') {
                                this.appService.createToast('Sales Order Updated Successfully', 'success');
                                if (salesorderStatus === 4) {
                                    this.isSaving = true;
                                     this.loadingMessage = 'Sending invoice via email...';
                                        let emailContacts=[];
                                        const contact = this.createSalesParams.get('salesorderCustomerMultiContact')?.value;
                                        const multiContactId = this.createSalesParams.get('salesorderCustomerMultiContactId')?.value;
                                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                                        if (this.customerIsInvoiceNeeded) {
                                            if(selectedCustomer.customerType==1){
                                                if(multiContactId == null || multiContactId == ''){
                                                    return;
                                                }else{
                                                    emailContacts = contact.customerContactEmail;
                                                }
                                            }else{
                                                if(selectedCustomer.customerToEmail == null || selectedCustomer.customerToEmail == ''){
                                                    return;
                                                }else{
                                                    emailContacts = selectedCustomer.customerToEmail;
                                                }
                                            }
                                        const company = this.createSalesParams.get('salesorderCompany')?.value;
                                        if (this.selectedCompanyId === '1') {
                                            this.emailFrommail = 'sales@astraautoparts.com';
                                            this.emailPassword = 'jjhywqfhvxpdqfdh';
                                            this.updatedEmailBody = this.emailBody
                                                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                                                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                                                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@astraautoparts.com`)
                                                .replace(/{{{user_company}}}/g, this.companyName)
                                                .replace(/{{{user_phone}}}/g, this.userContact);
                                        } else if (this.selectedCompanyId === '2') {
                                            this.emailFrommail = 'sales@germanparts.ae';
                                            this.emailPassword = 'r95jUgMNN2P9';
                                            this.updatedEmailBody = this.emailBody
                                                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                                                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                                                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
                                                .replace(/{{{user_company}}}/g, this.companyName)
                                                .replace(/{{{user_phone}}}/g, this.userContact);
                                        }
                                        this.emailForm.patchValue({
                                            emailCustomerContacts: emailContacts ? [emailContacts] : [],
                                            emailBody: this.updatedEmailBody,
                                            emailFromName: company?.companyName || '',
                                            emailFrommail: this.emailFrommail,
                                            emailPassword: this.emailPassword,
                                            emailSubject: `Invoice Id: ${rData.data.salesorderInvoiceNumber}`,
                                            itemId: rData.data.salesorderId,
                                            pdfData: {
                                                companyId: this.selectedCompanyId,
                                                orderId: rData.data.salesorderId,
                                                printType: 1,
                                                isitemNumberFlag: true,
                                                isRemoveSpecialCharaAllowed: true,
                                                isbrandFlag: true,
                                                isitemTypeFlag: true,
                                            },
                                        });
                                        this.service.saleInvoiceEmail(this.emailForm.value).subscribe(
                                            async (rData: any) => {
                                                if (rData instanceof Blob) {
                                                    try {
                                                        const text = await rData.text();
                                                        rData = JSON.parse(text);
                                                    } catch (error) {
                                                        console.error('Error parsing Blob response:', error);
                                                        this.appService.createToast('E-Mail Send Failed', 'warning');
                                                        return;
                                                    }
                                                }
                                                if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
                                                    this.appService.createToast('E-Mail Sent Successfully', 'success');
                                                } else {
                                                    this.appService.createToast('E-Mail Send Failed', 'warning');
                                                }
                                            },
                                            (error) => {
                                                console.error('API Error:', error);
                                                this.appService.createToast('E-Mail Send Failed', 'warning');
                                            }
                                        );
                                        this.viewSalesOrderInvoice(rData.data.salesorderId);
                                        this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                    } else {
                                        this.viewSalesOrderInvoice(rData.data.salesorderId);
                                        this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                    }
                                } else {
                                    this.router.navigate(['/access-module/sales/sales-list']);
                                    this.appService.createToast('Sales Order Updated Successfully', 'success');
                                }
                            } else if (rData.statusCode === 1008) {
                                this.is_btn_active = false;
                                this.appService.createToast('Enter Required field', 'error');
                            }
                        });
                    }
                }
            }
        } else {
            this.is_btn_active = false;
            this.isValid = false;
            this.appService.createToast('Enter Required field', 'error');
            this.logFormValidationErrors(this.createSalesParams);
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

    get paymentData(): FormArray {
        return this.paymentForm.get('paymentData') as FormArray;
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
                        this.paymentForm.patchValue({ receiverId: matchingUser.userId });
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
            this.paymentForm.patchValue({
                paymentAmount:null,
            });
            this.toggleConditionalFields(selectedMethod);
        }
    }

    onChangeReceiver(event: any) {
        this.paymentForm.patchValue({
            paymentReceivedBy: event,
            receiverId: event.userId,
        });
    }

    getPaymentMethodName(paymentMethodId: number): string {
        const method = this.paymentMethodsList.find((m) => m.paymentMethodId === paymentMethodId);
        return method ? method.paymentMethodName : '';
    }

    getReceiverName(receiverId: number): string {
        const receiver = this.userList.find((u) => u.userId === receiverId);
        return receiver ? receiver.userName : '';
    }

    // addPaymentDetails(): void {
    //   this.isPaymentSubmitForm = true
    //   if (this.paymentForm.valid) {
    //     let totalpaying = 0.00;
    //     if (this.tableData.length > 0) {
    //       totalpaying = this.tableData.reduce((acc, control) => {
    //         return acc + parseFloat(control.amount);
    //       }, 0);
    //     }
    //     totalpaying = totalpaying + this.paymentForm.get('paymentAmount')?.value;
    //     if (totalpaying > this.createSalesParams.value.salesorderAmount) {
    //       this.appService.createToast('Enter a valid amount', 'warning');
    //       return;
    //     } else {
    //       const row = {
    //         paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
    //         receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
    //         cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
    //         cardName: this.paymentForm.get('paymentCardName')?.value || '',
    //         referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
    //         bankName: this.paymentForm.get('paymentBankName')?.value || '',
    //         chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
    //         transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
    //         chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
    //         amount: this.paymentForm.get('paymentAmount')?.value || '',
    //       };
    //       this.tableData.push(row);
    //       const selectedMethod = this.paymentMethodsList.find(method => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
    //       const ReceiverDetails = this.userList.find(usr => usr.userId === this.paymentForm.get('receiverId')?.value);
    //       this.paymentData.push(this.fb.group({
    //         paymentSalesId: this.createSalesParams,
    //         paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
    //         paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
    //         paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
    //         paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
    //         paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
    //         paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
    //         paymentCompany: this.createSalesParams.value.salesorderCompany,
    //         paymentType: selectedMethod,
    //         paymentNote: this.paymentForm.get('paymentNote')?.value || '',
    //         paymentBankName: this.paymentForm.get('paymentBankName')?.value || '',
    //         paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
    //         paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
    //         paymentReceivedBy: ReceiverDetails
    //       }));
    //       this.paymentForm.patchValue({
    //         paymentMethod: "",
    //         paymentBankName: "",
    //         paymentChequeNumber: "",
    //         paymentCardNumber: "",
    //         paymentReferenceNumber: "",
    //         paymentCardName: "",
    //         paymentTransactionNumber: '',
    //         paymentExpiryDate: "",
    //         paymentAmount: "",
    //         paymentMethodIsReferenceNumber: false,
    //         paymentMethodIsCardName: false,
    //         paymentMethodIsCardNumber: false,
    //         paymentMethodIsTransactionNumber: false,
    //         paymentMethodIsBankName: false,
    //         paymentMethodIsChequeNumber: false,
    //         paymentMethodIsExpiryDate: false,
    //       });
    //     }
    //   } else {
    //     this.appService.createToast('Please Enter Required Field.', 'warning');
    //   }
    // }

    addPaymentDetails(): void {
        this.isPaymentSubmitForm = true;
        const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
        if (paymentMethod === 1) {
            const requiredFields = ['paymentMethod', 'paymentDate', 'paymentAmount'];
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
            const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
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
            const requiredFields = ['paymentBank', 'paymentChequeNumber', 'paymentExpiryDate', 'paymentAmount', 'paymentDate'];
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
            const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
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
            const requiredFields = ['paymentDate', 'paymentAmount'];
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
            const requiredFields = ['paymentTransactionNumber', 'paymentDate', 'paymentAmount'];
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
        } else if (paymentMethod === 7 || paymentMethod === 9) {
            // Contra Entry (same as Cash)
            const requiredFields = ['paymentMethod', 'paymentDate', 'paymentAmount'];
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
        }
        else {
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
        totalpaying += this.paymentForm.get('paymentAmount')?.value;
        if (totalpaying > this.createSalesParams.value.salesorderAmount) {
            this.appService.createToast('Enter a valid amount', 'warning');
            return;
        }
        const row = {
            paymentMethod: this.getPaymentMethodName(this.paymentForm.get('paymentMethod')?.value),
            receiverName: this.getReceiverName(this.paymentForm.get('receiverId')?.value),
            cardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
            cardName: this.paymentForm.get('paymentCardName')?.value || '',
            referenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
            bankName: this.paymentForm.get('paymentBank')?.value || null,
            chequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
            transactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
            chequeDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
            amount: this.paymentForm.get('paymentAmount')?.value || '',
        };
        this.tableData.push(row);
        const selectedMethod = this.paymentMethodsList.find((method) => method.paymentMethodId === this.paymentForm.get('paymentMethod')?.value);
        const ReceiverDetails = this.userList.find((usr) => usr.userId === this.paymentForm.get('receiverId')?.value);
        this.paymentData.push(
            this.fb.group({
                paymentSalesId: this.createSalesParams,
                paymentCardNumber: this.paymentForm.get('paymentCardNumber')?.value || '',
                paymentCardName: this.paymentForm.get('paymentCardName')?.value || '',
                paymentReferenceNumber: this.paymentForm.get('paymentReferenceNumber')?.value || '',
                paymentTransactionNumber: this.paymentForm.get('paymentTransactionNumber')?.value || '',
                paymentDate: this.paymentForm.get('paymentDate')?.value || new Date(),
                paymentAmount: this.paymentForm.get('paymentAmount')?.value || '',
                paymentCompany: this.createSalesParams.value.salesorderCompany,
                paymentType: selectedMethod,
                paymentNote: this.paymentForm.get('paymentNote')?.value || '',
                paymentBank: this.paymentForm.get('paymentBank')?.value || null,
                paymentChequeNumber: this.paymentForm.get('paymentChequeNumber')?.value || '',
                paymentExpiryDate: this.paymentForm.get('paymentExpiryDate')?.value || '',
                paymentReceivedBy: ReceiverDetails,
            })
        );
        this.paymentForm.patchValue({
            paymentMethod: '',
            paymentBank: null,
            paymentChequeNumber: '',
            paymentCardNumber: '',
            paymentReferenceNumber: '',
            paymentCardName: '',
            paymentTransactionNumber: '',
            paymentExpiryDate: '',
            paymentAmount: '',
            paymentMethodIsReferenceNumber: false,
            paymentMethodIsCardName: false,
            paymentMethodIsCardNumber: false,
            paymentMethodIsTransactionNumber: false,
            paymentMethodIsBankName: false,
            paymentMethodIsChequeNumber: false,
            paymentMethodIsExpiryDate: false,
        });
    }

    removePaymentRow(i: any) {
        this.tableData.splice(i, 1);
        this.paymentData.removeAt(i);
    }

    get totalAmount(): number {
        return this.tableData.reduce((sum, row) => sum + row.amount, 0);
    }

    closeModal() {
        this.paymentMethod = null;
        this.isValid = false;
        this.is_btn_active = false;
        // this.paymentForm.reset({
        //     paymentId: null,
        //     paymentCustomer: null,
        //     paymentSalesId: null,
        //     paymentTransactionNumber: '',
        //     paymentCardNumber: '',
        //     paymentCardName: '',
        //     paymentReferenceNumber: '',
        //     paymentDate: new Date(),            // ✅ default
        //     paymentNote: '',
        //     paymentAmount: null,
        //     paymentBranch: null,
        //     paymentType: null,
        //     paymentTypeName: '',
        //     paymentMethod: '',
        //     receiverId: '',
        //     receiverName: '',
        //     paymentReceivedBy: null,
        //     paymentChequeNumber: '',
        //     paymentExpiryDate: '',
        //     paymentBankId: null,
        //     paymentBank: null,

        //     // ✅ flags reset
        //     paymentMethodIsCardNumber: false,
        //     paymentMethodIsCardName: false,
        //     paymentMethodIsBankName: false,
        //     paymentMethodIsReferenceNumber: false,
        //     paymentMethodIsChequeNumber: false,
        //     paymentMethodIsExpiryDate: false,
        //     paymentMethodIsTransactionNumber: false,

        //     paymentContactId: this.createSalesParams.value.salesorderCustomerId,
        //     paymentContactName: '',
        //     paymentContactNumber: ''
        // });
        this.ReceiptPaymentMethodModal.close();
    }

    toggleConditionalFields(paymentMethod: any) {
        if (paymentMethod && paymentMethod.paymentMethodIsChequeNumber) {
            this.paymentForm.get('paymentChequeNumber')?.setValidators([Validators.required]);
        } else {
            this.paymentForm.get('paymentChequeNumber')?.clearValidators();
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
        this.paymentForm.get('paymentChequeNumber')?.updateValueAndValidity();
        this.paymentForm.get('paymentExpiryDate')?.updateValueAndValidity();
        this.paymentForm.get('paymentBank')?.updateValueAndValidity();
        this.paymentForm.patchValue({
            paymentType: paymentMethod,
            paymentMethodIsCardName: paymentMethod.paymentMethodIsCardName,
            paymentMethodIsCardNumber: paymentMethod.paymentMethodIsCardNumber,
            paymentMethodIsBankName: paymentMethod.paymentMethodIsBankName,
            paymentMethodIsChequeNumber: paymentMethod.paymentMethodIsChequeNumber,
            paymentMethodIsExpiryDate: paymentMethod.paymentMethodIsExpiryDate,
            paymentMethodIsTransactionNumber: paymentMethod.paymentMethodIsTransactionNumber,
            paymentMethodIsReferenceNumber: paymentMethod.paymentMethodIsReferenceNumber,
        });
    }

    onSubmit() {
        this.isLoading = true;
        const totalAmount = this.paymentData.value.reduce((acc: number, control: { paymentAmount: string }) => {
            return acc + parseFloat(control.paymentAmount);
        }, 0);
        // const invoiceAmount = (parseFloat(this.createSalesParams.value?.salesorderAmount) + parseFloat(this.invoiceDetails?.salesorderVAT || 0) - parseFloat(this.invoiceDetails?.salesorderDiscount || 0)).toFixed(2);
        if (totalAmount != this.createSalesParams.value?.salesorderAmount) {
            this.appService.createToast('Invoice amount and paying amount should be same', 'warning');
            this.is_btn_active = false;
            this.isLoading = false;
            return;
        } else {
            if (this.salesId == 0) {
                const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
                this.service.sales_invoice_creation(this.createSalesParams.value).subscribe((rData: any) => {
                    if (rData.statusCode == 200 && rData.status === 'Success') {
                        let paymentData = this.paymentData.value.map((item: any) => {
                            return {
                                ...item,
                                paymentSalesId: rData.data,
                            };
                        });
                        this.service.sales_receipt_creation(paymentData).subscribe((pData: any) => {
                            if (pData.status === 'Success') {
                            } else if (pData.statusCode === 1008) {
                                this.appService.createToast('Enter Required field', 'error');
                            }
                        });
                                    if (salesorderStatus === 4) {
                                        let emailContacts=[];
                                        const contact = this.createSalesParams.get('salesorderCustomerMultiContact')?.value;
                                        const multiContactId = this.createSalesParams.get('salesorderCustomerMultiContactId')?.value;
                                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                                        if (this.customerIsInvoiceNeeded) {
                                            if(selectedCustomer.customerType==1){
                                                if(multiContactId == null || multiContactId == ''){
                                                    return;
                                                }else{
                                                    emailContacts = contact.customerContactEmail;
                                                }
                                            }else{
                                                if(selectedCustomer.customerToEmail == null || selectedCustomer.customerToEmail == ''){
                                                    return;
                                                }else{
                                                    emailContacts = selectedCustomer.customerToEmail;
                                                }
                                            }
                                            const company = this.createSalesParams.get('salesorderCompany')?.value;
                                            
                                            if (this.selectedCompanyId === '1') {
                                                this.emailFrommail = 'sales@astraautoparts.com';
                                                this.emailPassword = 'jjhywqfhvxpdqfdh';
                                            } else if (this.selectedCompanyId === '2') {
                                                this.emailFrommail = 'sales@germanparts.ae';
                                                this.emailPassword = 'r95jUgMNN2P9';
                                            }
                                            let updatedEmailBody = this.emailBody
                                                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                                                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                                                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
                                                .replace(/{{{user_company}}}/g, company?.companyName)
                                                .replace(/{{{user_phone}}}/g, this.userContact);
                                            this.emailForm.patchValue({
                                                emailCustomerContacts: emailContacts ? [emailContacts] : [],
                                                emailBody: updatedEmailBody,
                                                emailFromName: company?.companyName || '',
                                                emailFrommail: this.emailFrommail,
                                                emailPassword: this.emailPassword,
                                                emailSubject: `Invoice Id: ${rData.data.salesorderInvoiceNumber}`,
                                                itemId: rData.data.salesorderId,
                                                pdfData: {
                                                    companyId: this.selectedCompanyId,
                                                    orderId: rData.data.salesorderId,
                                                    printType: 1,
                                                    isitemNumberFlag: true,
                                                    isRemoveSpecialCharaAllowed: true,
                                                    isbrandFlag: true,
                                                    isitemTypeFlag: true,
                                                },
                                            });
                                            this.service.saleInvoiceEmail(this.emailForm.value).subscribe(
                                                async (rData: any) => {
                                                    if (rData instanceof Blob) {
                                                        try {
                                                            const text = await rData.text();
                                                            rData = JSON.parse(text);
                                                        } catch (error) {
                                                            console.error('Error parsing Blob response:', error);
                                                            this.appService.createToast('E-Mail Send Failed', 'warning');
                                                            return;
                                                        }
                                                    }
                                                    if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
                                                        this.appService.createToast('E-Mail Sent Successfully', 'success');
                                                    } else {
                                                        this.appService.createToast('E-Mail Send Failed', 'warning');
                                                    }
                                                },
                                                (error) => {
                                                    console.error('API Error:', error);
                                                    this.appService.createToast('E-Mail Send Failed', 'warning');
                                                }
                                            );
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        } else {
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        }
                                    } else {
                                        this.router.navigate(['/access-module/sales/sales-list']);
                                        this.appService.createToast('Sales Order Created Successfully', 'success');
                                    }
                        this.viewSalesOrderInvoice(rData.data.salesorderId);
                    } else if (rData.statusCode == 201) {
                        this.is_btn_active = false;
                        this.isLoading = false;
                        this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before Submit', 'error');
                    } else if (rData.statusCode === 1008) {
                        this.ReceiptPaymentMethodModal.close();
                        this.is_btn_active = false;
                        this.isLoading = false;
                        this.appService.createToast('Enter Required field', 'error');
                    }
                });
            } else if (this.salesId != 0) {
                const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
                if (
                    this.createSalesParams.value.salesorderCustomer?.customerIscredit === true &&
                    this.createSalesParams.value.salesorderType == 1 &&
                    this.createSalesParams.value.salesorderStatus != 0 &&
                    parseFloat(
                        this.createSalesParams.value.salesorderCustomer?.customerCreditLReached
                            ? this.createSalesParams.value.salesorderCustomer?.customerCreditLReached
                            : 0
                    ) +
                    parseFloat(this.createSalesParams.value?.salesorderTotal) >
                    parseFloat(this.createSalesParams.value.salesorderCustomer?.customerCreditLimit)
                ) {
                    this.appService.createToast('Credit Limit Reached', 'warning');
                    this.isLoading = false;
                    this.is_btn_active = false;
                    return;
                } else {
                    if (!this.createSalesParams.value.salesorderCustomer.customerIscredit) {
                        const creditControl = this.createSalesParams.get('salesorderType');
                        creditControl?.enable({ emitEvent: false });
                        creditControl?.updateValueAndValidity({ emitEvent: false });
                    }
                    const salesItemsFormArray = this.createSalesParams.get('salesItems') as FormArray;
                    const itemsToPush = this.finalsalesItems.filter((item) => item.salesitemdeleteFlag === true &&item.deleteFlag === false);
                    itemsToPush.forEach((item) => {
                        const salesItemFormGroup = this.fb.group({
                            salesitemId: [item.salesitemId],
                            salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
                            salesitembrand: [item.salesitembrand],
                            salesitemValueId: [item.salesitemValueId],
                            salesitemitemmaster: [item.salesitemitemmaster],
                            salesitemQuantity: [item.salesitemQuantity, Validators.required],
                            salesitemUnitcost: [item.salesitemUnitcost, Validators.required],
                            salesitemVAT: [item.salesitemVAT],
                            salesitemDisplayVAT: [item.salesitemDisplayVAT],
                            amount: [(item.salesitemUnitcost * item.salesitemQuantity + parseFloat(item.salesitemDisplayVAT)).toFixed(2)],
                            salesitemCreatedBy: [item.salesitemCreatedBy],
                            salesitemCreatedOn: [item.salesitemCreatedOn],
                            salesitemUpdatedBy: [item.salesitemUpdatedBy],
                            salesitemUpdatedOn: [item.salesitemUpdatedOn],
                            salesitemdeleteFlag: [item.salesitemdeleteFlag],
                        });
                        salesItemsFormArray.push(salesItemFormGroup);
                    });
                    this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
                        if (rData.status === 'Success') {
                            if (salesorderStatus === 4) {
                                this.viewSalesOrderInvoice(rData.data.salesorderId);
                                this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                            } else if (salesorderStatus == 5) {
                                let paymentData = this.paymentData.value.map((item: any) => {
                                    return {
                                        ...item,
                                        paymentSalesId: rData.data,
                                    };
                                });
                                this.service.sales_receipt_creation(paymentData).subscribe((pData: any) => {
                                    if (pData.status === 'Success') {
                                        this.appService.createToast('Sales Order Updated Successfully', 'success');
                                        this.viewSalesOrderInvoice(rData.data.salesorderId);
                                    } else if (pData.statusCode === 1008) {
                                        this.appService.createToast('Enter Required field', 'error');
                                    }
                                });
                            } else {
                                this.router.navigate(['/access-module/sales/sales-list']);
                                this.appService.createToast('Sales Order Updated Successfully', 'success');
                            }
                        } else if (rData.statusCode === 1008) {
                            this.isLoading = false;
                            this.is_btn_active = false;
                            this.appService.createToast('Enter Required field', 'error');
                        }
                    });
                }
            }
        }
        // } else {
        //   this.appService.createToast('Enter Required field', 'error');
        // }
    }

    SavePayLaterDetails() {
        this.isLoading = true;
        if (this.paymentForm.value.paymentContactNumber && this.createSalesParams.value.salesordercustomerName) {
            this.createSalesParams.patchValue({
                salesorderStatus: 10,
                salesordercustomerContact: this.paymentForm.value.paymentContactNumber,
                salesordercustomerName: this.paymentForm.value.paymentContactName,
            });
            if (this.salesId == 0) {
                const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
                this.service.sales_invoice_creation(this.createSalesParams.value).subscribe((rData: any) => {
                    if (rData.statusCode == 200 && rData.status === 'Success') {
                                if (salesorderStatus === 10) {
                                        let emailContacts=[];
                                        const contact = this.createSalesParams.get('salesorderCustomerMultiContact')?.value;
                                        const multiContactId = this.createSalesParams.get('salesorderCustomerMultiContactId')?.value;
                                        const selectedCustomer = this.customerList.find((cust) => cust.customerId === this.createSalesParams.value.salesorderCustomerId);
                                        if (this.customerIsInvoiceNeeded) {
                                            if(selectedCustomer.customerType==1){
                                                if(multiContactId == null || multiContactId == ''){
                                                    return;
                                                }else{
                                                    emailContacts = contact.customerContactEmail;
                                                }
                                            }else{
                                                if(selectedCustomer.customerToEmail == null || selectedCustomer.customerToEmail == ''){
                                                    return;
                                                }else{
                                                    emailContacts = selectedCustomer.customerToEmail;
                                                }
                                            }
                                            const company = this.createSalesParams.get('salesorderCompany')?.value;
                                            
                                            if (this.selectedCompanyId === '1') {
                                                this.emailFrommail = 'sales@astraautoparts.com';
                                                this.emailPassword = 'jjhywqfhvxpdqfdh';
                                            } else if (this.selectedCompanyId === '2') {
                                                this.emailFrommail = 'sales@germanparts.ae';
                                                this.emailPassword = 'r95jUgMNN2P9';
                                            }
                                            let updatedEmailBody = this.emailBody
                                                .replace(/{{{sales_inv_number}}}/g, rData.data.salesorderInvoiceNumber)
                                                .replace(/{{{user_name}}} \/ {{{user_custom_designation}}}/g, `${this.salesMan} / ${this.roleName}`)
                                                .replace(/{{{user_custom_company_mail_id}}}/g, `sales@germanparts.ae`)
                                                .replace(/{{{user_company}}}/g, company?.companyName)
                                                .replace(/{{{user_phone}}}/g, this.userContact);
                                            this.emailForm.patchValue({
                                                emailCustomerContacts: emailContacts ? [emailContacts] : [],
                                                emailBody: updatedEmailBody,
                                                emailFromName: company?.companyName || '',
                                                emailFrommail: this.emailFrommail,
                                                emailPassword: this.emailPassword,
                                                emailSubject: `Invoice Id: ${rData.data.salesorderInvoiceNumber}`,
                                                itemId: rData.data.salesorderId,
                                                pdfData: {
                                                    companyId: this.selectedCompanyId,
                                                    orderId: rData.data.salesorderId,
                                                    printType: 1,
                                                    isitemNumberFlag: true,
                                                    isRemoveSpecialCharaAllowed: true,
                                                    isbrandFlag: true,
                                                    isitemTypeFlag: true,
                                                },
                                            });
                                            this.service.saleInvoiceEmail(this.emailForm.value).subscribe(
                                                async (rData: any) => {
                                                    if (rData instanceof Blob) {
                                                        try {
                                                            const text = await rData.text();
                                                            rData = JSON.parse(text);
                                                        } catch (error) {
                                                            console.error('Error parsing Blob response:', error);
                                                            this.appService.createToast('E-Mail Send Failed', 'warning');
                                                            return;
                                                        }
                                                    }
                                                    if (rData?.statusCode === 200 && rData?.status?.toLowerCase() === 'success') {
                                                        this.appService.createToast('E-Mail Sent Successfully', 'success');
                                                    } else {
                                                        this.appService.createToast('E-Mail Send Failed', 'warning');
                                                    }
                                                },
                                                (error) => {
                                                    console.error('API Error:', error);
                                                    this.appService.createToast('E-Mail Send Failed', 'warning');
                                                }
                                            );
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        } else {
                                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                                        }
                                    } else {
                                        this.router.navigate(['/access-module/sales/sales-list']);
                                        this.appService.createToast('Sales Order Created Successfully', 'success');
                                    }

                        this.viewSalesOrderInvoice(rData.data.salesorderId);
                    } else if (rData.statusCode == 201) {
                        this.appService.createToast('Stock quantity exceeds. Please check the Item Stock before Submit', 'error');
                        this.ReceiptPaymentMethodModal.close();
                        this.is_btn_active = false;
                        this.isLoading = false;
                    } else if (rData.statusCode === 1008) {
                        this.ReceiptPaymentMethodModal.close();
                        this.is_btn_active = false;
                        this.isLoading = false;
                        this.appService.createToast('Enter Required field', 'error');
                    }
                });
            } else {
                const salesorderStatus = this.createSalesParams.get('salesorderStatus')?.value;
                const salesItemsFormArray = this.createSalesParams.get('salesItems') as FormArray;
                const itemsToPush = this.finalsalesItems.filter((item) => item.salesitemdeleteFlag === true &&item.deleteFlag === false);
                itemsToPush.forEach((item) => {
                    const salesItemFormGroup = this.fb.group({
                        salesitemId: [item.salesitemId],
                        salesitem: [item.salesitemitemmaster.itemMaster.itemasterNumber],
                        salesitembrand: [item.salesitembrand],
                        salesitemValueId: [item.salesitemValueId],
                        salesitemitemmaster: [item.salesitemitemmaster],
                        salesitemQuantity: [item.salesitemQuantity, Validators.required],
                        salesitemUnitcost: [item.salesitemUnitcost, Validators.required],
                        salesitemVAT: [item.salesitemVAT],
                        salesitemDisplayVAT: [item.salesitemDisplayVAT],
                        amount: [(item.salesitemUnitcost * item.salesitemQuantity + parseFloat(item.salesitemDisplayVAT)).toFixed(2)],
                        salesitemCreatedBy: [item.salesitemCreatedBy],
                        salesitemCreatedOn: [item.salesitemCreatedOn],
                        salesitemUpdatedBy: [item.salesitemUpdatedBy],
                        salesitemUpdatedOn: [item.salesitemUpdatedOn],
                        salesitemdeleteFlag: [item.salesitemdeleteFlag],
                    });
                    salesItemsFormArray.push(salesItemFormGroup);
                });
                this.service.sales_invoice_update(this.createSalesParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (salesorderStatus === 4) {
                            this.viewSalesOrderInvoice(rData.data.salesorderId);
                            this.isLoading = false;
                            this.appService.createToast('Sales Order Invoice Created Successfully', 'success');
                        } else {
                            this.isLoading = false;
                            this.router.navigate(['/access-module/sales/sales-list']);
                            this.appService.createToast('Sales Order Updated Successfully', 'success');
                        }
                    } else if (rData.statusCode === 1008) {
                        this.is_btn_active = false;
                        this.isLoading = false;
                        this.appService.createToast('Enter Required field', 'error');
                    }
                });
            }
        } else {
            this.isLoading = false;
            this.appService.createToast('Enter Required field', 'error');
        }
    }

    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.pricestandardData = rData.data.pricestandardData;
                // this.pricestandardData ? this.formatPrice(purchaseDiscount, this.pricestandardData['priceStandardName'], false) : purchaseDiscount.toFixed(2),
            }
        });
    }

    private formatIndianNumber(value: number): string {
        const parts = value.toString().split('.');
        let integerPart = parts[0];
        const decimalPart = parts[1] ? `.${parts[1]}` : '';
        const lastThree = integerPart.substring(integerPart.length - 3);
        const otherNumbers = integerPart.substring(0, integerPart.length - 3);
        const formattedNumber = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
        return formattedNumber + decimalPart;
    }

    parseFormattedPrice(value: any, format: string): number {
        switch (format) {
            case 'UAE':
                return parseFloat(value.replace(/,/g, ''));
            case 'IND':
                return parseFloat(value.replace(/,/g, ''));
            default:
                return parseFloat(value);
        }
    }

    viewSalesOrderInvoice(invoiceId: any) {
        const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(invoiceId), environment.secret_key).toString();
        this.router.navigate(['/access-module/sales/sales-order-invoice-list/sales-order-invoice-view'], {
            queryParams: { salesInvoiceId: encryptedSalesInvoiceId },
        });
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    toggleSettingsCheckbox(controlName: string, event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.createSalesParams.patchValue({
            [controlName]: isChecked,
        });
    }

    printView(): void {
        this.isPrint = true;
        const printSettings = {
            companyId: this.createSalesParams.value.salesorderCompanyId,
            orderId: this.salesId,
            isitemNumberFlag: this.createSalesParams.value.isItemNumberAllowed,
            isRemoveSpecialCharaAllowed: this.createSalesParams.value.isRemoveSpecialCharaAllowed,
            isbrandFlag: this.createSalesParams.value.isBrandAllowed,
            isitemTypeFlag: this.createSalesParams.value.isItemTypeAllowed,
        };
        this.service.salePerformaInvoicePrint(printSettings).subscribe((blob) => {
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
                this.isPrint = false;
            }
        });
    }

    //   moveCursorToEnd(index: number) {
    //     setTimeout(() => {
    //         // Get the ng-select input field
    //         const selectComponent = document.getElementById(`salesItemSelect-${index}`);
    //         if (selectComponent) {
    //             const inputElement = selectComponent.querySelector("input") as HTMLInputElement;
    //             if (inputElement) {
    //                 inputElement.focus(); // Set focus to the input field
    //                 const length = inputElement.value.length;
    //                 inputElement.setSelectionRange(length, length); // Move cursor to the end
    //             }
    //         }
    //     }, 50); // Small delay to ensure input is ready
    // }

    copyToClipboard(text: any): void {
        navigator.clipboard
            .writeText(text.itemMaster.itemasterNumber)
            .then(() => {
                this.appService.createToast('Copied to clipboard!', 'success');
            })
            .catch((err) => {
                this.appService.createToast('Failed to copy!', 'error');
                console.error('Error copying to clipboard:', err);
            });
    }

    openSearchItemModal(index: number) {
        const selectComponent = this.salesItemSelects.toArray()[index];
        if (selectComponent) {
            this.selectedRowIndex = index;
            selectComponent.close();
        }
        this.testtableData = [];
        this.PartSearchModal.open();
        // setTimeout(() => {
        //     this.supersededInput.nativeElement.focus();
        // }, 0);
        setTimeout(() => {
            const ngSelectArray = this.salesItemdropdownSelects.toArray();
            if (ngSelectArray[index]) {
                ngSelectArray[index].focus();
            }
        });
    }

    onCheckboxChange(index: number) {
        // if (this.selectedIndex === index) {
        //   this.selectedIndex = 0;
        // } else {
        //   this.selectedIndex = index;
        // }
        // this.PartSearchModal.close();
    }

    // onKeyDownModal(event: KeyboardEvent): void {
    //   const maxIndex = this.testtableData.length - 1;
    //   if (event.key === 'ArrowDown') {
    //     event.preventDefault();
    //     if (this.selectedIndex < maxIndex) {
    //       this.selectedIndex++;
    //     }
    //   } else if (event.key === 'ArrowUp') {
    //     event.preventDefault();
    //     if (this.selectedIndex > 0) {
    //       this.selectedIndex--;
    //     }
    //   }
    // }

    onKeyDownModal(event: KeyboardEvent): void {
        const maxIndex = this.testtableData.length - 1;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (this.selectedIndex < maxIndex) {
                this.selectedIndex++;
                // this.selectRow(this.selectedIndex);
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (this.selectedIndex > 0) {
                this.selectedIndex--;
                // this.selectRow(this.selectedIndex);
            }
        } else if (event.key === 'Enter') {
            event.preventDefault();
            this.selectRow(this.selectedIndex);
        }
    }

    selectRow(index: number): void {
        this.selectedIndex = index;
        const itemMaster = this.testtableData[index];
        this.onSubItemChange(itemMaster.itemasterNumber);
        this.itemasterService
            .getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.createSalesParams.value.salesorderCompanyId })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.brandList = rdata.data;
                }
            });
        this.itemasterService
            .getItemTypeListByPartNumnberAndBrand({
                partNumber: itemMaster.itemasterNumber,
                brandId: itemMaster.itemasterBrandId?.brandId,
                companyId: this.createSalesParams.value.salesorderCompanyId,
                unitId: itemMaster.itemasterUnitId?.unitID,
            })
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    const outputArray: any[] = [];
                    rdata.data.forEach((item: { itemattributeParentId: any; itemattributeValueId: any }) => {
                        const parentAttribute = item.itemattributeParentId;
                        const existingAttribute = outputArray.find((attr) => attr.attributeId === parentAttribute.attributeId);
                        if (existingAttribute) {
                            existingAttribute.attributeValueItems.push(item.itemattributeValueId);
                        } else {
                            const newAttribute = {
                                ...parentAttribute,
                                attributeValueItems: [item.itemattributeValueId],
                            };
                            outputArray.push(newAttribute);
                        }
                    });
                    this.salesItems.controls[this.selectedRowIndex].patchValue({ attributeList: outputArray, salesitemValueId: itemMaster.valueId });
                }
            });
        let LSPAvgcost = '0.00';
        this.itemasterService
            .getSaleItemDetails({
                partNumber: itemMaster.itemasterNumber,
                brandId: itemMaster.itemasterBrandId?.brandId,
                valueId: itemMaster.valueId,
                branchId: this.createSalesParams.value?.salesorderBranchId,
                unitId: itemMaster?.itemasterUnitId?.unitID,
            })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    //   const filteredRow = this.salesMarginData.find((row: { marginLimitStart: number; marginLimitEnd: number; }) =>
                    //     rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart && rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                    // );
                    if (rdata.data.itemMaster.itemasterAverageprice) {
                        const filteredRow = this.salesMarginData.find(
                            (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                row.marginType === 1 &&
                                rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                        );
                        const LSPfilteredRow = this.salesMarginData.find(
                            (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                row.marginType === 0 &&
                                rdata.data.itemMaster.itemasterAverageprice >= row.marginLimitStart &&
                                rdata.data.itemMaster.itemasterAverageprice <= row.marginLimitEnd
                        );
                        if (filteredRow) {
                            this.salesMargin = filteredRow.marginSales;
                        } else {
                            this.salesMargin = 0;
                        }
                        if (LSPfilteredRow) {
                            this.salesLSPMargin = LSPfilteredRow.marginSales;
                        } else {
                            this.salesLSPMargin = 0;
                        }
                        LSPAvgcost = rdata.data.itemMaster.itemasterAverageprice.toFixed(2);
                        let LSPprice = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesLSPMargin) / 100)).toFixed(2);
                        let RSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (parseFloat(this.salesMargin) / 100)).toFixed(2);
                        let discountAmount = '0';
                        if (this.LoggeduserDiscount > 0) {
                            discountAmount = (((parseFloat(RSPprice) - parseFloat(LSPAvgcost)) * this.LoggeduserDiscount) / 100).toFixed(2);
                            LSPprice = (parseFloat(RSPprice) - parseFloat(discountAmount)).toFixed(2);
                        }
                        if (Number(this.CustomererDiscount) > 0) {
                            LSPprice = (parseFloat(LSPprice) + parseFloat(LSPprice) * (this.CustomererDiscount / 100)).toFixed(2);
                        }
                        // let totalCost = (parseFloat(LSPAvgcost) + parseFloat(LSPAvgcost) * (parseFloat(this.salesMargin)/100)+ parseFloat(LSPAvgcost) * parseFloat(this.vat)).toFixed(2);
                        salesItems.at(this.selectedRowIndex).patchValue({
                            salesitemitemmaster: { iteminventoryId: rdata.data.iteminventoryId, itemMaster },
                            salesitemQuantity: rdata.data.reservedStockQuantity
                                ? parseFloat(rdata.data.iteminventoryStockQuantity) - parseFloat(rdata.data.reservedStockQuantity) > 0
                                    ? 1
                                    : 0
                                : parseFloat(rdata.data.iteminventoryStockQuantity) > 0
                                    ? 1
                                    : 0,
                            itemStock: rdata.data.reservedStockQuantity
                                ? parseFloat(rdata.data.iteminventoryStockQuantity) - parseFloat(rdata.data.reservedStockQuantity)
                                : rdata.data.iteminventoryStockQuantity,
                            salesitemUnitcost: '',
                            invalidUnitcostCSS: '',
                            LSPcost: LSPprice,
                            RSPcost: RSPprice,
                            salesitemAveragetcost: rdata.data.itemMaster.itemasterAverageprice
                                ? rdata.data.itemMaster.itemasterAverageprice
                                : rdata.data.itemMaster.itemasterBaseprice,
                            salesitemogUnitcost: LSPprice,
                            salesitemBin:
                                (rdata.data.iteminventoryIsle && rdata.data.iteminventoryIsle.branchBinconfigIsleName
                                    ? this.toUpperCase(rdata.data.iteminventoryIsle.branchBinconfigIsleName)
                                    : '-') +
                                '-' +
                                (rdata.data.iteminventoryRack ? rdata.data.iteminventoryRack : '-'),
                                itemClass:rdata.data.itemMaster?.itemasterStockClass
                            // salesitemVAT: (parseFloat(LSPprice) * parseFloat(this.vat)).toFixed(2),
                            // amount: totalCost
                        });
                        console.log("----------------",salesItems.at(this.selectedRowIndex).value)
                    }
                }
            });
        this.updateNetAmount();
        const salesItems = this.createSalesParams.get('salesItems') as FormArray;
        salesItems.at(this.selectedRowIndex).patchValue({
            salesitem: itemMaster.itemasterId,
            salesitemName: itemMaster.itemasterName,
            salesitembrand: itemMaster.itemasterBrandId?.brandId,
            salesitemValueId: itemMaster.valueId,
            itemStock: itemMaster?.itemInventoryDetails[0]?.iteminventoryStockQuantity,
        });
        this.focusNextInput(this.selectedRowIndex);
        this.PartSearchModal.close();
        this.itemPartNumber = null;
        this.testtableData = [];
    }

    get formArray(): FormArray {
        return this.form.get('rows') as FormArray;
    }

    selectHighlightedItem(select: any) {
        if (select && select.itemsList && select.itemsList.markedItem) {
            select.select(select.itemsList.markedItem);
        }
    }

    handleEnterKey(searchTerm: string | undefined, index: number): void {
        const trimmedTerm = (searchTerm || '').trim();
        if (!trimmedTerm) {
            this.openSearchItemModal(index);
            return;
        }
        const match = this.itemList.find((item) => item.itemasterNumber.toLowerCase() === trimmedTerm.toLowerCase());
        if (match) {
            this.formArray.controls[index].get('salesitem')?.setValue(match.itemasterId);
            this.onPOItemChange(match.itemasterId, index, true);
            this.focusNextInput(index);
        }
    }

    focusFirstRow() {
        this.selectedIndex = 0;
        setTimeout(() => {
            const tableEl = document.getElementById('partSearchTable');
            tableEl?.focus();
        });
    }

    onPartNumberChange(itempartnumber: any) {
        if (itempartnumber) {
            this.focusFirstRow();
            this.itemasterService
                .getItemMasterListByPartNumberAndcompany({
                    companyId: this.createSalesParams.value.salesorderCompanyId,
                    partNumber: itempartnumber.itemasterNumber,
                })
                .subscribe((rdata: any) => {
                    if (rdata.status == 'Success') {
                        this.testtableData = rdata.data.map((item: any) => {
                            item.itemasterBaseprice = Number(item.itemasterBaseprice);
                            item.itemasterAverageprice = Number(item.itemasterAverageprice);
                            item.itemRetailPrice = Number(item.itemRetailPrice);
                            if (item.itemasterAverageprice) {
                                const filteredRow = this.salesMarginData.find(
                                    (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                        row.marginType === 0 &&
                                        item.itemasterAverageprice >= row.marginLimitStart &&
                                        item.itemasterAverageprice <= row.marginLimitEnd
                                );
                                if (filteredRow) {
                                    this.saleMargin = filteredRow.marginSales;
                                } else {
                                    this.saleMargin = '0';
                                }
                            } else {
                                const filteredRow = this.salesMarginData.find(
                                    (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                                        row.marginType === 0 && item.itemasterBaseprice >= row.marginLimitStart && item.itemasterBaseprice <= row.marginLimitEnd
                                );
                                if (filteredRow) {
                                    this.saleMargin = filteredRow.marginSales;
                                } else {
                                    this.saleMargin = '0';
                                }
                            }
                            return {
                                ...item,
                                itemMasterId: item.itemasterId,
                                itemNumber: this.toUpperCase(item.itemasterNumber),
                                itemCategory: item.itemasterCategoryId ? item.itemasterCategoryId.categoryName : '',
                                itemsubCategory: item.itemasterSubCategoryId ? item.itemasterSubCategoryId.subCategoryName : '',
                                // itemCompanyName: this.capitalize(item.itemasterCompany.companyName),
                                brand: this.capitalize(item.itemasterBrandId.brandName),
                                itemasterSKU: this.capitalize(item.itemasterSKU),
                                itemasterName: item.itemasterName ? this.capitalize(item.itemasterName) : item.itemasterName,
                                itemStock:
                                    parseFloat(
                                        item.itemInventoryDetails.reduce(
                                            (sum: any, eachItem: { iteminventoryStockQuantity: any }) => sum + eachItem.iteminventoryStockQuantity,
                                            0
                                        )
                                    ) - parseFloat(item.totalReservedQuantity),
                                itemReserved: item.totalReservedQuantity,
                                itemBranchstock: item.totalBranchStock,
                                itemasterAverageprice: item.itemasterAverageprice,
                                type: item.itemAttribute[0]?.itemattributeValueId.attributevalueContent,
                                unit: item.itemasterUnitId.unitName,
                                stockInHand: item.totalBranchStock,
                                valueId: item?.itemAttribute[0]?.itemattributeValueId?.attributevalueId,
                                stockInOthers: 0,
                                price: Number(
                                    item.itemasterAverageprice
                                        ? (
                                            parseFloat(item.itemasterAverageprice) +
                                            (parseFloat(item.itemasterAverageprice) * parseFloat(this.saleMargin)) / 100
                                        ).toFixed(2)
                                        : (
                                            parseFloat(item.itemasterBaseprice) +
                                            (parseFloat(item.itemasterBaseprice) * parseFloat(this.saleMargin)) / 100
                                        ).toFixed(2)
                                ),
                            };
                        });
                    }
                });
            this.itemasterService
                .getSupersededItemDetails({ itemasterNumber: itempartnumber.itemasterNumber, companyId: this.createSalesParams.value.salesorderCompanyId })
                .subscribe((rData: any) => {
                    if (rData.status == 'Success') {
                        rData.data.map((item: any) => {
                            let data = {
                                ...item,
                                itemasterId: item.itemasterId,
                                itemNumber: this.capitalize(item.itemasterNumber),
                                brand: item.brandName,
                                type: item.typeName,
                                unit: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                                subType: item.superitemNumber != null ? 'Superseded' : 'Substitute',
                                stockInHand: item?.itemInventoryDetails[0].iteminventoryStockQuantity,
                                price: item?.itemasterAverageprice,
                                valueId: item?.itemAttribute[0]?.itemattributeValueId?.attributevalueId,
                            };
                            this.testtableData.push(data);
                        });
                    }
                });
        }
    }

    onDiscard() {
        Swal.fire({
            icon: 'warning',
            title: 'Discard this Sales Order?',
            text: 'The changes may not be saved and redirect to sales order list. Do you want to proceed?',
            showCancelButton: true,
            confirmButtonText: 'DISCARD',
            cancelButtonText: 'CANCEL',
            reverseButtons: true,
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup',
            },
        }).then((result: any) => {
            if (result.value) {
                this.router.navigate(['/access-module/sales/sales-list']);
            }
        });
    }

    checkamountWithAdvance(){
        console.log("-----paymentForm-----",this.paymentForm.value.paymentAmount);
        console.log("--------------tableData------------",this.tableData);
        console.log("-----this.createSalesParams.value.salesorderCustomer?.customeradvanceBalance-----",this.createSalesParams.value.salesorderCustomer?.customeradvanceBalance);
        const advanceTotal = this.tableData
  .filter(p => p.paymentMethod === 'ADVANCE')
  .reduce((sum, p) => sum + (Number(p.amount) || 0), 0)+parseFloat(this.paymentForm.value.paymentAmount);

        if(parseFloat(advanceTotal)>parseFloat(this.createSalesParams.value.salesorderCustomer?.customeradvanceBalance)){
            this.paymentForm.patchValue({
               paymentAmount:'' 
            })
            this.appService.createToast('Enter a valid amount, Amount Exceds the Advance Amount', 'warning');
            return;
        }
    }

  getClassInfo(cls: string | null | undefined): ClassInfo {

  if (!cls) {
    return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
  }

  const value = cls.toUpperCase();

  if (value === 'DEAD') {
    return { icon: '🔴', label: 'High Risk Stock', color: '#ef4444' };
  }
  if (value === 'NEW'){
    return { icon: '🟣', label: 'New Stock',color: 'rgb(28, 116, 143)' };
    }
  const green  = ['AF','BF','CF'];
  const yellow = ['AN','BN','CN'];
  const orange = ['AS','BS','CS'];

  if (green.includes(value)) {
    return { icon: '🟢', label: 'Core Stock', color: '#22c55e' };
  }

  if (yellow.includes(value)) {
    return { icon: '🔵', label: 'Controlled Stock', color: '#eab308' };
  }

  if (orange.includes(value)) {
    return { icon: '🟡', label: 'At-Risk Stock', color: '#f97316' };
  }

  return { icon: '⚪', label: 'Unclassified', color: 'transparent' };
}

getClassTooltip(cls: string): string {
  const info = this.getClassInfo(cls);

  if (!info) return '';

  const meanings: any = {
    AF: 'Core Stock — Fast moving & profitable',
    BF: 'Core Stock — Fast moving & profitable',
    CF: 'Core Stock — Fast moving & profitable',

    AN: 'Controlled Stock — Needs monitoring',
    BN: 'Controlled Stock — Needs monitoring',
    CN: 'Controlled Stock — Needs monitoring',

    AR: 'At-Risk Stock — Slow moving / capital blocking',
    BR: 'At-Risk Stock — Slow moving / capital blocking',
    CR: 'At-Risk Stock — Slow moving / capital blocking',

    DEAD: 'High Risk Stock — No movement in last year'
  };

  return meanings[cls] || info.label || cls;
}

createCustomerFromName = (name: string) => {

    console.log("---------name---------",name);
    this.customerSelect?.close();
this.quickCustomerForm = this.fb.group({
    type: [2, Validators.required],
    email: ['', Validators.email],
    trn: [''],
    name: [
    name,
    [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60),
      Validators.pattern(/^[A-Za-z0-9 ]+(?: [A-Za-z0-9 ]+)*$/) // no special chars, no only spaces
    ]
  ],
  mobile: [
    '',
    [
      Validators.required,
      Validators.pattern(/^5[0-9]{8}$/)
    ]
  ],
  companyId: [this.selectedCompanyId],
  countryCode:['+971']
});

    this.showCustomerModal = true;

    // IMPORTANT: return false so ng-select doesn't auto-select string
    return false;
}

saveQuickCustomer() {
  const name = this.quickCustomerForm.value.name?.trim();
  this.quickCustomerForm.patchValue({ name });

  if (this.quickCustomerForm.invalid) {
    this.quickCustomerForm.markAllAsTouched();
    return;
  }

  const form = this.quickCustomerForm.value;

const payload = {
  customerType: form.type,
  customerContactName: form.type == 1 ? form.name : null,
  customerCompanyName: form.type == 2 ? form.name : null,
  customerMobile: form.mobile,
  customerEmail: form.email || null,
  customerTRN: form.trn || null,
  companyId: form.companyId
};


        this.service.quickcustomerCreate(payload).subscribe((rData) => {
            if (rData.status == 'Success') {
                const customerName = rData.data.customerType === 1 ? this.toUpperCase(rData.data.customerCompanyName) : this.toUpperCase(rData.data.customerContactName);
                rData.data.customerName = `${customerName}`;
                this.customerList.push(rData.data);
                this.onCustomerChange(rData.data.customerId,false);
                this.createSalesParams.patchValue({
                   salesorderCustomerId:rData.data.customerId 
                });
                this.appService.createToast('Customer Created Successfully', 'success');
                this.closeCustomerModal();
            }else{
                this.appService.createToast('Customer already exists with this mobile number', 'warning');
            }
        });
  // continue saving…
}
closeCustomerModal() {
  this.showCustomerModal = false;
}
allowOnlyNameChars(event: KeyboardEvent) {
  const pattern = /^[A-Za-z0-9 ]$/;
  if (!pattern.test(event.key)) {
    event.preventDefault();
  }
}
    custlimitInput(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const maxLength = 15;
        if (input.value.length >= maxLength && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.key)) {
            event.preventDefault();
        }
    }
}
