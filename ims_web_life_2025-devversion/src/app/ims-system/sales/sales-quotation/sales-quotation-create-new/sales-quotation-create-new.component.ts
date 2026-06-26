import { Component, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-sales-quotation-create-new',
    templateUrl: './sales-quotation-create-new.component.html',
    styleUrls: ['./sales-quotation-create-new.component.css'],
})
export class SalesQuotationCreateNewComponent {
    @ViewChild('ConvertToSalesOrderModal') ConvertToSalesOrderModal!: ModalComponent;
    @ViewChild('NewItemDetailsModal') NewItemDetailsModal!: ModalComponent;
    @ViewChildren('salesItemSelect') salesItemSelects!: QueryList<any>;
    @ViewChild('ReceiptPaymentMethodModal') ReceiptPaymentMethodModal!: ModalComponent;
    SalesQuotationForm!: FormGroup;
    UnmappedForm!: FormGroup;
    minDate!: string;
    maxDate!: string;
    companyList: any[] = [];
    attributeList: any[] = [];
    itemList: any[] = [];
    branchList: any[] = [];
    customerList: any[] = [];
    brandList: any[] = [];
    subcategoryList: any[] = [];
    categoryList: any[] = [];
    unitList: any[] = [];
    allSalesAvailabilityList: any = [];
    unmappedspareList: any = [];
    templateList: any[] = [];
    finalquotationItems: any[] = [];
    userList: any[] = [];
    bankList: any[] = [];
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    isSubmitForm = false;
    isLoading: boolean = true;
    isItemAvailable: boolean = true;
    isSalesQuotationReadOnly: boolean = false;
    is_btn_active: boolean = false;
    isDownload: boolean = false;
    isPrint: boolean = false;
    selectedCustomer: any;
    customerUtilizedCredit: any;
    customerCreditLimit: any;
    salesquotationId!: any;
    vat: any = 0;
    tempVat: any = 0;
    salesMargin: any = 0.05;
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    contactNumber: string = '';
    shippingAddress: string = '';
    emailId: string = '';
    customername: string = '';
    customerAvailableCredit: string = '';
    companySmtpHost: string = '';
    companySmtpPort: string = '';
    paymentForm!: FormGroup;
    paymentMethodsList: any[] = [];
    isSubmitParams = false;
    isload: boolean = false;
    isadvance:boolean = false;
    constructor(
        public fb: FormBuilder,
        public itemasterService: ItemMasterService,
        private service: PostAuthService,
        private appService: AppService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.SalesQuotationForm = this.fb.group({
            salesquotationId: [''],
            salesquotationNumber: [''],
            salesquotationCustomerId: ['', [Validators.required]],
            salesquotationCustomer: [Object],
            salesquotationDate: [new Date().toISOString().split('T')[0], [Validators.required]],
            salesquotationCompanyId: ['', [Validators.required]],
            salesquotationCompany: [Object],
            salesquotationBranchId: ['', [Validators.required]],
            salesquotationBranch: [Object],
            salesquotationLPONumber: [''],
            salesquotationRegorvinNumber: [''],
            salesquotationOdometer: [''],
            salesquotationMakemodelyear: [''],
            salesquotationItems: this.fb.array([]),
            salesquotationType: [''],
            salesquotationNote: [''],
            salesquotationStatus: ['0'],
            salesquotationTotal: ['0.00'],
            salesquotationDiscount: ['0.00'],
            salesquotationAmount: ['0.00'],
            salesquotationVAT: ['0.00'],
            isItemNumberAllowed: [false],
            isRemoveSpecialCharaAllowed: [false],
            isItemTypeAllowed: [false],
            isBrandAllowed: [false],
        });
        this.UnmappedForm = this.fb.group({
            unmappedItems: this.fb.array([]),
        });
        this.isSalesQuotationReadOnly = [1, 2].includes(this.SalesQuotationForm.value.salesquotationStatus);
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            let branches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '')));
            this.onCompanyChange(this.selectedCompanyId);
            this.SalesQuotationForm.patchValue({
                salesquotationCompanyId: this.selectedCompanyId,
                salesquotationCompany: branches[0]?.userBranchMasterId?.branchCompany,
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
            this.SalesQuotationForm.patchValue({
                salesquotationCompanyId: this.selectedCompanyId.toString(),
            });
            this.onCompanyChange(this.selectedCompanyId);
        }
    }

    ngOnInit() {
        this.route.queryParams.subscribe((params) => {
            if (params['salesquotationId']) {
                try {
                    const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesquotationId']), environment.secret_key);
                    this.salesquotationId = parseInt(bytes.toString(CryptoJS.enc.Utf8), 10);
                } catch (e) {
                    console.error('Failed to decrypt salesquotationId', e);
                    this.salesquotationId = 0;
                }
            } else {
                this.salesquotationId = 0;
            }
        });
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
        this.isLoading = false;
        this.getAllBrandList();
        this.getAllAvailabilityList();
        this.getAllEmailTemplateList();
        if (this.salesquotationId != 0) {
            if (this.userRoleLevel != 1 && this.userRoleLevel != 4) {
                this.getAllCompanyList();
            }
            this.getQuotationDetailsById();
        } else {
            if (this.userRoleLevel != 1 && this.userRoleLevel != 4) {
                this.getAllCompanyList();
            }
            this.salesquotationId = 0;
            this.createSalesQuotationRow();
            this.addSalesRow();
        }
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getUniqueItemMasterListByBranchId({
                        companyId: this.SalesQuotationForm.value.salesquotationCompanyId,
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
                        };
                    });
                }
            });

        this.paymentForm = this.fb.group({
            paymentId: [null],
            paymentCustomer: [Object, Validators.required],
            paymentSalesId: [Object, Validators.required],
            advanceTransactionNumber: ['', Validators.required],
            advanceCardNumber: [''],
            advanceCardName: [''],
            advanceReferenceNumber: [''],
            advanceReceivedDate: [new Date(), Validators.required],
            advanceChequeStatus: [0],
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
    }

    onMouseWheel(event: WheelEvent): void {
        (event.target as HTMLInputElement).blur();
        event.preventDefault();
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

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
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
                if (this.userRoleLevel == 5 && this.salesquotationId == 0) {
                    this.SalesQuotationForm.patchValue({
                        salesquotationCompanyId: this.selectedCompanyId,
                    });
                    this.onCompanyChange(this.selectedCompanyId);
                }
            }
        });
    }

    onCompanyChange($event: any) {
        this.selectedCustomer = null;
        this.customername = '';
        this.contactNumber = '';
        this.emailId = '';
        this.shippingAddress = '';
        this.customerList = [];
        if (this.userRoleLevel == 5) {
            const selectedCompany = this.companyList.find((comp) => comp.companyId === Number($event));
            this.SalesQuotationForm.patchValue({
                salesquotationCompany: selectedCompany,
                salesquotationCustomerId: '',
                salesquotationType: '',
            });
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            const selectedCompany = this.companyList.find((comp) => comp.companyId === $event);
            this.SalesQuotationForm.patchValue({
                salesquotationCompany: selectedCompany,
                salesquotationCustomerId: '',
                salesquotationType: '',
            });
        }
        this.getLockedatributeList($event);
        if (this.salesquotationId == 0) {
            this.branchList = [];
            this.SalesQuotationForm.patchValue({
                salesquotationBranchId: '',
                salesquotationBranch: '',
            });
        }
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success' && rData.data?.length > 0) {
                this.branchList = rData.data;
                if (this.userRoleLevel == 5) {
                    const selectedBranch = this.branchList.find((branch) => branch.branchId === Number(this.selectedBranchId));
                    this.SalesQuotationForm.patchValue({
                        salesquotationBranch: selectedBranch,
                    });
                }
                this.loadInitialData($event);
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
                        this.salesMargin = rData.data.salesMargin !== null ? rData.data.salesMargin / 100 : 0;
                    }
                });
                if (this.userRoleLevel == 5) {
                    this.SalesQuotationForm.patchValue({
                        salesquotationBranchId: this.selectedBranchId,
                    });
                    this.onBranchChange(this.selectedBranchId);
                }
            } else {
                this.appService.createToast('No Branch is created for the selected company', 'warning');
                this.branchList = [];
            }
        });
        this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => {
                        return {
                            ...customer,
                            customerId: customer.customerId,
                            customerName:
                                customer.customerType === 1 ? this.capitalize(customer.customerCompanyName) : this.capitalize(customer.customerContactName),
                        };
                    });
            }
        });
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.vat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.0;
                this.tempVat = rData.data.taxingRate ? parseFloat(rData.data.taxingRate) / 100 : 0.0;
            }
        });
        this.service.itemCategoryListByCompanyId({ companyId: $event }).subscribe((rData) => {
            this.categoryList = rData.data;
        });
        this.service.getItemUnitsByCompanyId({ companyId: $event }).subscribe((rData) => {
            this.unitList = rData.data;
        });
    }

    onBranchChange($event: any) {
        const selectedBranch = this.branchList.find((branch) => branch.branchId === Number($event));
        this.SalesQuotationForm.patchValue({
            salesquotationBranchId: $event,
            salesquotationBranch: selectedBranch,
        });
    }

    getQuotationDetailsById() {
        this.service.get_quotation_details_by_id({ salesquotationId: this.salesquotationId }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.onCompanyChange(rData.data.salesquotationCompany.companyId);
                this.companySmtpHost = rData.data.salesquotationCompany?.companySmtpHost;
                this.companySmtpPort = rData.data.salesquotationCompany?.companySmtpPort;
                this.selectedCustomer = rData.data.salesquotationCustomer;
                const primaryAddress = this.selectedCustomer.customerAddress.find(
                    (addr: { custAddressPrimary: string }) => parseInt(addr.custAddressPrimary) === 1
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
                if (this.selectedCustomer.customerIscredit === true) {
                    this.customerCreditLimit = this.selectedCustomer.customerCreditLimit || 0;
                    this.customerUtilizedCredit = this.selectedCustomer.customerCreditLReached || 0;
                    this.customerAvailableCredit = (this.customerCreditLimit - this.customerUtilizedCredit).toString();
                }
                // const primaryContact = this.selectedCustomer.customerContacts.find((contact: { customerContactPrimary: string; }) => contact.customerContactPrimary === "1");
                // if (primaryContact) {
                //   this.contactNumber = primaryContact.customerContactPhone;
                //   this.emailId = primaryContact.customerContactEmail;
                // } else {
                //   this.contactNumber = 'Not available';
                // }
                // const address = this.selectedCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
                // if (address) {
                //   this.shippingAddress = address.custAddressDetails;
                // } else {
                //   this.shippingAddress = 'Address not available';
                // }
                this.customername = rData.data.salesquotationCustomer.customerCompanyName
                    ? rData.data.salesquotationCustomer.customerCompanyName
                    : rData.data.salesquotationCustomer.customerContactName;
                this.contactNumber = rData.data.salesquotationCustomer.customerContactNumber;
                this.emailId = rData.data.salesquotationCustomer.customerContactEmail
                    ? rData.data.salesquotationCustomer.customerContactEmail
                    : 'Email not registered';
                this.SalesQuotationForm.patchValue({
                    salesquotationId: rData.data.salesquotationId,
                    salesquotationNumber: rData.data.salesquotationNumber,
                    salesquotationCustomerId: rData.data.salesquotationCustomer.customerId,
                    salesquotationCustomer: rData.data.salesquotationCustomer,
                    salesquotationDate: rData.data.salesquotationDate,
                    salesquotationRegorvinNumber: rData.data.salesquotationRegorvinNumber,
                    salesquotationLPONumber: rData.data.salesquotationLPONumber,
                    salesquotationOdometer: rData.data.salesquotationOdometer,
                    salesquotationMakemodelyear: rData.data.salesquotationMakemodelyear,
                    salesquotationCompanyId: rData.data.salesquotationCompany.companyId,
                    salesquotationCompany: rData.data.salesquotationCompany,
                    salesquotationBranchId: rData.data.salesquotationBranch.branchId,
                    salesquotationBranch: rData.data.salesquotationBranch,
                    salesquotationType: rData.data.salesquotationType,
                    salesquotationStatus: rData.data.salesquotationStatus,
                    salesquotationNote: rData.data.salesquotationNote,
                    salesquotationTotal: rData.data.salesquotationTotal,
                    salesquotationDiscount: rData.data.salesquotationDiscount,
                    salesquotationVAT: rData.data.salesquotationVAT,
                    salesquotationAmount:
                        (rData.data.salesquotationTotal || 0) + (rData.data.salesquotationVAT || 0) - (rData.data.salesquotationDiscount || 0),
                });

                this.paymentForm.patchValue({
                    advanceCustomer: rData.data.salesquotationCustomer,
                });
                rData.data.salesquotationItems.forEach((item: any, index: number) => {
                    this.onPOItemChange(item.salesquotationitempartNumber, index, false);
                    if (item.salesitemitemmaster.iteminventoryId == null) {
                        this.isItemAvailable = false;
                    }
                    this.salesquotationItems.push(
                        this.fb.group({
                            salesquotationitem: [item.salesquotationitem],
                            unitId: 0,
                            salesquotationitemId: [item.salesquotationitemId],
                            salesquotationitempartNumber: [item.salesquotationitempartNumber],
                            salesquotationitempartName: [item.salesquotationitempartName],
                            salesquotationitempartDescription: [item.salesquotationitempartDescription],
                            salesquotationitemQuantity: [item.salesquotationitemQuantity],
                            salesquotationitemUnitcost: [item.salesquotationitemUnitcost],
                            salesquotationitemBrandId: [item.salesquotationitemBrandId],
                            salesquotationitemAvailabilityId: [item.salesquotationitemAvailabilityId],
                            itemavailId: [item.salesquotationitemAvailabilityId ? item.salesquotationitemAvailabilityId.salesAvailabilityId : null],
                            itembrandId: [item.salesquotationitemBrandId.brandId ? item.salesquotationitemBrandId.brandId : ''],
                            salesquotationitemattributeValueId: [item.salesquotationitemattributeValueId],
                            attributevalueId: [
                                item.salesquotationitemattributeValueId.attributevalueId ? item.salesquotationitemattributeValueId.attributevalueId : '',
                            ],
                            salesquotationitemattributeParentId: [item.salesquotationitemattributeParentId],
                            amount: [(item.salesquotationitemUnitcost * item.salesquotationitemQuantity).toFixed(2)],
                            salesquotationitemCreatedBy: [item.salesquotationitemCreatedBy],
                            salesquotationitemCreatedOn: [item.salesquotationitemCreatedOn],
                            salesquotationitemUpdatedBy: [item.salesquotationitemUpdatedBy],
                            salesquotationitemUpdatedOn: [item.salesquotationitemUpdatedOn],
                            salesquotationitemdeleteFlag: [item.salesquotationitemdeleteFlag],
                            isItemAvailable: item.salesitemitemmaster.iteminventoryId == null ? false : true,
                            companyId: rData.data.salesquotationCompany.companyId,
                            branch: rData.data.salesquotationBranch,
                        })
                    );
                });
                this.itemList = rData.data.salesquotationItems.map((item: any) => {
                    return {
                        ...item.salesitemId,
                        itemasterId: item.salesitemitemmaster.itemMaster.itemasterId,
                        itemasterNumber: this.toUpperCase(item.salesquotationitempartNumber),
                        // unitName: " (" + this.capitalize(item.salesitemitemmaster.itemMaster.itemasterUnitId.unitName) + ")",
                        itemUnitId: item.salesitemitemmaster.itemMaster.itemasterUnitId ? item.salesitemitemmaster.itemMaster.itemasterUnitId.unitID : null,
                        itemdisplay: item.salesitemitemmaster.itemMaster.itemasterNumber
                            ? `${this.capitalize(item.salesitemitemmaster.itemMaster.itemasterNumber)} - ${this.capitalize(
                                  item.salesitemitemmaster.itemMaster.itemasterName
                              )}`
                            : null,
                    };
                });
                this.finalquotationItems = this.salesquotationItems.value;
            }
        });
    }

    getAllAvailabilityList() {
        this.service.sales_availability_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.allSalesAvailabilityList = rData.data.map((item: any) => {
                    return {
                        ...item,
                        displayLabel: item.salesAvailabilityNoOfDays,
                    };
                });
            }
        });
    }

    createSalesQuotationRow(): FormGroup {
        return this.fb.group({
            salesquotationitemId: [''],
            salesquotationitem: [''],
            salesquotationitempartNumber: [''],
            salesquotationitempartName: ['', Validators.required],
            salesquotationitempartDescription: [''],
            salesquotationitemQuantity: ['1'],
            salesquotationitemAvailabilityId: [Object],
            itemavailId: [''],
            salesquotationitemUnitcost: [''],
            salesitemAttributeId: [''],
            salesquotationitemattributeParentId: [Object],
            attributevalueId: [''],
            salesquotationitemattributeValueId: [Object],
            salesquotationitemBrandId: [Object],
            itembrandId: [''],
            amount: [{ value: 0, disabled: true }],
            itemStock: [''],
            salesquotationitemUnit: [''],
        });
    }

    createUnmappedRow(): FormGroup {
        return this.fb.group({
            salesquotationitempartNumber: [''],
            salesquotationitempartName: [''],
            salesquotationitempartDescription: [''],
            salesitemAttributeId: [''],
            salesquotationitemattributeParentId: [Object],
            attributevalueId: [''],
            salesquotationitemattributeValueId: [Object],
            salesquotationitemBrandId: [Object],
            itembrandId: [''],
            salesquotationitemUnit: [''],
        });
    }

    get salesquotationItems(): FormArray {
        return this.SalesQuotationForm.get('salesquotationItems') as FormArray;
    }

    get unmappedItems(): FormArray {
        return this.UnmappedForm.get('unmappedItems') as FormArray;
    }

    addSalesRow() {
        this.salesquotationItems.push(this.createSalesQuotationRow());
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        setTimeout(() => {
            const lastSelect = this.salesItemSelects.last;
            if (lastSelect) {
                lastSelect.focus(); // for ng-select
                // if .focus() doesn’t work, use its open() to also drop it down
                // lastSelect.open();
            }
        });
    }

    addunmappedItemRow() {
        this.salesquotationItems.push(this.createUnmappedRow());
        const unmappedItems = this.UnmappedForm.get('unmappedItems') as FormArray;
    }

    getLockedatributeList(companyId: any) {
        this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.attributeList = rdata.data;
            }
        });
    }

    getAllBrandList() {
        this.service.brand_list().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data;
            }
        });
    }

    loadInitialData(companyId: any) {
        this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: companyId, partNumber: '' }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.itemList = rdata.data.map((item: any) => {
                    return {
                        ...item,
                        itemasterId: item.itemasterId,
                        itemasterNumber: this.capitalize(item.itemasterNumber),
                        unitName: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                    };
                });
            }
        });
    }

    onCustomerChange(event: any): void {
        const selectedCustomer = this.customerList.find((cust) => cust.customerId === event);
        this.SalesQuotationForm.patchValue({ salesquotationCustomer: selectedCustomer });
        this.service.getCustomerDetailsById({ customerId: event }).subscribe((rData) => {
            if (rData.status === 'Success') {
                this.selectedCustomer = rData.data;
                this.vat = !selectedCustomer.customerIsVAT ? 0.0 : this.tempVat;
                this.customername =
                    this.selectedCustomer?.customerType === 1
                        ? this.capitalize(this.selectedCustomer?.customerCompanyName)
                        : this.capitalize(this.selectedCustomer?.customerContactName);
                this.contactNumber = this.selectedCustomer.customerCountryCode + this.selectedCustomer.customerContactNumber;
                this.emailId = this.selectedCustomer.customerContactEmail || 'Email not registered';
                const primaryAddress = this.selectedCustomer.customerAddress.find(
                    (addr: { custAddressPrimary: string }) => parseInt(addr.custAddressPrimary) === 1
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
                const isCredit = rData.data.customerIscredit;
                if (selectedCustomer.customerIscredit == false) {
                } else {
                    this.customerAvailableCredit =
                        selectedCustomer.customerCreditLReached == null
                            ? selectedCustomer.customerCreditLimit.toFixed(2)
                            : (parseFloat(selectedCustomer.customerCreditLimit) - parseFloat(selectedCustomer.customerCreditLReached)).toFixed(2);
                }
                this.SalesQuotationForm.patchValue({
                    salesquotationType: isCredit ? 1 : 0,
                });
                if (isCredit) {
                    this.SalesQuotationForm.get('salesquotationType')?.enable();
                } else {
                    this.SalesQuotationForm.get('salesquotationType')?.disable();
                }
                // this.contactNumber = this.selectedCustomer.customerCountryCode + this.selectedCustomer.customerContactNumber;
                // if (this.selectedCustomer.customerType == 1 && this.selectedCustomer.customerContactEmail === "") {
                //   const primaryContact = this.selectedCustomer.customerContacts?.find((contact: { customerContactPrimary: number; }) => contact.customerContactPrimary == 1);
                //   if (primaryContact) {
                //     this.emailId = primaryContact.customerContactEmail;
                //   } else {
                //     this.emailId = "Email not registered";
                //   }
                // } else {
                //   this.emailId = this.selectedCustomer.customerContactEmail !== ""
                //     ? this.selectedCustomer.customerContactEmail
                //     : "Email not registered";
                // }
                // const address = this.selectedCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
                // if (address) {
                //   this.shippingAddress = address.custAddressDetails;
                // } else {
                //   this.shippingAddress = 'Address not available';
                // }
                // const paymentMethod = this.selectedCustomer.customerPaymentMethod;
                // this.SalesQuotationForm.patchValue({
                //   salesorderType: rData.data.customerIscredit ? 1 : 0
                // });
                if (!selectedCustomer.customerIsVAT) {
                    this.appService.createToast('VAT is Excluded for this customer', 'warning');
                }
            } else {
                this.SalesQuotationForm.patchValue({
                    salesorderType: 0,
                });
                this.SalesQuotationForm.get('salesquotationType')?.disable();
            }
        });
    }

    getCustomerName() {
        if (this.selectedCustomer?.customerType === 1) {
            return this.selectedCustomer?.customerCompanyName || ' ';
        } else {
            return this.selectedCustomer?.customerContactName || ' ';
        }
    }

    onItemChange(event: any, index: number): void {
        const partNumber = event.target.value;
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        salesquotationItems.at(index).patchValue({
            salesquotationitempartNumber: partNumber,
        });
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
        // if (this.previousValues[index] !== partNumber) {
        //   this.previousValues[index] = partNumber;
        //   this.itemasterService.getUniqueItemMasterListByBranchId({ branchId: this.SalesQuotationForm.value.salesquotationBranchId, partNumber: partNumber }).subscribe((rdata: any) => {
        //     if (rdata.status == 'Success') {
        //       this.itemList = rdata.data.map((item: any) => {
        //         return {
        //           ...item,
        //           itemasterId: item.itemasterId,
        //           itemasterNumber: this.capitalize(item.itemasterNumber),
        //           unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")"
        //         };
        //       });
        //     }
        //   });
        // }
    }

    onPOItemChange(event: any, index: number, type: boolean): void {
        const selectedItemID = event.itemasterId;
        let itemMaster: any;
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        if (selectedItemID && !selectedItemID?.label) {
            let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
            if (itemDetails.length > 0) {
                itemMaster = itemDetails[0];
                salesquotationItems.at(index).patchValue({
                    salesquotationitem: itemMaster.itemasterId,
                    unitId: itemMaster.itemasterUnitId.unitID,
                    salesquotationitempartNumber: itemMaster.itemasterNumber,
                    salesquotationitempartName: itemMaster.itemasterName,
                });
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    itemMaster = fetchedItemMaster;
                    if (itemMaster) {
                        salesquotationItems.at(index).patchValue({
                            unitId: itemMaster.itemasterUnitId.unitID,
                            salesquotationitem: itemMaster.itemasterId,
                            salesquotationitempartNumber: itemMaster.itemasterNumber,
                            salesquotationitempartName: itemMaster.itemMasterName,
                        });
                    }
                });
            }
        } else {
            // salesquotationItems.at(index).patchValue({
            //   salesquotationitem: 0,
            // });
        }
        if (salesquotationItems.at(index)) {
            salesquotationItems.at(index).patchValue({
                attributevalueId: '',
                itembrandId: '',
                salesquotationitemBrandId: null,
            });
        }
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

    onBrandChange(brandId: any, index: any, partNumber: any) {
        const selectedBrand = this.brandList.find((brand) => brand.brandId === brandId);
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        if (brandId) {
            salesquotationItems.at(index).patchValue({
                itembrandId: brandId,
                salesquotationitemBrandId: selectedBrand,
            });
        } else {
            salesquotationItems.at(index).patchValue({
                itembrandId: '',
                salesquotationitemBrandId: null,
            });
        }
    }

    onCustomFieldValueChange(attributeId: any, value: any, index: number) {
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        if (value && attributeId.value.unitId) {
            this.itemasterService
                .getSaleItemDetails({
                    partNumber: attributeId.value.salesquotationitempartNumber,
                    brandId: attributeId.value.salesquotationitemBrandId.brandId,
                    valueId: attributeId.value.attributevalueId,
                    branchId: this.SalesQuotationForm.value.salesquotationBranchId,
                    unitId: attributeId.value.unitId,
                })
                .subscribe((rdata: any) => {
                    if (rdata.status == 'Success') {
                        let unitPrice = parseFloat(
                            rdata.data.itemMaster.itemasterAverageprice + parseFloat(rdata.data.itemMaster.itemasterAverageprice) * parseFloat(this.salesMargin)
                        ).toFixed(2);
                        let totalCost = (parseFloat(unitPrice) + parseFloat(unitPrice) * parseFloat(this.vat)).toFixed(2);
                        salesquotationItems.at(index).patchValue({
                            salesquotationitemUnitcost: unitPrice,
                            amount: totalCost,
                        });
                    } else {
                        this.isItemAvailable = false;
                        salesquotationItems.at(index).patchValue({
                            salesquotationitemUnitcost: 0.0,
                            amount: 0.0,
                        });
                    }
                });
            const selectedattribute = this.attributeList.find((attr) => attr.attributeId === value);
            salesquotationItems.at(index).patchValue({
                salesitemAttributeId: value ? value : attributeId.value.attributevalueId,
                attributevalueId: attributeId.value.attributevalueId,
                salesquotationitemattributeParentId: selectedattribute,
                salesquotationitemattributeValueId: { attributevalueId: attributeId.value.attributevalueId, attributevalueContent: '' },
            });
        } else {
            // this.isItemAvailable = false;
            const selectedattribute = this.attributeList.find((attr) => attr.attributeId === value);
            salesquotationItems.at(index).patchValue({
                salesitemAttributeId: value ? value : '',
                attributevalueId: attributeId.value.attributevalueId ? attributeId.value.attributevalueId : '',
                salesquotationitemattributeParentId: selectedattribute,
                salesquotationitemattributeValueId: { attributevalueId: attributeId.value.attributevalueId, attributevalueContent: '' },
            });
        }
        this.updateNetAmount();
    }

    onValueChange(eachItem: any, index: number): void {
        const quantity = eachItem.value.salesquotationitemQuantity;
        const unitCost = eachItem.value.salesquotationitemUnitcost;
        const amount = (quantity * unitCost).toFixed(2);
        this.salesquotationItems.at(index).patchValue({
            amount: amount,
        });
        this.updateNetAmount();
    }

    removeSalesRow(item: any, index: number): void {
        if (item.value.salesquotationitemId != '') {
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
                    if (this.salesquotationItems.length > 1) {
                        if (item.value.salesquotationitemId) {
                            let index = this.finalquotationItems.findIndex((eachitem) => eachitem.salesquotationitemId == item.value.salesquotationitemId);
                            this.finalquotationItems[index].salesquotationitemdeleteFlag = true;
                        }
                        this.salesquotationItems.removeAt(index);
                        this.updateNetAmount();
                    }
                }
            });
        } else {
            if (this.salesquotationItems.length > 1) {
                this.salesquotationItems.removeAt(index);
                this.updateNetAmount();
            }
        }
    }

    getSubTotal(item: any): number {
        const quantity = item.get('salesquotationitemQuantity')?.value || 0;
        const unitCost = item.get('salesquotationitemUnitcost')?.value || 0;
        const subTotal = quantity * unitCost;
        return parseFloat(subTotal.toFixed(2));
    }

    updateNetAmount() {
        const totalAmount = this.salesquotationItems.controls.reduce((acc, control) => {
            const amount = control.get('salesquotationitemUnitcost')?.value;
            const quantity = control.get('salesquotationitemQuantity')?.value;
            return acc + (Number(amount) * Number(quantity) || 0);
        }, 0);
        const discount = parseFloat(this.SalesQuotationForm.get('salesquotationDiscount')?.value) || 0;
        const vat = (totalAmount * parseFloat(this.vat)).toFixed(2);
        const netAmount = (totalAmount - discount + parseFloat(vat)).toFixed(2);
        this.SalesQuotationForm.get('salesquotationTotal')?.setValue(Number(totalAmount).toFixed(2), { emitEvent: false });
        this.SalesQuotationForm.get('salesquotationVAT')?.setValue(vat, { emitEvent: false });
        this.SalesQuotationForm.get('salesquotationAmount')?.setValue(netAmount, { emitEvent: false });
    }

    toggleCheckbox(controlName: string, event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.SalesQuotationForm.patchValue({
            [controlName]: isChecked,
        });
    }

    isAdvanceModalopen() {
        this.service.payment_method_list_Sales().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.paymentMethodsList = rData.data;
            }
        });
        this.ReceiptPaymentMethodModal.open();
    }
    createSalesQuotationFinalize(event: any) {
        if (!this.isItemAvailable) {
            this.unmappedItems.clear();
            // this.unmappedspareList = this.SalesQuotationForm.get('salesquotationItems')?.value?.filter(
            //   (item: any) => item?.isItemAvailable === false
            // ) || [];
            this.SalesQuotationForm.get('salesquotationItems')?.value.map((item: any) => {
                if (item?.isItemAvailable === false) {
                    this.unmappedItems.push(
                        this.fb.group({
                            salesquotationitempartNumber: item.salesquotationitempartNumber,
                            salesquotationitempartName: item.salesquotationitempartName,
                            salesitemAttributeId: item.salesitemAttributeId,
                            salesquotationitemattributeParentId: item.salesquotationitemattributeParentId,
                            attributevalueId: item.attributevalueId,
                            salesquotationitemattributeValueId: item.salesquotationitemattributeValueId,
                            salesquotationitemBrandId: item.salesquotationitemBrandId,
                            itembrandId: item.itembrandId,
                            unitId: item.unitId,
                            companyId: this.SalesQuotationForm.value.salesquotationCompanyId,
                            salesQuotationItemId: item.salesquotationitemId,
                            branchId: this.SalesQuotationForm.value.salesquotationBranchId,
                            ogItemMaster: null,
                        })
                    );
                }
            });
            this.itemasterService.getExistingItemDetails(this.UnmappedForm.get('unmappedItems')?.value).subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.unmappedspareList = this.unmappedspareList.map((item: any) => {
                        let ogData = rdata.data.filter((eachItem: any) => eachItem.salesQuotationItemId === item.salesquotationitemId);
                        return {
                            ...item,
                            ogItemMaster: ogData ? ogData : null,
                        };
                    });
                    this.ConvertToSalesOrderModal.open();
                } else {
                }
            });
            this.ConvertToSalesOrderModal.open();
        } else {
            this.isSubmitForm = true;
            this.is_btn_active = true;
            if (this.SalesQuotationForm.valid) {
                if (event == 2) {
                    this.createSalesQuotation(2);
                }
            } else {
                this.is_btn_active = true;
                this.logFormValidationErrors(this.SalesQuotationForm);
                this.appService.createToast('Enter Required field', 'error');
            }
        }
    }

    onCategoryChange(categoryId: any, selectedSubCategoryId: any = null) {
        this.subcategoryList = [];
        this.itemasterService.getSubcategoryByCategoryId(categoryId).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.subcategoryList = rData.data;
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'error');
            }
        });
    }

    setItemMapping(item: any) {
        const index = this.UnmappedForm.get('unmappedItems')?.value.findIndex(
            (a: { salesQuotationItemId: any }) => a.salesQuotationItemId == item.salesQuotationItemId
        );
        this.unmappedItems.at(index).patchValue({
            salesquotationitem: item.ogItemMaster.itemMaster.itemasterId,
            salesquotationitemBrandId: item.ogItemMaster.itemMaster.itemasterBrandId,
            salesquotationitemattributeParentId: item.ogItemMaster.itemMaster.itemAttribute[0].itemattributeParentId,
            salesquotationitemattributeValueId: item.ogItemMaster.itemMaster.itemAttribute[0].itemattributeValueId,
            setItem: true,
        });
        this.salesquotationItems.at(index).patchValue({
            salesquotationitem: item.ogItemMaster.itemMaster.itemasterId,
            salesquotationitemBrandId: item.ogItemMaster.itemMaster.itemasterBrandId,
            salesquotationitemattributeParentId: item.ogItemMaster.itemMaster.itemAttribute[0].itemattributeParentId,
            salesquotationitemattributeValueId: item.ogItemMaster.itemMaster.itemAttribute[0].itemattributeValueId,
            salesquotationitempartName: item.ogItemMaster.itemMaster.itemasterName,
            salesquotationitempartNumber: item.ogItemMaster.itemMaster.itemasterNumber,
            salesquotationitemUnitcost: this.salesquotationItems.at(index)?.value.salesquotationitemUnitcost
                ? this.salesquotationItems.at(index).value.salesquotationitemUnitcost
                : 0,
        });
    }

    proceed() {
        const unmappedItems = this.UnmappedForm.get('unmappedItems')?.value || [];
        const allValid = unmappedItems.every((a: { attributevalueId: any; itembrandId: any; salesitemAttributeId: any; salesquotationitempartNumber: any }) =>
            [a.attributevalueId, a.itembrandId, a.salesitemAttributeId, a.salesquotationitempartNumber].every((val) => val !== null && val !== '')
        );
        const index = allValid ? -1 : 0;
        if (index == -1) {
            this.createSalesQuotation(2);
            this.ConvertToSalesOrderModal.close();
        } else {
            this.appService.createToast('Enter Required field', 'error');
        }
    }

    createSalesQuotation(status: any) {
        // this.NewItemDetailsModal.open();
        this.isSubmitForm = true;
        this.is_btn_active = true;
        this.SalesQuotationForm.patchValue({ salesquotationStatus: status });
        if (this.SalesQuotationForm.valid) {
            if (!this.SalesQuotationForm.value.salesquotationCustomer.customerIscredit) {
                const creditControl = this.SalesQuotationForm.get('salesquotationType');
                creditControl?.enable({ emitEvent: false });
                creditControl?.updateValueAndValidity({ emitEvent: false });
                // this.createSalesParams.patchValue({
                //   salesorderType:0
                // });
            }
            if (this.salesquotationId == 0) {
                const totalAmount = this.salesquotationItems.controls.reduce((acc, control) => {
                    if (control.get('salesquotationitem')?.value?.label) {
                        control.get('salesquotationitem')?.setValue(0, { emitEvent: false });
                    }
                    const amount = control.get('salesquotationitemUnitcost')?.value;
                    const quantity = control.get('salesquotationitemQuantity')?.value;
                    return acc + (Number(amount) * Number(quantity) || 0);
                }, 0);
                this.service.sales_quotation_creation(this.SalesQuotationForm.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (status === 0) {
                            this.router.navigate(['/access-module/sales/sales-quotation-list']);
                            this.appService.createToast('Sales Quotation Saved as draft Successfully', 'success');
                        } else {
                            this.is_btn_active = false;
                            const encryptedSalesId = CryptoJS.AES.encrypt(String(rData.data.salesquotationId), environment.secret_key).toString();
                            this.router.navigate(['/access-module/sales/sales-quotation-list/sales-order-create-quotation'], {
                                queryParams: { salesquotationId: encryptedSalesId },
                            });
                            // this.router.navigate(['/access-module/sales/sales-quotation-list']);
                            this.appService.createToast('Sales Quotation Saved and finalize Successfully', 'success');
                        }
                    } else if (rData.statusCode === 1008) {
                        this.is_btn_active = false;
                        this.appService.createToast('Enter Required field', 'error');
                    }
                });
            } else {
                const salesItemsFormArray = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
                const itemsToPush = this.finalquotationItems.filter((item) => item.salesquotationitemdeleteFlag === true);
                itemsToPush.forEach((item) => {
                    const salesItemFormGroup = this.fb.group({
                        salesquotationitemId: item.salesquotationitemId,
                        salesquotationitem: item.salesquotationitem,
                        salesquotationitempartNumber: item.salesquotationitempartNumber,
                        salesquotationitempartName: item.salesquotationitempartName,
                        salesquotationitempartDescription: item.salesquotationitempartDescription,
                        salesquotationitemQuantity: item.salesquotationitemQuantity,
                        salesquotationitemAvailabilityId: item.salesquotationitemAvailabilityId,
                        itemavailId: item.itemavailId,
                        salesquotationitemUnitcost: item.salesquotationitemUnitcost,
                        salesitemAttributeId: item.salesitemAttributeId,
                        salesquotationitemattributeParentId: item.salesquotationitemattributeParentId,
                        attributevalueId: item.attributevalueId,
                        salesquotationitemattributeValueId: item.salesquotationitemattributeValueId,
                        salesquotationitemBrandId: item.salesquotationitemBrandId,
                        itembrandId: item.itembrandId,
                        amount: item.amount,
                        itemStock: item.itemStock,
                        salesquotationitemUnit: item.salesquotationitemUnit,
                        salesquotationitemCreatedOn: item.salesquotationitemCreatedOn,
                        salesquotationitemdeleteFlag: item.salesquotationitemdeleteFlag,
                    });
                    salesItemsFormArray.push(salesItemFormGroup);
                });
                this.service.sales_quotation_updation(this.SalesQuotationForm.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (status === 0) {
                            this.router.navigate(['/access-module/sales/sales-quotation-list']);
                            this.appService.createToast('Sales Quotation Saved as draft Successfully', 'success');
                        } else {
                            const encryptedSalesId = CryptoJS.AES.encrypt(String(rData.data.salesquotationId), environment.secret_key).toString();
                            this.router.navigate(['/access-module/sales/sales-quotation-list/sales-order-create-quotation'], {
                                queryParams: { salesquotationId: encryptedSalesId },
                            });
                            // this.router.navigate(['/access-module/sales/sales-quotation-list']);
                            this.appService.createToast('Sales Quotation Saved and finalize Successfully', 'success');
                        }
                    } else if (rData.statusCode === 1008) {
                        this.appService.createToast('Enter Required field', 'error');
                    }
                });
            }
        } else {
            this.is_btn_active = false;
            this.logFormValidationErrors(this.SalesQuotationForm);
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

    onItemBrandChange($event: any, index: number) {
        this.unmappedItems.at(index).patchValue({
            itembrandId: $event,
        });
    }

    onItemTypeChange(attribute: any, $event: any, index: number) {
        this.unmappedItems.at(index).patchValue({
            salesitemAttributeId: attribute.attributeId,
            attributevalueId: $event,
        });
    }

    onItemUnitChange($event: any, index: number) {
        this.unmappedItems.at(index).patchValue({
            unitId: $event,
        });
    }

    searchSpares(item: any, index: number) {
        if (
            [item.attributevalueId, item.itembrandId, item.salesitemAttributeId, item.salesquotationitempartNumber].every(
                (val) => val !== null && val !== '' && val !== undefined
            )
        ) {
            this.itemasterService.getItemDetailsByCriteria(item).subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    // let ogData = rdata.data.filter((eachItem: any) => eachItem.salesQuotationItemId === item.salesquotationitemId);
                    this.unmappedItems.at(index).patchValue({
                        ogItemMaster: rdata.data ? rdata.data : null,
                    });
                } else {
                }
            });
        } else {
            this.appService.createToast('Enter Required field', 'error');
        }
    }

    printView(): void {
        this.isPrint = true;
        const printSettings = {
            companyId: this.SalesQuotationForm.value.salesquotationCompanyId,
            orderId: this.salesquotationId,
            printType: 0,
            isitemNumberFlag: this.SalesQuotationForm.value.isItemNumberAllowed,
            isRemoveSpecialCharaAllowed: this.SalesQuotationForm.value.isRemoveSpecialCharaAllowed,
            isitemTypeFlag: this.SalesQuotationForm.value.isItemTypeAllowed,
            isbrandFlag: this.SalesQuotationForm.value.isBrandAllowed,
        };
        this.service.salesQuotationPrint(printSettings).subscribe((response: any) => {
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = this.SalesQuotationForm.value.salesquotationNumber.toUpperCase();
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                this.isPrint = false;
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
            }
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        });
    }

    downloadView(): void {
        this.isDownload = true;
        const printSettings = {
            companyId: this.SalesQuotationForm.value.salesquotationCompanyId,
            orderId: this.salesquotationId,
            printType: 1,
            isitemNumberFlag: this.SalesQuotationForm.value.isItemNumberAllowed,
            isRemoveSpecialCharaAllowed: this.SalesQuotationForm.value.isRemoveSpecialCharaAllowed,
            isitemTypeFlag: this.SalesQuotationForm.value.isItemTypeAllowed,
            isbrandFlag: this.SalesQuotationForm.value.isBrandAllowed,
        };
        this.service.salesQuotationPrint(printSettings).subscribe((blob) => {
            this.isDownload = false;
            const fileName = this.SalesQuotationForm.value.salesquotationNumber.toUpperCase();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    }

    onAvailabilityChange(availId: any, index: any) {
        const selectedAvailId = this.allSalesAvailabilityList.find((data: { salesAvailabilityId: any }) => data.salesAvailabilityId === availId);
        const salesquotationItems = this.SalesQuotationForm.get('salesquotationItems') as FormArray;
        if (availId) {
            salesquotationItems.at(index).patchValue({
                itemavailId: availId,
                salesquotationitemAvailabilityId: selectedAvailId,
            });
        } else {
            salesquotationItems.at(index).patchValue({
                itemavailId: '',
                salesquotationitemAvailabilityId: null,
            });
        }
    }

    performaView(): void {
        this.isPrint = true;
        const printSettings = {
            orderId: this.salesquotationId,
            printType: 1,
        };
        this.service.saleQuotationPerformaInvoicePrint(printSettings).subscribe((blob) => {
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                this.isPrint = false;
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
            }
        });
    }

    getAllEmailTemplateList() {
        this.service
            .getAllEmailTemplate({ emailTempSourceType: 2, companyId: this.SalesQuotationForm.value.salesquotationCompanyId })
            .subscribe((rData: any) => {
                if (rData.data && rData.data.length > 0) {
                    this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 2);
                }
            });
    }

    navigatetoEmail() {
        if (this.templateList.length != 0) {
            if (!this.companySmtpHost || !this.companySmtpPort) {
                this.appService.createToast("Please fill all the Company's SMTP details before proceeding to mail.", 'error');
            } else {
                if (!this.salesquotationId) {
                    console.error('Error: salesquotationId is undefined or null.');
                }
                try {
                    const encryptedsalesquotationId = CryptoJS.AES.encrypt(String(this.salesquotationId), environment.secret_key).toString();
                    this.router.navigate(['/access-module/sales/email-quote'], {
                        queryParams: { salesquotationId: encryptedsalesquotationId },
                    });
                } catch (error) {
                    console.error('Encryption error:', error);
                    this.appService.createToast('Encryption failed.', 'error');
                }
            }
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'No Email Templates',
                text: 'No email templates are available for quote emails. Please define at least one before proceeding.',
                confirmButtonText: 'OK',
                padding: '2em',
                customClass: { popup: 'sweet-alert-popup' },
            });
        }
    }

    onChangeReceiver(event: any) {
        this.paymentForm.patchValue({
            paymentReceivedBy: event,
            advanceCreatedBy: event.userId,
        });
    }

    onBankChange(data: any) {
        this.paymentForm.patchValue({
            paymentBank: data,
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

    closeModal() {
        this.ReceiptPaymentMethodModal.close();
    }
    onSubmit() {
        this.isload = true;
        console.log('-----------input-------->', this.paymentForm.value);
        // this.service.saveCustomerAdvance(this.paymentForm.value).subscribe((rData: any) => {
        //     if (rData.status === 'Success') {
        //         this.appService.createToast('Customer advance added Successfully', 'success');
        //         this.ReceiptPaymentMethodModal.close();
        //         // this.selectedCustomerId = 0;
        //         this.createSalesQuotationFinalize(2);
        //         this.paymentForm.reset();
        //     }
        // });
    }
}
