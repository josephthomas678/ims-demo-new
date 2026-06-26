import { _isNumberValue } from '@angular/cdk/coercion';
import { ChangeDetectorRef, Component, ElementRef, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ModalComponent } from 'angular-custom-modal';
import { firstValueFrom, map, Subject, debounceTime, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
interface ClassInfo {
  icon: string;
  label: string;
  color: string;
}
@Component({
    selector: 'app-purchaseorder-create',
    templateUrl: './purchaseorder-create.component.html',
    styleUrls: ['./purchaseorder-create.component.css'],
})


export class PurchaseorderCreateComponent implements OnInit {
    @ViewChild('PurchasePreviousHistoryModal') PurchasePreviousHistoryModal!: ModalComponent;
    @ViewChild('PreviousHistoryModal') PreviousHistoryModal!: ModalComponent;
    @ViewChild('PartSearchModal') PartSearchModal!: ModalComponent;
    @ViewChild('NewItemAddModal') NewItemAddModal!: ModalComponent;
    @ViewChild('EditItemAddModal') EditItemAddModal!: ModalComponent;
    @ViewChildren('salesItemSelect') salesItemSelects!: QueryList<NgSelectComponent>;
    @ViewChildren('nextField') nextFields!: QueryList<NgSelectComponent>;
    @ViewChild('superseded') supersededInput!: ElementRef<HTMLInputElement>;
    createPurchaseParams!: FormGroup;
    form!: FormGroup;
    isSubmitForm = false;
    isSubmitItemForm = false;
    selectedItem: any;
    isAdding: boolean = false;
    isValid: boolean = false;
    supplierList: any[] = [];
    purchaseTypes: any[] = [];
    companyList: any[] = [];
    branchList: any[] = [];
    customerList: any[] = [];
    itemList: any[] = [];
    attributeList: any[] = [];
    pricestandardData: any;
    userList: any[] = [];
    purchaseAttachmentUrls: string[] = [];
    savedPurchaseItems: any[] = [];
    maxDate!: string;
    purchaseAttachmentUrl: string | ArrayBuffer | null = '/assets/images/po_attachment.png';
    showPrint: boolean = false;
    hasFiles = false;
    previousValues: { [key: number]: string } = {};
    is_btn_active: boolean = false;
    purchaseId!: any;
    purchaseSupplierContact: string = '';
    purchaseSupplierEmail: string = '';
    purchaseSupplierCreditPeriod: string = '';
    supplierIscreditallowed: boolean = false;
    purchaseSupplierCredit: string = '';
    supplierCreditLimit: any = '';
    supplierCreditLReached: any = '';
    isAdminApproval: boolean = false;
    brandList: any[] = [];
    ItemattributeList: any[] = [];
    vat: string = '0';
    purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
    averagePrice = 0.0;
    partnumber: string = '';
    brandname: string = '';
    typename: string = '';
    search: string = '';
    tab: string = 'purchase';
    minDate!: string;
    finalpurchaseItems: any[] = [];
    isPurchaseOrderReadOnly: boolean = false;
    isLoading: boolean = true;
    isHistoryLoading: boolean = true;
    presentStock = 0;
    newStock = 0;
    presentAvgcost = 0.0;
    newAvgcost = 0.0;
    presentRSP = 0.0;
    newRSP = '0.0';
    salesMargin: any = '0';
    salesMarginData: any = [];
    itembrandList: any = [];
    unitList: any[] = [];
    categoryList: any[] = [];
    subcategoryList: any[] = [];
    selectedItems: any[] = [];
    showMenu = false;
    itemPartNumber: any;
    itemMasterParams!: FormGroup;
    itemMasterEditParams!: FormGroup;
    attributeMappingList: any[] = [];
    temp_attributeList: any[] = [];
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    poStatus: number = 0;
    searchSubject = new Subject<string>();
    searchPartNumber = new Subject<string>();
    isFirstLoad = true;
    printSubmit: boolean = false;
    changeDetectorRef: any;
    companySmtpHost: string = '';
    companySmtpPort: string = '';
    templateList: any[] = [];
    submitAction: 'create' | 'update' | 'draft-create' | 'draft-update' = 'create';
    selectedIndex: number = 0;
    testtableData: any[] = [];
    itempartnumber: any;
    selectedRowIndex: number = 0;
    poHistory: boolean = false;
    totalRowsPO: number = 0;
    totalRowsSO: number = 0;
    saleMargin: string = '0';
    purchaseTotal: any;
    salesTotal: any;
    selectedItemWrapper: any;
    purchasePagination = { page: 1, size: 10 };
    salesPagination = { page: 1, size: 10 };

    filteredParams = {
        page: 1,
        size: 10,
    };

    purchaseHistorycols: any[] = [
        { field: 'costsheetNumber', title: 'Cost-Sheet No' },
        { field: 'supplierName', title: 'Vendor Name' },
        { field: 'referenceNo', title: 'Reference No.' },
        { field: 'costsheetUpdatedOn', title: 'Stock Date' },
        { field: 'Qty', title: 'Qty', headerClass: 'rightHead', sort: false },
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
        private service: PostAuthService,
        public itemasterService: ItemMasterService,
        private appService: AppService,
        private router: Router,
        private route: ActivatedRoute,
        private cd: ChangeDetectorRef
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        this.createPurchaseParams = this.fb.group({
            purchaseorderId: [''],
            purchaseSupplierId: ['', [Validators.required]],
            purchaseorderSupplier: [Object],
            purchaseorderNumber: [''],
            purchaseorRejectReason: [''],
            purchaseSupplierContact: [''],
            purchaseSupplierEmail: [''],
            purchaseSupplierCreditAllowed: [''],
            purchaseSupplierCreditPeriod: [''],
            purchaseSupplierAddress: [''],
            purchaseCompanyId: ['', [Validators.required]],
            purchaseorderCompany: [Object],
            purchaseorderCurrency: [],
            purchaseBranchId: ['', [Validators.required]],
            purchaseorderBranch: [Object],
            purchaseorderNote: [''],
            purchasecreatedUser: [''],
            purchaseorderStatus: [0],
            purchaseorderCreatedOn: [''],
            purchaseorderdeliveryDate: [new Date().toISOString().split('T')[0], [Validators.required]],
            purchaseorderdeliveryAddress: ['', [Validators.required]],
            purchaseorderReference: [''],
            purchaseorderDate: [new Date().toISOString().split('T')[0]],
            purchaseorderTypeId: ['', [Validators.required]],
            purchaseorderType: [Object],
            purchaseorderTransactionType: [''],
            purchaseItems: this.fb.array([]),
            purchaseAttachments: [''],
            purchaseorderTotal: ['0.00'],
            purchaseorderDiscount: ['0.00'],
            purchaseorderVAT: ['0.00'],
            purchaseNetAmount: ['0.00'],
            purchaseAdvanceAmount: ['0.00'],
            purchaseorderCustomer: [Object],
            purchaseorderCustomerId: [''],
            purchaseorderSalesmanId: [''],
            purchaseorderSalesman: [Object],
            isItemNumberAllowed: [false],
            isBrandAllowed: [false],
            isItemTypeAllowed: [false],
            isPriceAllowed: [false],
            isCustomer: [false],
            isSalesman: [false],
            isWIPNumber: [false],
            isAdvancerequired: [false],
            customerId: [null],
            advancePercentage: [''],
            purchaseorderWIP: [''],
            supplierIscreditallowed: [false],
            purchaseNetAmountView: ['0.00'],
            purchaseorderDiscountView: ['0.00'],
            purchaseAdvanceAmountView: ['0.00'],
            purchaseorderVATView: ['0.00'],
            purchaseorderTotalView: ['0.00'],
            purchaseorderRoundoff: ['0.00'],
            finalNetAmountView: ['0.00'],
        });
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.getDatasForPurchase(this.selectedCompanyId);
            let branches = JSON.parse(atob(atob(localStorage.getItem('userBranches') || '')));
            this.onCompanyChange(this.selectedCompanyId);
            this.createPurchaseParams.patchValue({
                purchaseCompanyId: this.selectedCompanyId,
                purchaseorderCompany: branches[0]?.userBranchMasterId?.branchCompany,
            });
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.getDatasForPurchase(this.selectedCompanyId);
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.createPurchaseParams.patchValue({ purchaseCompanyId: this.selectedCompanyId.toString() });
            this.onCompanyChange(this.selectedCompanyId);
        } else {
            this.getDatasForPurchase(-1);
        }
    }

    ngOnInit(): void {
        this.onChanges();
        const today = new Date();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
        this.route.queryParams.subscribe((params) => {
            this.purchaseId = Number(atob(atob(params['param'])));
        });
        this.getAllEmailTemplateList();
        if (this.purchaseId != 0) {
            this.getPurchaseDetailsById();
        } else {
            this.purchaseId = '';
            this.isFirstLoad = true;
            this.createPurchaseRow();
            this.addPurchaseRow();
            this.isLoading = false;
        }
        this.createPurchaseParams.get('purchaseorderDate')?.valueChanges.subscribe((date) => {
            this.updateDeliveryDate();
        });
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getUniqueItemMasterListByBranchId({
                        companyId: this.createPurchaseParams.value.purchaseCompanyId,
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
                            itemasterNameView: this.capitalize(item.itemasterNumber) + '-' + this.capitalize(item.itemasterName),
                        };
                    });
                }
            });
        this.searchPartNumber
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getSupersededItemDetailsbyPartnumber({
                        companyId: this.createPurchaseParams.value.purchaseCompanyId,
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
    }

    onMouseWheel(event: WheelEvent): void {
        (event.target as HTMLInputElement).blur();
        event.preventDefault();
    }

    toggleMenu(): void {
        this.showMenu = !this.showMenu;
    }

    toggleCheckbox(controlName: string, event: Event): void {
        const isChecked = (event.target as HTMLInputElement).checked;
        this.createPurchaseParams.patchValue({
            [controlName]: isChecked,
        });
    }

    printView(): void {
        this.showMenu = false;
        this.printSubmit = true;
        const printSettings = {
            companyId: this.createPurchaseParams.value.purchaseCompanyId,
            orderId: this.purchaseId,
            printType: 0,
            isitemNumberFlag: this.createPurchaseParams.value.isItemNumberAllowed,
            isbrandFlag: this.createPurchaseParams.value.isBrandAllowed,
            isitemTypeFlag: this.createPurchaseParams.value.isItemTypeAllowed,
            isPriceFlag: this.createPurchaseParams.value.isPriceAllowed,
        };
        this.service.purchaseOrderPrintNew(printSettings).subscribe((response: any) => {
            this.printSubmit = false;
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = this.createPurchaseParams.value.purchaseorderNumber
                ? `${this.createPurchaseParams.value.purchaseorderNumber.toUpperCase()}.pdf`
                : `${this.createPurchaseParams.value.purchaseorderNumber.toUpperCase()}.pdf`;
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                this.printSubmit = false;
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
    };

    pdfView(): void {
        this.showMenu = false;
        this.printSubmit = true;
        const printSettings = {
            companyId: this.createPurchaseParams.value.purchaseCompanyId,
            orderId: this.purchaseId,
            printType: 1,
            isitemNumberFlag: this.createPurchaseParams.value.isItemNumberAllowed,
            isbrandFlag: this.createPurchaseParams.value.isBrandAllowed,
            isitemTypeFlag: this.createPurchaseParams.value.isItemTypeAllowed,
            isPriceFlag: this.createPurchaseParams.value.isPriceAllowed,
        };
        this.service.purchaseOrderPrintNew(printSettings).subscribe((response: any) => {
            this.printSubmit = false;
            const blob = response.body || response;
            const contentDisposition = response.headers?.get('Content-Disposition') || '';
            let fileName = this.createPurchaseParams.value.purchaseorderNumber
                ? `${this.createPurchaseParams.value.purchaseorderNumber.toUpperCase()}.pdf`
                : `${this.createPurchaseParams.value.purchaseorderNumber.toUpperCase()}.pdf`;
            const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
            if (fileNameMatch && fileNameMatch[1]) {
                fileName = fileNameMatch[1];
            }
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                this.printSubmit = false;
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
    };

    convertToCamelCase(event: any) {
        const inputValue = event.target.value;
        const camelCaseValue = this.toCamelCase(inputValue);
        this.itemMasterParams.controls['itemasterName'].setValue(camelCaseValue, { emitEvent: false });
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    addNewItem() {
        if (this.isAdding) return;
        this.isAdding = true;
        this.service.getItemUnitsByCompanyId({ companyId: this.createPurchaseParams.value.purchaseCompanyId }).subscribe((rData) => {
            this.unitList = rData.data;
        });
        this.service.itemCategoryListByCompanyId({ companyId: this.createPurchaseParams.value.purchaseCompanyId }).subscribe((rData) => {
            this.categoryList = rData.data;
        });
        this.itemMasterParams = this.fb.group({
            itemasterId: [''],
            iteminventoryId: [''],
            itemasterNumber: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            itemasterName: ['', [Validators.required, Validators.maxLength(90), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
            itemasterNameView: [''],
            itemasterBaseCost: ['0', [Validators.maxLength(10), Validators.pattern('[0-9]+')]],
            itemasterBarcode: [''],
            itemasterBrandId: [Object],
            itemBrandId: ['', [Validators.required]],
            itemasterBaseprice: ['0.00', [Validators.min(0)]],
            itemasterCategoryId: [Object],
            itemcategoryId: [''],
            itemasterSubCategoryId: [Object],
            itemSubCategoryId: [''],
            itemType: [Object],
            itemTypeId: [''],
            itemasterSKU: [''],
            itemVariants: this.fb.array([]),
            itemasterUnitId: [Object],
            itemasterCompany: [Object, [Validators.required]],
            companyId: [''],
            itemUnitId: ['', [Validators.required]],
            itemColor: [''],
            iteminventoryMinMargin: [''],
            iteminventoryMinStock: ['1'],
            itemasterDescription: ['', [Validators.maxLength(230)]],
            iteminventoryImageUrl: [null],
            itemdeleteFlag: [false],
            itemInventoryDetails: [Object],
            itemAttribute: [Object],
            iteminventoryImgFile: [null],
        });
        this.NewItemAddModal.open();
        setTimeout(() => {
            this.isAdding = false;
        }, 1);
    }

    onItemBrandChange($event: any) {
        const selectedbrand = this.itembrandList.find((brand: { brandId: any }) => brand.brandId === $event);
        this.itemMasterParams.patchValue({ itemasterCompany: this.createPurchaseParams.value.purchaseorderCompany, itemasterBrandId: selectedbrand });
        // let inventoryDetails = [{
        //   iteminventoryBrandId: selectedbrand,
        //   iteminventoryTypeId: this.itemMasterParams.value.itemType,
        //   iteminventoryCost: "", itemSellingprice: "",
        //   iteminventoryMinMargin: this.itemMasterParams.value.iteminventoryMinMargin,
        //   iteminventoryMinStock: this.itemMasterParams.value.iteminventoryMinStock,
        //   iteminventoryDescription: this.itemMasterParams.value.itemasterDescription,
        //   iteminventoryImgFile: this.itemMasterParams.value.iteminventoryImgFile,
        //   itembranchInventoryId: this.createPurchaseParams.value.purchaseorderBranch
        // }]
    }

    onUnitChange($event: any) {
        const selectedunit = this.unitList.find((unit) => unit.unitID === $event);
        this.itemMasterParams.patchValue({ itemasterUnitId: selectedunit });
    }

    onCategoryChange(categoryId: any, selectedSubCategoryId: any = null) {
        const selectedCategory = this.categoryList.find((cat) => cat.categoryId === categoryId);
        this.itemMasterParams.patchValue({ itemasterCategoryId: selectedCategory });
        this.subcategoryList = [];
        this.itemMasterParams.patchValue({ itemSubCategoryId: null });
        this.itemasterService.getSubcategoryByCategoryId(categoryId).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.subcategoryList = rData.data;
                if (selectedSubCategoryId) {
                    this.itemMasterParams.patchValue({ itemSubCategoryId: selectedSubCategoryId.subCategoryId });
                }
            } else {
                this.appService.createToast('Some Error Occurred, Contact Support', 'error');
            }
        });
    }

    onSubCategoryChange($event: any) {
        const selectedsubCategory = this.subcategoryList.find((subcat) => subcat.subCategoryId === $event);
        this.itemMasterParams.patchValue({ itemasterSubCategoryId: selectedsubCategory });
    }

    checkForNegativeValue(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (parseFloat(input.value) < 0) {
            input.value = '0.00';
        }
        const decimalMatch = input.value.match(/^\d*(\.\d{0,2})?/);
        if (decimalMatch) {
            input.value = decimalMatch[0];
        }
        if (input.value.length > 20) {
            input.value = input.value.slice(0, 20);
        }
        this.itemMasterParams.controls['itemasterBaseprice'].setValue(input.value);
    }

    OnChange($event: any, index: number) {
        this.attributeList[index].valueId = $event;
    }

    OnValueChange(attributevalueContent: any, index: number) {
        this.attributeList[index].attributeValueItems.push({ attributevalueId: '0', attributevalueContent: attributevalueContent });
    }

    isValidSelect(attribute: any, index: number): boolean {
        if (attribute.attributeType === '13') {
            return attribute.attributevalueId !== undefined && attribute.attributevalueId !== '';
        } else if (attribute.attributeType === '14') {
            return this.selectedItems[index]?.length > 0;
        }
        return true;
    }

    validateAttributes(): boolean {
        return this.attributeList.every((attribute, index) => {
            if (!attribute.attributeIsmandatory) return true;
            if (['1', '2'].includes(attribute.attributeType)) {
                return this.isValidInput(attribute);
            }
            if (['13', '14'].includes(attribute.attributeType)) {
                return this.isValidSelect(attribute, index);
            }
            return true;
        });
    }

    validateAttributerArray(attributes: any) {
        const filteredAttributes = attributes.filter(
            (attribute: { valueId: number; attributeIsmandatory: any; attributevalueContent: string; attributeType: string; attributevalueId: any[] }) => {
                if (!attribute.attributeIsmandatory && attribute.attributeType != '13' && attribute.attributevalueContent === '') {
                    return false;
                }
                if (
                    !attribute.attributeIsmandatory &&
                    attribute.attributeType === '13' &&
                    attribute.attributevalueContent === '' &&
                    (attribute.attributevalueId === null || attribute.valueId === 0)
                ) {
                    return false;
                }
                return true;
            }
        );
        this.temp_attributeList = filteredAttributes;
    }

    getCombinations(arrays: any) {
        let results: any[] = [[]];
        for (const array of arrays) {
            let temp: any[] = [];
            for (const result of results) {
                for (const value of Array.isArray(array) ? array : [array]) {
                    temp.push([...result, value]);
                }
            }
            results = temp;
        }
        return results;
    }

    modifyPayload(payload: any) {
        let attributeCombinations: any[] = [];
        let basePayload = { ...payload };
        let attributes = payload.itemAttribute.map((attr: { itemattributeValueId: any }) => attr.itemattributeValueId);
        let combinations = this.getCombinations(attributes);
        combinations.forEach((combination) => {
            let newPayload = { ...basePayload };
            newPayload.itemAttribute = newPayload.itemAttribute.map((attr: any, index: number) => ({
                ...attr,
                itemattributeValueId: combination[index],
            }));
            attributeCombinations.push(newPayload);
        });
        return attributeCombinations;
    }

    createItemMaster(): void {
        this.isSubmitItemForm = true;
        this.is_btn_active = true;
        if (this.itemMasterParams.valid && this.validateAttributes()) {
            this.attributeMappingList = [];
            this.validateAttributerArray(this.attributeList);
            this.temp_attributeList.forEach((element, index) => {
                if (element.attributeType !== '14') {
                    this.attributeMappingList.push({
                        itemattributeId: element.itemattributeId,
                        itemattributeMasterId: null,
                        itemattributeParentId: { attributeId: element.attributeId },
                        itemattributeValueId: {
                            attributevalueId: element.valueId,
                            attributevalueContent: element.attributevalueContent,
                        },
                    });
                } else {
                    this.attributeMappingList.push({
                        itemattributeId: element.itemattributeId,
                        itemattributeMasterId: null,
                        itemattributeParentId: { attributeId: element.attributeId },
                        itemattributeValueId: this.selectedItems[index],
                    });
                }
            });
            this.itemMasterParams.patchValue({
                itemAttribute: this.attributeMappingList,
                itemasterNumber: this.toUpperCase(this.itemMasterParams.value.itemasterNumber),
            });
            if (this.selectedItems.length === 0) {
                this.itemasterService.saveItemMasterNew(this.itemMasterParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        let itemDetails = {
                            itemasterId: rData.data.itemasterId,
                            itemasterUnitId: this.itemMasterParams.value.itemasterUnitId,
                            itemasterNumber: this.toUpperCase(this.itemMasterParams.value.itemasterNumber),
                            purchaseitemName: this.toUpperCase(this.itemMasterParams.value.itemasterName),
                            itemasterName: this.toUpperCase(this.itemMasterParams.value.itemasterName),
                            unitName: ' (' + this.capitalize(this.itemMasterParams.value.itemasterUnitId.unitName) + ')',
                            itemUnitId: this.itemMasterParams.value.itemasterUnitId.unitID,
                            itemasterNameView:
                                this.capitalize(this.itemMasterParams.value.itemasterNumber) + '-' + this.capitalize(this.itemMasterParams.value.itemasterName),
                        };
                        this.itemList.push(itemDetails);
                        this.itemMasterParams.patchValue({ itemasterId: rData.data.itemasterId });
                        this.purchaseItems.push(this.createnewItemPurchaseRow(this.itemMasterParams.value));
                        const index = this.purchaseItems.length;
                        this.purchaseItems.at(index - 1).patchValue({
                            purchaseitembrand: this.itemMasterParams.value.itemasterBrandId.brandId,
                            purchaseitemValueId: this.itemMasterParams.value.itemattributeValueId,
                            purchaseorderitemId: this.itemMasterParams.value,
                            purchaseorderitem: this.itemMasterParams.value.itemasterId,
                        });
                        this.appService.createToast('New Item added Successfully!!', 'success');
                        this.onBrandChange(this.itemMasterParams.value.itemasterBrandId.brandId, index - 1, this.itemMasterParams.value.itemasterId);
                        this.processSalesItem(this.itemMasterParams.value, index - 1, false);
                        this.setattributeValueId(
                            this.itemMasterParams.value.itemAttribute[0].itemattributeValueId.attributevalueId,
                            index - 1,
                            this.itemMasterParams.value.itemasterNumber,
                            this.itemMasterParams.value.itemasterBrandId.brandId
                        );
                        this.onCostChange(this.purchaseItems.at(index - 1), index - 1);
                        this.NewItemAddModal.close();
                        this.is_btn_active = false;
                    } else if (rData.status === 'Duplicate') {
                        this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
                        this.isSubmitForm = false;
                        this.is_btn_active = false;
                    }
                });
            } else {
                let inputArray = this.modifyPayload(this.itemMasterParams.value);
                if (inputArray) {
                    this.itemasterService.saveItemMasterListNew(inputArray).subscribe((rData: any) => {
                        if (rData.status === 'Success') {
                            this.appService.createToast('New Item added Successfully!!', 'success');
                            this.router.navigate(['/access-module/inventory/item-master-list-new']);
                        } else if (rData.status === 'Duplicate') {
                            this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
                        }
                    });
                }
            }
        } else {
            this.is_btn_active = false;
            this.isSubmitItemForm = false;
            this.logFormValidationErrors(this.itemMasterParams);
            this.appService.createToast('Please select the required fields!!', 'warning');
        }
    }

    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.itembrandList = rData.data.brandDetails;
                this.attributeList = rData.data.attributeList;
                this.supplierList = rData.data.splrDetails;
                this.purchaseTypes = rData.data.purchaseTypes;
                this.pricestandardData = rData.data.pricestandardData;
                this.salesMarginData = rData.data.marginList;
                if (companyId == -1) {
                    this.companyList = rData.data.orgDetail.organisationCompanys;
                    this.companySmtpHost = rData.data.orgDetail?.organisationCompanys[0].companySmtpHost;
                    this.companySmtpPort = rData.data.orgDetail?.organisationCompanys[0].companySmtpPort;
                } else if (rData.data.orgDetail) {
                    this.companyList = rData.data.orgDetail.organisationCompanys;
                    this.companySmtpHost = rData.data.orgDetail?.organisationCompanys[0].companySmtpHost;
                    this.companySmtpPort = rData.data.orgDetail?.organisationCompanys[0].companySmtpPort;
                }
                this.userList = rData.data.userList;
                if (rData.data.settingsData.settingsPoApproval != 1) {
                    this.isAdminApproval = true;
                    // this.salesMargin = rData.data.settingsData.settingsSalesMargin !== null ? rData.data.settingsData.settingsSalesMargin / 100 : 0;
                } else {
                    this.isAdminApproval = false;
                }
                if (this.userRoleLevel == 5 && this.purchaseId == 0) {
                    this.createPurchaseParams.patchValue({ purchaseCompanyId: this.selectedCompanyId });
                    // this.onCompanyChange(this.selectedCompanyId);
                } else {
                    // this.onCompanyChange(this.selectedCompanyId);
                }
            }
        });
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    preventInvalidQuanity(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-', '.'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    preventInvalidInputUnit(event: KeyboardEvent) {
        const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
        const isCtrlA = event.ctrlKey && event.key === 'a';
        const isCtrlC = event.ctrlKey && event.key === 'c';
        const isCtrlV = event.ctrlKey && event.key === 'v';
        const isCtrlX = event.ctrlKey && event.key === 'x';
        if (!/^\d$/.test(event.key) && event.key !== '.' && !allowedKeys.includes(event.key) && !isCtrlA && !isCtrlC && !isCtrlV && !isCtrlX) {
            event.preventDefault();
        }
        const input = event.target as HTMLInputElement;
        if (event.key === '.' && input.value.includes('.')) {
            event.preventDefault();
        }
    }

    sanitizeInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        input.value = input.value.replace(/[^0-9.]/g, '');
        const parts = input.value.split('.');
        if (parts.length > 2) {
            input.value = parts[0] + '.' + parts.slice(1).join('');
        }
    }

    blockNonNumericPaste(event: ClipboardEvent): void {
        const pasteData = event.clipboardData?.getData('text') || '';
        if (!/^\d*\.?\d*$/.test(pasteData)) {
            event.preventDefault();
        }
    }

    handleInput(event: KeyboardEvent | Event): void {
        const inputElement = event.target as HTMLInputElement;
        if (event instanceof KeyboardEvent) {
            const allowedKeys = ['Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'];
            const inputChar = event.key;
            if (allowedKeys.includes(inputChar) || (event.ctrlKey && ['a', 'c', 'v', 'x'].includes(inputChar.toLowerCase()))) {
                return;
            }
            if (!/^[0-9.]$/.test(inputChar) || (inputChar === '.' && inputElement.value.includes('.'))) {
                event.preventDefault();
            }
        }
        if (event instanceof Event) {
            let value = inputElement.value;
            const regex = /^\d+(\.\d{0,2})?$/;
            if (!regex.test(value)) {
                value = value.replace(/[^0-9.]/g, '');
                const decimalIndex = value.indexOf('.');
                if (decimalIndex >= 0) {
                    value = value.substring(0, decimalIndex + 3);
                }
                inputElement.value = value;
            }
        }
    }

    updateDeliveryDate(): void {
        const purchaseorderDate = new Date(this.createPurchaseParams.get('purchaseorderDate')?.value);
        const typeData = this.purchaseTypes.find((type: any) => type.purchaseTypeId === this.createPurchaseParams.get('purchaseorderTypeId')?.value);
        if (purchaseorderDate && typeData) {
            const deliveryDate = new Date(purchaseorderDate.setDate(purchaseorderDate.getDate() + parseInt(typeData.purchaseTypeEstimatedDays || '0')));
            const formattedDate = deliveryDate.toISOString().split('T')[0];
            this.createPurchaseParams.patchValue({
                purchaseorderdeliveryDate: formattedDate,
            });
        }
    }

    formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }

    loadInitialData() {
        this.itemasterService
            .getUniqueItemMasterListByBranchId({ companyId: this.createPurchaseParams.value.purchaseCompanyId, partNumber: '' })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.itemList = rdata.data.map((item: any) => {
                        return {
                            ...item,
                            itemasterId: item.itemasterId,
                            itemasterNumber: this.toUpperCase(item.itemasterNumber),
                            unitName: ' (' + this.capitalize(item.itemasterUnitId.unitName) + ')',
                            itemUnitId: item.itemasterUnitId.unitID,
                            itemasterNameView: this.capitalize(item.itemasterNumber) + '-' + this.capitalize(item.itemasterName),
                        };
                    });
                }
            });
    }

    onCustomerChange($event: any) {
        const selectedCustomer = this.customerList.find((cust) => cust.customerId === $event);
        this.createPurchaseParams.patchValue({ purchaseorderCustomer: selectedCustomer });
    }

    onSalesmanChange($event: any) {
        this.createPurchaseParams.patchValue({ purchaseorderSalesmanId: $event });
    }

    addSalesRowAndFocus(eachItem: any, index: number): void {
        this.onCostChange(eachItem, index);
        this.addPurchaseRow();
        setTimeout(() => {
            const nextInput = document.getElementById(`next-input3-${index + 1}`) as HTMLInputElement;
            if (nextInput) {
                nextInput.focus();
            }
        }, 100);
    }

    async getPurchaseDetailsById() {
        // this.service.getAllPurchaseDetailsById({ purchaseId: this.purchaseId }).subscribe(async (rData: any) => {
        const rData: any = await firstValueFrom(this.service.getAllPurchaseDetailsById({ purchaseId: this.purchaseId }));
        if (rData.status === 'Success') {
            this.showPrint = true;
            this.onCompanyChange(rData.data.purchaseorderCompany.companyId);
            this.purchaseSupplierContact = rData.data.purchaseorderSupplier.supplierContactNumber;
            this.purchaseSupplierEmail = rData.data.purchaseorderSupplier.supplierEmail;
            this.supplierIscreditallowed = rData.data.purchaseorderSupplier.supplierIscreditallowed;
            this.supplierCreditLReached = rData.data.purchaseorderSupplier?.supplierCreditLReached
                ? rData.data.purchaseorderSupplier.supplierCreditLReached
                : '0.00';
            this.supplierCreditLimit = rData.data.purchaseorderSupplier?.supplierCreditLimit
                ? rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2)
                : '0.00';
            if (rData.data.purchaseorderSupplier?.supplierIscreditallowed == true) {
                this.purchaseSupplierCredit =
                    rData.data.purchaseorderSupplier?.supplierCreditLReached == null
                        ? rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2) +
                        ' / ' +
                        rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2)
                        : (
                            parseFloat(rData.data.purchaseorderSupplier?.supplierCreditLimit) -
                            parseFloat(rData.data.purchaseorderSupplier?.supplierCreditLReached)
                        ).toFixed(2) +
                        ' / ' +
                        rData.data.purchaseorderSupplier?.supplierCreditLimit.toFixed(2);
            } else {
                this.purchaseSupplierCredit = 'Not Allowed';
            }
            this.purchaseSupplierCreditPeriod =
                rData.data.purchaseorderSupplier?.supplierPaymentTerms != null
                    ? rData.data.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + ' Days'
                    : '-';
            const purchaseorderStatus = rData.data.purchaseorderStatus;
            this.isPurchaseOrderReadOnly = [1, 2, 4, 5, 6, 7, 8].includes(purchaseorderStatus);
            const purchaseTotal = rData.data.purchaseorderTotal || 0;
            const purchaseDiscount = rData.data.purchaseorderDiscount || 0;
            const purchaseVAT = rData.data.purchaseorderVAT || 0;
            const purchaseNetAmount = purchaseTotal + purchaseVAT - purchaseDiscount;
            const advancePercentage = rData.data.purchaseorderType != null ? parseFloat(rData.data.purchaseorderType.purchaseTypePercentage) : 0;
            const purchaseAdvanceAmount = purchaseNetAmount * (advancePercentage / 100);
            const transactionType = rData.data.purchaseorderTransactionType === 0 ? 'Credit' : 'Cash';
            let finalAmount: number;
            if (rData.data.purchaseorderRoundoff === null || rData.data.purchaseorderRoundoff === '' || rData.data.purchaseorderRoundoff === '0.00') {
                finalAmount = purchaseNetAmount;
            } else {
                finalAmount = purchaseNetAmount + rData.data.purchaseorderRoundoff;
            }
            this.poStatus = rData.data.purchaseorderStatus;
            this.createPurchaseParams.patchValue({
                isCustomer: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsCustomerFlag : 'false',
                isSalesman: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsSalesFlag : 'false',
                isWIPNumber: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsWipFlag : 'false',
                isAdvancerequired: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypeIsAdvanceFlag : 'false',
                advancePercentage: rData.data.purchaseorderType != null ? rData.data.purchaseorderType.purchaseTypePercentage : 0,
                purchaseorderId: rData.data.purchaseorderId,
                purchaseSupplierId: rData.data.purchaseorderSupplier.supplierId,
                purchaseorderSupplier: rData.data.purchaseorderSupplier,
                purchaseorderNumber: rData.data.purchaseorderNumber,
                supplierIscreditallowed: rData.data.purchaseorderSupplier?.supplierIscreditallowed,
                purchaseSupplierCreditPeriod:
                    rData.data.purchaseorderSupplier?.supplierPaymentTerms != null
                        ? rData.data.purchaseorderSupplier?.supplierPaymentTerms?.paymentTermsDueDays + ' Days'
                        : '-',
                purchaseorRejectReason: rData.data.purchaseorRejectReason,
                purchaseSupplierContact: rData.data.purchaseorderSupplier.supplierContactNumber,
                purchaseSupplierEmail: rData.data.purchaseorderSupplier.supplierEmail,
                purchaseSupplierAddress: rData.data.purchaseorderSupplier.supplierAddress,
                purchaseCompanyId: rData.data.purchaseorderCompany.companyId,
                purchaseorderCompany: rData.data.purchaseorderCompany,
                purchaseorderCurrency: rData.data.purchaseorderCurrency,
                purchaseBranchId: rData.data.purchaseorderBranch.branchId,
                purchaseorderBranch: rData.data.purchaseorderBranch,
                purchaseorderNote: rData.data.purchaseorderNote,
                purchaseorderdeliveryDate: rData.data.purchaseorderdeliveryDate ?? rData.data.purchaseorderDate,
                purchaseorderdeliveryAddress: rData.data.purchaseorderdeliveryAddress,
                purchaseorderReference: rData.data.purchaseorderReference,
                purchaseorderDate: rData.data.purchaseorderDate,
                purchaseorderWIP: rData.data.purchaseorderWIP,
                purchaseorderTypeId: rData.data.purchaseorderType.purchaseTypeId,
                purchaseorderType: rData.data.purchaseorderType,
                purchaseorderSalesmanId: rData.data.purchaseorderSalesmanId ?? null,
                purchaseorderCustomerId: rData.data.purchaseorderCustomer ? rData.data.purchaseorderCustomer.customerId : '',
                purchaseorderCustomer: rData.data.purchaseorderCustomer ?? null,
                purchaseorderTransactionType: transactionType,
                purchaseorderStatus: rData.data.purchaseorderStatus,
                purchaseorderTotal: purchaseTotal.toFixed(2),
                purchaseorderDiscount: purchaseDiscount.toFixed(2),
                purchaseorderVAT: purchaseVAT.toFixed(2),
                purchaseNetAmount: purchaseNetAmount.toFixed(2),
                purchaseAdvanceAmount: purchaseAdvanceAmount.toFixed(2),
                purchaseorderDiscountView: this.pricestandardData
                    ? this.formatPrice(purchaseDiscount, this.pricestandardData['priceStandardName'], false)
                    : purchaseDiscount.toFixed(2),
                purchaseNetAmountView: this.pricestandardData
                    ? this.formatPrice(purchaseNetAmount, this.pricestandardData['priceStandardName'], false)
                    : purchaseNetAmount.toFixed(2),
                purchaseorderTotalView: this.pricestandardData
                    ? this.formatPrice(purchaseTotal, this.pricestandardData['priceStandardName'], false)
                    : purchaseTotal.toFixed(2),
                purchaseorderVATView: this.pricestandardData
                    ? this.formatPrice(purchaseVAT, this.pricestandardData['priceStandardName'], false)
                    : purchaseVAT.toFixed(2),
                purchaseAdvanceAmountView: this.pricestandardData
                    ? this.formatPrice(purchaseAdvanceAmount, this.pricestandardData['priceStandardName'], false)
                    : purchaseAdvanceAmount.toFixed(2),
                purchaseorderRoundoff: rData.data.purchaseorderRoundoff,
                finalNetAmountView: finalAmount.toFixed(2),
                purchasecreatedUser: rData.data.purchasecreatedBy ? rData.data.purchasecreatedBy.userName : '-',
                purchaseorderCreatedOn: rData.data.purchaseorderCreatedOn ? rData.data.purchaseorderCreatedOn : "-",
            });
            this.savedPurchaseItems = rData.data.purchaseItems;
            rData.data.purchaseItems.forEach(
                (
                    item: {
                        purchaseitemId: any;
                        purchaseItems: any;
                        purchaseorderitemId: any;
                        purchaseitemQuantity: any;
                        purchaseitemUnitcost: any;
                        purchaseitemVAT: any;
                        purchaseitemCreatedBy: any;
                        purchaseitemCreatedOn: any;
                        purchaseitemUpdatedBy: any;
                        purchaseitemUpdatedOn: any;
                        purchaseitemdeleteFlag: any;
                    },
                    index: number
                ) => {
                    this.onPOItemChange(item.purchaseorderitemId, index, false);
                    if (Array.isArray(item.purchaseorderitemId.itemAttribute)) {
                        const outputArray: any[] = [];
                        item.purchaseorderitemId.itemAttribute.forEach((attrItem: any) => {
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
                        this.purchaseItems.push(
                            this.fb.group({
                                purchaseitemId: [item.purchaseitemId],
                                purchaseorderitem: [item.purchaseorderitemId.itemasterId],
                                purchaseitembrand: [item.purchaseorderitemId.itemasterBrandId.brandId],
                                purchaseitemValueId: [item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
                                purchaseorderitemId: [item.purchaseorderitemId],
                                purchaseitemQuantity: [item.purchaseitemQuantity, Validators.required],
                                purchaseitemUnitcost: [Number(item.purchaseitemUnitcost.toFixed(2)), [Validators.required, Validators.min(0)]],
                                purchaseitemVAT: [item.purchaseitemVAT.toFixed(2)],
                                purchaseitemName: [item.purchaseorderitemId.itemasterName],
                                itemNumber: [item.purchaseorderitemId.itemNumber],
                                amount: [(item.purchaseitemUnitcost * item.purchaseitemQuantity + parseFloat(item.purchaseitemVAT)).toFixed(2)],
                                purchaseitemCreatedBy: [item.purchaseitemCreatedBy],
                                purchaseitemCreatedOn: [item.purchaseitemCreatedOn],
                                purchaseitemUpdatedBy: [item.purchaseitemUpdatedBy],
                                purchaseitemUpdatedOn: [item.purchaseitemUpdatedOn],
                                purchaseitemdeleteFlag: [item.purchaseitemdeleteFlag],
                                purchaseitemUnitcostView: this.pricestandardData
                                    ? this.formatPrice(Number(item.purchaseitemUnitcost), this.pricestandardData['priceStandardName'], false)
                                    : item.purchaseitemUnitcost.toFixed(2),
                                purchaseitemVATView: this.pricestandardData
                                    ? this.formatPrice(Number(item.purchaseitemVAT), this.pricestandardData['priceStandardName'], false)
                                    : item.purchaseitemVAT,
                                attributeList: [outputArray],
                                itemasterId: [item.purchaseorderitemId.itemasterId],
                                brandName: [item.purchaseorderitemId.itemasterBrandId.brandName]
                            })
                        );

                    } else {
                    }
                }
            );
            this.itemList = rData.data.purchaseItems.map((item: any) => {
                return {
                    ...item.purchaseorderitemId,
                    itemasterId: item.purchaseorderitemId.itemasterId,
                    itemasterNumber: this.toUpperCase(item.purchaseorderitemId.itemasterNumber),
                    unitName: ' (' + this.capitalize(item.purchaseorderitemId.itemasterUnitId.unitName) + ')',
                    itemUnitId: item.purchaseorderitemId.itemasterUnitId.unitID,
                    itemasterNameView:
                        this.capitalize(item.purchaseorderitemId.itemasterNumber) + '-' + this.capitalize(item.purchaseorderitemId.itemasterName),
                };
            });
            this.loadInitialData();
            this.finalpurchaseItems = this.purchaseItems.value;
            if (
                (rData.data.purchaseorderStatus == '2' || rData.data.purchaseorderStatus == '8') &&
                rData.data.purchaseorderType.purchaseTypeIsWipFlag == true &&
                rData.data.purchaseorderWIP == ''
            ) {
                const { value: text, isDismissed } = await Swal.fire({
                    input: 'text',
                    inputLabel: 'WIP Number',
                    inputPlaceholder: 'Type WIP Number here...',
                    inputAttributes: {
                        'aria-label': 'Type WIP Number here',
                        maxlength: '30',
                    },
                    showCancelButton: true,
                    cancelButtonText: 'CLOSE',
                    confirmButtonText: 'SUBMIT',
                    allowOutsideClick: false,
                    preConfirm: (inputValue) => {
                        if (!inputValue) {
                            Swal.showValidationMessage('Please enter a WIP Number.');
                            return false;
                        }
                        return inputValue;
                    },
                });
                if (text) {
                    this.createPurchaseParams.patchValue({
                        purchaseorderWIP: text,
                    });
                    this.itemList = rData.data.purchaseItems.map((item: any) => {
                        return {
                            ...item.purchaseorderitemId,
                            itemasterId: item.purchaseorderitemId.itemasterId,
                            itemasterNumber: this.toUpperCase(item.purchaseorderitemId.itemasterNumber),
                            unitName: ' (' + this.capitalize(item.purchaseorderitemId.itemasterUnitId.unitName) + ')',
                            itemUnitId: item.purchaseorderitemId.itemasterUnitId.unitID,
                            itemasterNameView:
                                this.capitalize(item.purchaseorderitemId.itemasterNumber) + '-' + this.capitalize(item.purchaseorderitemId.itemasterName),
                        };
                    });
                    this.changeStatus(8);
                } else if (isDismissed) {
                    this.itemList = rData.data.purchaseItems.map((item: any) => {
                        return {
                            ...item.purchaseorderitemId,
                            itemasterId: item.purchaseorderitemId.itemasterId,
                            itemasterNumber: this.toUpperCase(item.purchaseorderitemId.itemasterNumber),
                            unitName: ' (' + this.capitalize(item.purchaseorderitemId.itemasterUnitId.unitName) + ')',
                            itemUnitId: item.purchaseorderitemId.itemasterUnitId.unitID,
                            itemasterNameView:
                                this.capitalize(item.purchaseorderitemId.itemasterNumber) + '-' + this.capitalize(item.purchaseorderitemId.itemasterName),
                        };
                    });
                }
            }
            this.isLoading = false;
        } else {
            this.isLoading = false;
        }
        // });
    }

    fileValidator(control: FormControl): { [key: string]: any } | null {
        const files = control.value;
        const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        const maxSize = 5 * 1024 * 1024;
        for (const file of files) {
            if (!allowedTypes.includes(file.type)) {
                return { invalidFileType: true };
            }
            if (file.size > maxSize) {
                return { invalidFileSize: true };
            }
        }
        return null;
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
    }

    onSupplierChange(event: any) {
        if (event) {
            const supplierData = this.supplierList.find((supplier: any) => supplier.supplierId === parseInt(event));
            this.purchaseSupplierEmail = supplierData.supplierEmail;
            this.purchaseSupplierContact = supplierData.supplierCountryCode + supplierData.supplierContactNumber;
            this.supplierCreditLReached = supplierData.supplierCreditLReached ? supplierData.supplierCreditLReached : '0.00';
            this.supplierCreditLimit = supplierData.supplierCreditLimit ? supplierData.supplierCreditLimit.toFixed(2) : '0.00';
            if (supplierData.supplierIscreditallowed == true) {
                this.purchaseSupplierCredit =
                    supplierData.supplierCreditLReached == null
                        ? supplierData.supplierCreditLimit.toFixed(2) + ' / ' + supplierData.supplierCreditLimit.toFixed(2)
                        : (parseFloat(supplierData.supplierCreditLimit) - parseFloat(supplierData.supplierCreditLReached)).toFixed(2) +
                        ' / ' +
                        supplierData.supplierCreditLimit.toFixed(2);
            } else {
                this.purchaseSupplierCredit = 'Not Allowed';
            }
            this.purchaseSupplierCreditPeriod = supplierData.supplierPaymentTerms?.paymentTermsDueDays + ' Days';
            this.supplierIscreditallowed = supplierData.supplierIscreditallowed;
            // if (!supplierData.supplierIsVAT) {
            //     this.vat = '0.00';
            // }
            if (supplierData.supplierIsVAT) {
                this.vat = '5.00';
            } else {
                this.vat = '0.00';
            }
            // Update item-level VAT and amounts
            this.purchaseItems.controls.forEach((eachItem: any) => {
                const quantity = Number(eachItem.controls.purchaseitemQuantity.value);
                const unitCost = this.parseFormattedPrice(
                    eachItem.controls.purchaseitemUnitcostView.value,
                    this.pricestandardData['priceStandardName']
                );
                const vatValue = quantity * unitCost * (Number(this.vat) / 100);
                const vat = (vatValue ? vatValue : 0).toFixed(2);
                const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
                eachItem.patchValue(
                    {
                        purchaseitemVAT: vat,
                        amount: amount,
                        purchaseitemVATView: this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false),
                    },
                    { emitEvent: false }
                );
            });
            this.updateNetAmount();
            if (!supplierData.supplierIscreditallowed) {
                this.createPurchaseParams.patchValue({
                    purchaseorderTransactionType: '1',
                });
            } else {
                this.createPurchaseParams.patchValue({
                    purchaseorderTransactionType: '0',
                });
            }
            this.createPurchaseParams.patchValue({
                purchaseSupplierId: event,
                purchaseorderSupplier: supplierData,
                purchaseSupplierContact: this.purchaseSupplierContact,
                purchaseSupplierEmail: this.purchaseSupplierEmail,
                purchaseorderCurrency: supplierData.supplierCurrency,
                purchaseSupplierCreditAllowed: supplierData.supplierIscreditallowed,
                purchaseSupplierCreditPeriod: supplierData.supplierPaymentTerms?.paymentTermsDueDays + ' Days',
            });
        }
    }

    onTypeChange(event: any) {
        if (event) {
            const typeData = this.purchaseTypes.find((type: any) => type.purchaseTypeId === parseInt(event));
            const purchaseorderDate = new Date(this.createPurchaseParams.get('purchaseorderDate')?.value);
            const deliveryDate = new Date(
                purchaseorderDate.setDate(purchaseorderDate.getDate() + parseInt(typeData.purchaseTypeEstimatedDays ? typeData.purchaseTypeEstimatedDays : 0))
            );
            const formattedDate = deliveryDate.toISOString().split('T')[0];
            this.createPurchaseParams.patchValue({
                purchaseordereId: event,
                purchaseorderType: typeData,
                purchaseorderdeliveryDate: formattedDate,
                isCustomer: typeData.purchaseTypeIsCustomerFlag ? typeData.purchaseTypeIsCustomerFlag : false,
                isSalesman: typeData.purchaseTypeIsSalesFlag ? typeData.purchaseTypeIsSalesFlag : false,
                isWIPNumber: typeData.purchaseTypeIsWipFlag ? typeData.purchaseTypeIsWipFlag : false,
                isAdvancerequired: typeData.purchaseTypeIsAdvanceFlag ? typeData.purchaseTypeIsAdvanceFlag : false,
                advancePercentage: typeData.purchaseTypePercentage ? typeData.purchaseTypePercentage : 0,
            });
            this.updateDeliveryDate();
            if (typeData.purchaseTypeIsCustomerFlag) {
                this.createPurchaseParams.get('purchaseorderCustomerId')?.setValidators([Validators.required]);
            } else {
                this.createPurchaseParams.get('purchaseorderCustomerId')?.clearValidators();
            }
            if (typeData.purchaseTypeIsSalesFlag) {
                this.createPurchaseParams.get('purchaseorderSalesmanId')?.setValidators([Validators.required]);
            } else {
                this.createPurchaseParams.get('purchaseorderSalesmanId')?.clearValidators();
            }
            this.createPurchaseParams.get('purchaseorderCustomerId')?.updateValueAndValidity();
            this.createPurchaseParams.get('purchaseorderSalesmanId')?.updateValueAndValidity();
            this.updateNetAmount();
            this.cd.detectChanges();
            this.isFirstLoad = false;
        }
    }

    get purchaseItems(): FormArray {
        return this.createPurchaseParams.get('purchaseItems') as FormArray;
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    onCompanyChange($event: any) {
        if (this.purchaseId == 0 && this.userRoleLevel != 5 && this.purchaseItems.length > 0) {
            this.purchaseItems.clear();
        }
        if ($event && this.purchaseId == 0) {
            this.createPurchaseRow();
            this.addPurchaseRow();
            this.createPurchaseParams.patchValue({
                purchaseBranchId: '',
                purchaseSupplierId: '',
                purchaseorderTransactionType: '',
                purchaseorderTypeId: '',
                isCustomer: false,
                isSalesman: false,
                isWIPNumber: false,
                isAdvancerequired: false,
                customerId: null,
                purchaseorderTotal: '0.00',
                purchaseorderDiscount: '0.00',
                purchaseorderVAT: '0.00',
                purchaseNetAmount: '0.00',
                purchaseAdvanceAmount: '0.00',
                purchaseorderdeliveryDate: [new Date().toISOString().split('T')[0]],
                purchaseorderReference: '',
                purchaseorderdeliveryAddress: '',
                purchaseorderNote: '',
                purchaseNetAmountView: '0.00',
                purchaseorderTotalView: '0.00',
                purchaseorderVATView: '0.00',
                purchaseAdvanceAmountView: '0.00',
                purchaseorderDiscountView: '0.00',
            });
            this.purchaseSupplierContact = '';
            this.purchaseSupplierEmail = '';
            this.purchaseSupplierCredit = '';
        }
        if (this.userRoleLevel != 5) {
            const selectedCompany = this.companyList.find((comp) => comp.companyId == $event);
            this.createPurchaseParams.patchValue({ purchaseorderCompany: selectedCompany });
        }
        this.getAttributeListbycompanyId($event);
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
                if (this.purchaseId == 0) this.loadInitialData();
                if (this.userRoleLevel == 5) {
                    this.createPurchaseParams.patchValue({ purchaseBranchId: this.selectedBranchId });
                    this.onBranchChange(this.selectedBranchId);
                }
            }
        });
        this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => {
                        return {
                            ...customer,
                            customerName:
                                customer.customerType === 1 ? this.capitalize(customer.customerCompanyName) : this.capitalize(customer.customerContactName),
                            customerId: customer.customerId,
                        };
                    });
            }
        });
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.vat = rData.data.taxingRate;
            }
        });
    }

    onFileChanged(event: any): void {
        const files: File[] = Array.from(event.target.files);
        const fileUrls: string[] = [];
        let filesProcessed = 0;
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = () => {
                fileUrls.push(reader.result as string);
                filesProcessed++;
                if (filesProcessed === files.length) {
                    this.purchaseAttachmentUrls = fileUrls;
                }
            };
            reader.readAsDataURL(file);
        });
        this.hasFiles = files.length > 0;
        this.createPurchaseParams.patchValue({
            purchaseAttachments: files,
        });
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    onBranchChange($event: any) {
        const selectedBranch = this.branchList.find((branch: any) => branch.branchId == $event);
        this.createPurchaseParams.patchValue({
            purchasebranchId: $event,
            purchaseorderBranch: selectedBranch,
            purchaseorderdeliveryAddress:
                selectedBranch.branchAddress +
                ' ' +
                selectedBranch.branchCity.cityName +
                ',' +
                selectedBranch.branchCity.cityState.stateName +
                ',' +
                selectedBranch.branchCity.cityState.stateCountry.countryName,
        });
    }

    onItemChange(event: any, index: number): void {
        const partNumber = event.target.value;
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
    }

    // onItemChange(event: any, index: number): void {
    //   const partNumber = event.target.value;
    //   if (this.previousValues[index] !== partNumber) {
    //     this.previousValues[index] = partNumber;
    //     this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: this.createPurchaseParams.value.purchaseCompanyId, partNumber: partNumber }).subscribe((rdata: any) => {
    //       if (rdata.status == 'Success') {
    //         this.itemList = rdata.data.map((item: any) => {
    //           return {
    //             ...item,
    //             itemasterId: item.itemasterId,
    //             itemasterNumber: this.capitalize(item.itemasterNumber),
    //             unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")",
    //             itemUnitId: item.itemasterUnitId.unitID
    //           };
    //         });
    //       }
    //     });
    //   }
    // }

    // onPOItemChange(event: any, index: number): void {
    //   const selectedItemID = event.itemasterId;
    //   if (selectedItemID) {
    //     const itemaster = this.itemList.filter((item: any) => item.itemasterId === selectedItemID)[0];
    //     const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
    //     const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
    //     const vat = (1 * unitCost * parseFloat(this.vat) / 100).toFixed(2);
    //     purchaseItems.at(index).patchValue({
    //       purchaseorderitemId: itemaster,
    //       purchaseitembrand: '',
    //       purchaseitemValueId: '',
    //       purchaseitemUnitcost: 0,
    //       purchaseitemVAT: 0.00,
    //       purchaseitemUnitcostView: '0.00',
    //       purchaseitemVATView: '0.00'
    //     });
    //   } else {
    //     const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
    //     purchaseItems.at(index).patchValue({
    //       purchaseorderitemId: null,
    //       purchaseitembrand: '',
    //       purchaseitemValueId: '',
    //       purchaseitemUnitcost: 0,
    //       purchaseitemVAT: 0.00,
    //       purchaseitemUnitcostView: '0.00',
    //       purchaseitemVATView: '0.00'
    //     });
    //   }
    // }

    processSalesItem(itemMaster: any, index: number, type: boolean) {
        if (type) {
            const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
            salesItems.at(index).patchValue({
                purchaseorderitemId: { iteminventoryId: '', itemMaster },
                itemasterId: itemMaster.itemasterId,
                itemNumber: itemMaster.itemNumber,
                attributeList: [],
                purchaseitemName: itemMaster.itemasterName,
            });
        }
        this.itemasterService
            .getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.createPurchaseParams.value.purchaseCompanyId })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.brandList = rdata.data;
                }
            });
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
        if (selectedItemID) {
            let itemMaster: any;
            let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
            if (itemDetails.length > 0) {
                itemMaster = itemDetails[0];
                this.processSalesItem(itemMaster, index, type);
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    itemMaster = fetchedItemMaster;
                    if (itemMaster) {
                        this.processSalesItem(itemMaster, index, type);
                    } else {
                    }
                });
            }
            if (type) {
                const itemaster = this.itemList.filter((item: any) => item.itemasterId === selectedItemID)[0];
                const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
                const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
                const vat = ((1 * unitCost * parseFloat(this.vat)) / 100).toFixed(2);
                purchaseItems.at(index).patchValue({
                    purchaseorderitemId: itemaster,
                    itemNumber: itemaster.itemNumber,
                    purchaseitembrand: '',
                    purchaseitemValueId: '',
                    purchaseitemUnitcost: 0,
                    purchaseitemVAT: 0.0,
                    purchaseitemUnitcostView: '0.00',
                    purchaseitemVATView: '0.00',
                });
            }
        } else {
            const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
            purchaseItems.at(index).patchValue({
                purchaseorderitemId: null,
                purchaseitembrand: '',
                purchaseitemValueId: '',
                purchaseitemUnitcost: 0,
                purchaseitemVAT: 0.0,
                purchaseitemUnitcostView: '0.00',
                purchaseitemVATView: '0.00',
            });
        }
    }

    onQuantityChange(eachItem: any, i: number) {
        const unitCost = this.parseFormattedPrice(eachItem.controls.purchaseitemUnitcostView.value, this.pricestandardData['priceStandardName']);
        const quantity = Number(eachItem.controls.purchaseitemQuantity.value);
        const vatValue = quantity * unitCost * (parseFloat(this.vat) / 100);
        const amount = (quantity * unitCost + vatValue).toFixed(2);
        this.purchaseItems.at(i).patchValue({
            purchaseitemQuantity: eachItem.controls.purchaseitemQuantity.value,
            amount: amount,
        });
    }

    onCostChange(eachItem: any, i: number): void {
        const index = this.createPurchaseParams.value.purchaseItems.findIndex(
            (item: any) =>
                item.purchaseorderitem === eachItem.controls.purchaseorderitem.value &&
                item.purchaseitembrand == eachItem.controls.purchaseitembrand.value &&
                item.purchaseitemValueId == this.createPurchaseParams.get('purchaseItems')?.value[i].purchaseitemValueId
        );
        if (index === i) {
            const quantity = Number(eachItem.controls.purchaseitemQuantity.value);
            let unitCost = this.parseFormattedPrice(eachItem.controls.purchaseitemUnitcostView.value, this.pricestandardData['priceStandardName']);
            // unitCost = unitCost === '' || !_isNumberValue(unitCost)
            //   ? unitCost === '' ? '' : this.parseFormattedPrice(unitCost, this.pricestandardData['priceStandardName'])
            //   : unitCost
            let vatCost = eachItem.controls.purchaseitemVATView.value;
            vatCost =
                vatCost === '' || !_isNumberValue(vatCost)
                    ? vatCost === ''
                        ? ''
                        : this.parseFormattedPrice(vatCost, this.pricestandardData['priceStandardName'])
                    : vatCost;
            const vatValue = quantity * unitCost * (Number(this.vat) / 100);
            const vat = (vatValue ? vatValue : 0).toFixed(2);
            const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
            this.purchaseItems.at(i).patchValue({
                purchaseitemVAT: vat,
                amount: amount,
                purchaseitemUnitcost: unitCost,
                purchaseitemUnitcostView: this.formatPrice(Number(unitCost), this.pricestandardData['priceStandardName'], false),
                purchaseitemVATView: this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false),
            });
            const totalPurchase = this.createPurchaseParams.value.purchaseItems.reduce((total: number, item: any) => {
                return total + item.purchaseitemQuantity * item.purchaseitemUnitcost;
            }, 0);
            const purchaseVAT = (totalPurchase - this.createPurchaseParams.get('purchaseorderDiscountView')?.value) * (Number(this.vat) / 100);
            const purchaseNetAmount = totalPurchase + purchaseVAT - (this.createPurchaseParams.value.purchaseorderDiscount || 0);
            let purchaseAdvanceAmount = 0;
            if (this.createPurchaseParams.get('isAdvancerequired')?.value) {
                const advancePercentage = parseFloat(this.createPurchaseParams.get('advancePercentage')?.value) || 0;
                purchaseAdvanceAmount = (purchaseNetAmount * advancePercentage) / 100;
            }
            this.createPurchaseParams.patchValue({
                purchaseorderTotal: totalPurchase.toFixed(2),
                purchaseorderVAT: purchaseVAT.toFixed(2),
                purchaseNetAmount: purchaseNetAmount.toFixed(2),
                purchaseAdvanceAmount: purchaseAdvanceAmount.toFixed(2),
                purchaseNetAmountView: purchaseNetAmount.toFixed(2),
                purchaseorderTotalView: this.formatPrice(totalPurchase, this.pricestandardData['priceStandardName'], false),
                purchaseorderVATView: this.formatPrice(Number(purchaseVAT), this.pricestandardData['priceStandardName'], false),
                purchaseAdvanceAmountView: this.formatPrice(Number(purchaseAdvanceAmount), this.pricestandardData['priceStandardName'], false),
            });
            this.updateNetAmount();
        }
    }

    isValidInput(attribute: any): boolean {
        return attribute.attributevalueId ? true : false;
    }

    createPurchaseRow(): FormGroup {
        return this.fb.group({
            purchaseitembrand: ['', Validators.required],
            purchaseitemAttributeId: [''],
            purchaseitemValueId: ['', Validators.required],
            purchaseorderitem: [null, Validators.required],
            purchaseorderitemId: [Object],
            purchaseitemQuantity: ['1', [Validators.required, Validators.min(0)]],
            purchaseitemUnitcost: ['0', [Validators.required, Validators.min(0)]],
            purchaseitemVAT: [0.0, Validators.required],
            purchaseitemdeleteFlag: [false],
            newItemFlag: [false],
            subTotal: [{ value: 0, disabled: true }],
            amount: [{ value: 0, disabled: true }, Validators.required],
            purchaseitemUnitcostView: ['0.00'],
            purchaseitemVATView: ['0.00'],
            attributeList: [[]],
            purchaseitemName: [''],
            itemNumber: [''],
            itemasterId: [''],
            brandName: [''],
        });
    }

    addPurchaseRow() {
        const allRowsValid = this.purchaseItems.controls.every((row, index) => {
            const formGroup = row as FormGroup;
            if (!formGroup.valid) {
                Object.keys(formGroup.controls).forEach((controlName) => {
                    const control = formGroup.get(controlName);
                    if (control && control.invalid) {
                    }
                });
                return false;
            }
            return true;
        });

        if (allRowsValid) {
            this.purchaseItems.push(this.createPurchaseRow());
            this.onChanges();
            setTimeout(() => {
                if (!this.isFirstLoad) {
                    const nextIndex = this.purchaseItems.length - 1;
                    const nextSelect = this.salesItemSelects.toArray()[nextIndex];
                    if (nextSelect) {
                        nextSelect.focus();
                    } else {
                    }
                }
            }, 300);
        } else if (!this.isFirstLoad) {
            this.appService.createToast('Please fill all fields before adding a new row.', 'danger');
        }
    }

    createnewItemPurchaseRow(data: any): FormGroup {
        return this.fb.group({
            purchaseitembrand: [data.itemasterBrandId.brandId],
            purchaseitemAttributeId: [data.itemAttribute[0].itemattributeParentId.attributeId],
            purchaseitemValueId: [data.itemAttribute[0].itemattributeValueId.attributevalueId],
            purchaseorderitem: [data.itemasterNumber],
            purchaseitemName: [data.itemasterName],
            purchaseorderitemId: [data],
            purchaseitemQuantity: ['1', [Validators.required, Validators.min(0)]],
            purchaseitemUnitcost: [data.itemasterBaseprice],
            purchaseitemVAT: [0.0],
            purchaseitemdeleteFlag: [false],
            newItemFlag: [true],
            subTotal: [{ value: 0, disabled: true }],
            amount: [{ value: 0, disabled: true }, Validators.required],
            purchaseitemUnitcostView: [data.itemasterBaseprice],
            purchaseitemVATView: ['0.00'],
            attributeList: [[]],
        });
    }

    onItemEditBrandChange($event: any) {
        const selectedbrand = this.itembrandList.find((brand: { brandId: any }) => brand.brandId === $event);
        this.itemMasterEditParams.patchValue({ itemasterBrandId: selectedbrand });
    }

    onUnitEditChange($event: any) {
        const selectedunit = this.unitList.find((unit) => unit.unitID === $event);
        this.itemMasterEditParams.patchValue({ itemasterUnitId: selectedunit });
    }

    OnEditTypeChange(attributeId: any, $event: any, index: number) {
        this.itemMasterEditParams.patchValue({ itemattributeId: attributeId, itemattributeValueId: $event });
        this.ItemattributeList[index].valueId = $event;
    }

    OnEditValueChange(content: any, index: number) { }

    editItemDetails(item: any, index: number): void {
        this.service.getItemUnitsByCompanyId({ companyId: this.createPurchaseParams.value.purchaseCompanyId }).subscribe((rData) => {
            this.unitList = rData.data;
        });
        this.itemMasterEditParams = this.fb.group({
            itemasterId: [item.value.purchaseorderitemId.itemasterId],
            iteminventoryId: [''],
            itemasterNumber: [item.value.purchaseorderitemId.itemasterNumber],
            itemasterAimexNumber: [item.value.purchaseorderitemId.itemasterAimexNumber],
            itemasterName: [item.value.purchaseorderitemId.itemasterName],
            itemasterBaseCost: [item.value.purchaseorderitemId.itemasterBaseprice],
            itemasterBarcode: [''],
            itemattributeId: [item.value.purchaseorderitemId.itemAttribute[0].attributeId],
            itemattributeValueId: [item.value.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
            itemasterBrandId: [item.value.purchaseorderitemId.itemasterBrandId],
            itemBrandId: [item.value.purchaseitembrand],
            itemasterCategoryId: [Object],
            itemcategoryId: [''],
            itemasterSubCategoryId: [Object],
            itemSubCategoryId: [''],
            itemType: [item.value.purchaseorderitemId],
            itemTypeId: [''],
            itemasterSKU: [''],
            itemVariants: this.fb.array([]),
            itemasterUnitId: [item.value.purchaseorderitemId.itemasterUnitId],
            itemasterCompany: [this.createPurchaseParams.value.purchaseorderCompany],
            companyId: [''],
            itemUnitId: [item.value.purchaseorderitemId.itemasterUnitId.unitID],
            itemColor: [''],
            iteminventoryMinMargin: [''],
            iteminventoryMinStock: ['1'],
            itemasterDescription: ['', [Validators.maxLength(230)]],
            iteminventoryImageUrl: [null],
            itemdeleteFlag: [false],
            itemInventoryDetails: [Object],
            itemAttribute: [item.value.purchaseorderitemId.itemAttribute],
            iteminventoryImgFile: [null],
            index: [index],
        });
        this.ItemattributeList.forEach((eachattr, index) => {
            item.value.purchaseorderitemId.itemAttribute.forEach((element: { itemattributeId: any; itemattributeParentId: any; itemattributeValueId: any }) => {
                // if (eachattr.attributeType !== '13' && eachattr.attributeType !== '14' && element.itemattributeParentId.attributeId === eachattr.attributeId) {
                //   eachattr.itemattributeId = element.itemattributeId;
                //   eachattr.attributeValueItems = [];
                //   eachattr.valueId = element.itemattributeValueId.attributevalueId;
                //   eachattr.attributevalueContent = element.itemattributeValueId.attributevalueContent;
                //   eachattr.attributeValueItems.push(element.itemattributeValueId);
                // } else
                if (eachattr.attributeType === '13' && element.itemattributeParentId.attributeId === eachattr.attributeId) {
                    eachattr.itemattributeId = element.itemattributeId;
                    eachattr.valueId = element.itemattributeValueId.attributevalueId;
                    eachattr.attributevalueId = element.itemattributeValueId.attributevalueId;
                    eachattr.attributevalueContent = element.itemattributeValueId.attributevalueContent;
                }
                // else if (eachattr.attributeType === '14' && element.itemattributeParentId.attributeId === eachattr.attributeId) {
                //   eachattr.itemattributeId = element.itemattributeId;
                //   this.selectedItems[index] = [];
                //   this.selectedItems[index].push(element.itemattributeValueId);
                // }
            });
        });
        this.EditItemAddModal.open();
    }

    async getAttributeListbycompanyId(companyId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            this.service.getActiveItemAttributeListByCompanyId({ companyId: companyId }).subscribe(
                (rData) => {
                    this.ItemattributeList = rData.data.map((attr: any) => ({
                        ...attr,
                        valueId: 0,
                        value: 0,
                        attributevalueId: '',
                        attributevalueContent: '',
                        attributeValueItems: attr.attributeType == '13' || attr.attributeType == 14 ? attr.attributeValueItems || [] : [],
                    }));
                    resolve();
                },
                (error: any) => {
                    reject(error);
                }
            );
        });
    }

    setattributeValueId(valueId: any, index: number, itemNumber: any, brandId: any) {
        const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
        let unit = salesItems.at(index).value?.purchaseorderitemId?.itemasterUnitId?.unitID;
        this.itemasterService
            .getItemTypeListByPartNumnberAndBrand({ partNumber: itemNumber, brandId: brandId, companyId: this.createPurchaseParams.value.purchaseCompanyId, unitId: unit })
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
                    this.purchaseItems.controls[index].patchValue({ attributeList: outputArray, purchaseitemValueId: valueId });
                }
            });
        // this.purchaseItems.at(index).patchValue({
        //   purchaseitemValueId: valueId.toString(),
        // });
    }

    updateItemMaster() {
        this.itemasterService.updateItemMasterFromPO(this.itemMasterEditParams.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.appService.createToast('Item details updated Successfully!!', 'success');
                this.purchaseItems.at(this.itemMasterEditParams.value.index).patchValue({
                    purchaseitembrand: this.itemMasterEditParams.value.itemasterBrandId.brandId,
                    purchaseitemValueId: this.itemMasterEditParams.value.itemattributeValueId,
                    purchaseorderitemId: this.itemMasterEditParams.value,
                    purchaseorderitem: this.itemMasterEditParams.value.itemasterId,
                });
                this.onBrandChange(
                    this.itemMasterEditParams.value.itemasterBrandId.brandId,
                    this.itemMasterEditParams.value.index,
                    this.itemMasterEditParams.value.itemasterId
                );
                this.purchaseItems.at(this.itemMasterEditParams.value.index).patchValue({
                    purchaseitembrand: this.itemMasterEditParams.value.itemasterBrandId.brandId,
                    purchaseitemValueId: this.itemMasterEditParams.value.itemattributeValueId,
                    purchaseorderitemId: this.itemMasterEditParams.value,
                    purchaseorderitem: this.itemMasterEditParams.value.itemasterId,
                });
                this.processSalesItem(this.itemMasterEditParams.value, this.itemMasterEditParams.value.index, false);
                this.setattributeValueId(
                    this.itemMasterEditParams.value.itemattributeValueId,
                    this.itemMasterEditParams.value.index,
                    this.itemMasterEditParams.value.itemasterNumber,
                    this.itemMasterEditParams.value.itemasterBrandId.brandId
                );
                // this.onCustomFieldValueChange(this.purchaseItems.at(this.itemMasterEditParams.value.index),this.itemMasterEditParams.value.itemattributeId,this.itemMasterEditParams.value.index);
                this.EditItemAddModal.close();
                // this.router.navigate(['/access-module/inventory/item-master-list-new']);
            } else if (rData.status === 'Duplicate') {
                this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
                this.isSubmitForm = false;
                this.is_btn_active = false;
            }
        });
    }

    removePurchaseRow(item: any, index: number): void {
        if (item.value.purchaseorderitem != '') {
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
                    if (this.purchaseItems.length > 1) {
                        if (item.value.purchaseitemId) {
                            let index = this.finalpurchaseItems.findIndex((eachitem) => eachitem.purchaseitemId == item.value.purchaseitemId);
                            let index1 = this.savedPurchaseItems.findIndex((eachitem) => eachitem.purchaseitemId == item.value.purchaseitemId);
                            this.finalpurchaseItems[index].purchaseitemdeleteFlag = true;
                            this.savedPurchaseItems[index1].purchaseitemdeleteFlag = true;
                        }
                        this.purchaseItems.removeAt(index);
                        this.updateNetAmount();
                    }
                }
            });
        } else {
            if (this.purchaseItems.length > 1) {
                if (item.value.purchaseitemId) {
                    let index = this.finalpurchaseItems.findIndex((eachitem) => eachitem.purchaseitemId == item.value.purchaseitemId);
                    this.finalpurchaseItems[index].purchaseitemdeleteFlag = true;
                }
                this.purchaseItems.removeAt(index);
                this.updateNetAmount();
            }
        }
    }

    changeServer(data: any) {
        if (this.tab.toLowerCase() === 'purchase') {
            this.purchasePagination.page = data.current_page;
            this.purchasePagination.size = data.pagesize;
            this.loadHistory(this.selectedItemWrapper, 'purchase', true);
        } else if (this.tab.toLowerCase() === 'sales') {
            this.salesPagination.page = data.current_page;
            this.salesPagination.size = data.pagesize;
            this.loadHistory(this.selectedItemWrapper, 'sales', true);
        }
    }

    togglePurchasePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
        this.loadHistory(item, 'purchase', preserveTab);
    }

    toggleSalesPreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
        this.loadHistory(item, 'sales', preserveTab);
    }

    private loadHistory(item: any, type: 'purchase' | 'sales', preserveTab: boolean = false): void {
        this.selectedItemWrapper = item;
        this.averagePrice = item.value.purchaseorderitemId.itemasterAverageprice;
        this.selectedItem = item.value;
        this.isHistoryLoading = true;
        this.poHistory = true;
        if (item.value.newItemFlag) {
            if (type === 'purchase') this.purchaseHistoryList = [];
            if (type === 'sales') this.salesHistoryList = [];
            this.appService.createToast(`No ${type} history found`, 'danger');
            this.isHistoryLoading = false;
            return;
        }
        this.service.getItem_transaction_details_by_masterId({
            itemMasterId: item.value.itemasterId,
            companyId: this.createPurchaseParams.value.purchaseCompanyId,
            page: this.filteredParams.page - 1,
            size: this.filteredParams.size,
        }).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.poHistory = false;
                const purchaseHistory = rData.data.purchaseHistory;
                const purchaseReturnHistory = rData.data.purchaseReturnHistory;
                this.totalRowsPO = purchaseHistory.totalElements;
                this.purchaseTotal = rData.data.totalPurchaseCostSumPO;
                this.purchaseHistoryList = purchaseHistory.content.map((item: any) => ({
                    ...item,
                    supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
                    costsheetNumber: this.capitalize(item.costsheetInvoiceNumber),
                    costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
                    Qty: item.costsheetItems[0].costsheetItemQuantity,
                    type: 0,
                    referenceNo: item.costsheetSupplierInvoiceNumber
                }));
                purchaseReturnHistory.content.forEach((item: any) => {
                    this.purchaseHistoryList.push({
                        ...item,
                        supplierName: item.costsheetReturnCostSheet?.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierDisplayName || 'Unknown Supplier',
                        costsheetNumber: this.capitalize(item.costsheetReturnInvoiceNumber),
                        costsheetUpdatedOn: this.formatDate(item.costsheetReturnDate),
                        Qty: -item.costsheetReturnItems[0].csReturnItemQuantity,
                        type: 1,
                        referenceNo: item.costsheetReturnCostSheet?.costsheetInvoiceNumber
                    });
                });
                const saleHistory = rData.data.saleHistory;
                this.totalRowsSO = saleHistory.totalElements;
                this.salesTotal = rData.data.totalUnitCostSumSO;
                this.salesHistoryList = saleHistory.content.map((item: any) => ({
                    ...item,
                    customerName: item.salesorderCustomer.customerContactName
                        ? item.salesorderCustomer.customerContactName
                        : item.salesorderCustomer.customerCompanyName,
                    salesorderInvoiceDate: this.formatDate(item.salesorderInvoiceDate),
                }));
                this.updateStockAndPrice(item, rData);
                this.isHistoryLoading = false;
                if (!preserveTab) this.PreviousHistoryModal.open();
            } else {
                this.isHistoryLoading = false;
                this.appService.createToast(`Can't fetch ${type} details`, 'danger');
            }
        });
    }

    private updateStockAndPrice(item: any, rData: any): void {
        if (item.value.purchaseorderitemId.itemasterAverageprice) {
            const filteredRow = this.salesMarginData.find(
                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                    row.marginType === 1 &&
                    item.value.purchaseorderitemId.itemasterAverageprice >= row.marginLimitStart &&
                    item.value.purchaseorderitemId.itemasterAverageprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : '0';
        }
        this.partnumber = item.value.purchaseorderitemId.itemasterNumber;
        this.brandname = item.value.brandName;
        this.presentStock = rData.data.totalStock;
        this.newStock = this.presentStock + parseFloat(item.value.purchaseitemQuantity);
        this.presentAvgcost = item.value.purchaseorderitemId.itemasterAverageprice
            ? item.value.purchaseorderitemId.itemasterAverageprice.toFixed(2)
            : 0.0;
        this.newAvgcost = parseFloat(
            (
                (item.value.purchaseorderitemId.itemasterAverageprice * this.presentStock +
                    item.value.purchaseitemUnitcost * item.value.purchaseitemQuantity) /
                (this.presentStock + parseFloat(item.value.purchaseitemQuantity))
            ).toFixed(2)
        );
        this.presentRSP = (
            item.value.purchaseorderitemId.itemasterAverageprice * parseFloat(this.salesMargin) +
            item.value.purchaseorderitemId.itemasterAverageprice
        ).toFixed(2);
        this.newRSP = (this.newAvgcost * parseFloat(this.salesMargin) + this.newAvgcost).toFixed(2);
        this.typename = item.value.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueCode;
    }

    onChanges(): void {
        this.purchaseItems.controls.forEach((control, index) => {
            const quantityControl = control.get('purchaseitemQuantity');
            const unitCostControl = control.get('purchaseitemUnitcostView');
            quantityControl?.valueChanges.subscribe(() => {
                this.updateAmount(index);
            });
            unitCostControl?.valueChanges.subscribe(() => {
                this.updateAmount(index);
            });
        });
    }

    updateAmount(index: number) {
        const purchaseGroup = this.purchaseItems.at(index) as FormGroup;
        const quantity = purchaseGroup.get('purchaseitemQuantity')?.value || 1;
        const unitCost = purchaseGroup.get('purchaseitemUnitcost')?.value || 0;
        const amount = (quantity * unitCost).toFixed(2);
        purchaseGroup.get('amount')?.setValue(amount, { emitEvent: false });
        this.updateNetAmount();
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

    updateNetAmount() {
        const totalAmount = this.purchaseItems.controls.reduce((acc, control) => {
            const amountValue = parseFloat(control.get('purchaseitemUnitcost')?.value) * parseFloat(control.get('purchaseitemQuantity')?.value) || 0;
            return acc + amountValue;
        }, 0);
        const formattedTotalAmount = isNaN(totalAmount) ? 0 : totalAmount.toFixed(2);
        this.createPurchaseParams.get('purchaseorderTotal')?.setValue(formattedTotalAmount, { emitEvent: false });
        this.createPurchaseParams
            .get('purchaseorderTotalView')
            ?.setValue(this.formatPrice(Number(formattedTotalAmount), this.pricestandardData['priceStandardName'], false), { emitEvent: false });
        let discount = this.createPurchaseParams.get('purchaseorderDiscountView')?.value;
        console.log('-----------dis----------', discount);
        discount = discount === '' || !_isNumberValue(discount) ? '' : this.parseFormattedPrice(discount, this.pricestandardData['priceStandardName']);
        // if (discount > totalAmount) {
        //   discount = totalAmount;
        //   this.createPurchaseParams.get('purchaseorderDiscount')?.setValue(discount.toFixed(2), { emitEvent: false });
        //   this.createPurchaseParams.get('purchaseorderDiscountView')?.setValue(this.formatPrice(Number(discount), this.pricestandardData['priceStandardName'], false), { emitEvent: false });
        //   this.appService.createToast('Discount cannot exceed the total amount.', 'warning');
        // } else {
        //   this.createPurchaseParams.patchValue({
        //     purchaseorderDiscount: discount ? discount.toFixed(2) : 0,
        //     purchaseorderDiscountView: this.formatPrice(Number(discount), this.pricestandardData['priceStandardName'], false),
        //   }, { emitEvent: false });
        // }
        const vat = (((totalAmount - discount) * parseFloat(this.vat)) / 100).toFixed(2);
        this.createPurchaseParams.patchValue(
            {
                purchaseorderVAT: vat ? vat : 0,
                purchaseorderVATView: vat ? this.formatPrice(Number(vat), this.pricestandardData['priceStandardName'], false) : '0.00',
            },
            { emitEvent: false }
        );
        const netAmount = totalAmount - discount + parseFloat(vat);
        let advanceAmount = 0;
        if (this.createPurchaseParams.get('isAdvancerequired')?.value) {
            const advancePercentage = parseFloat(this.createPurchaseParams.get('advancePercentage')?.value) || 0;
            advanceAmount = (netAmount * advancePercentage) / 100;
        }
        const roundedOff = this.createPurchaseParams.get('purchaseorderRoundoff')?.value;
        let finalAmount: number;
        if (roundedOff === null || roundedOff === '' || roundedOff === '0.00') {
            finalAmount = netAmount;
        } else {
            finalAmount = netAmount - parseFloat(roundedOff);
        }
        this.createPurchaseParams.patchValue(
            {
                finalNetAmountView: this.formatPrice(finalAmount, this.pricestandardData['priceStandardName'], false),
                purchaseNetAmount: netAmount.toFixed(2),
                purchaseAdvanceAmount: advanceAmount.toFixed(2),
                purchaseAdvanceAmountView: this.formatPrice(Number(advanceAmount), this.pricestandardData['priceStandardName'], false),
                purchaseNetAmountView: this.formatPrice(netAmount, this.pricestandardData['priceStandardName'], false),
            },
            { emitEvent: false }
        );
    }

    converttocostsheet() {
        if (this.createPurchaseParams.get('isWIPNumber')?.value && !this.createPurchaseParams.get('purchaseorderWIP')?.value) {
            Swal.fire({
                icon: 'error',
                title: 'Missing WIP Number',
                text: 'Please enter a WIP Number before converting to a cost sheet.',
                confirmButtonText: 'OK',
                customClass: {
                    popup: 'sweet-alert-popup',
                },
            });
            return;
        }
        Swal.fire({
            icon: 'warning',
            title: 'Convert to Cost Sheet?',
            text: 'This action will finalize the cost sheet and changes cannot be undone. Do you want to proceed?',
            showCancelButton: true,
            confirmButtonText: 'CONVERT',
            cancelButtonText: 'CANCEL',
            reverseButtons: true,
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup',
            },
        }).then((result) => {
            if (result.value) {
                this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-create'], {
                    queryParams: { param: btoa(btoa(this.createPurchaseParams.value.purchaseorderId)) },
                });
            }
        });
    }

    changeStatus(event: any) {
        this.isSubmitForm = this.isValid = true;
        if (this.createPurchaseParams.valid) {
            if (this.createPurchaseParams.get('purchaseorderStatus')?.value != 2 && event != 8) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Send to Admin Approval ?',
                    text: 'No more changes can be made after submitting for admin approval. Do you want to proceed?',
                    showCancelButton: true,
                    confirmButtonText: 'PROCEED',
                    cancelButtonText: 'CANCEL',
                    reverseButtons: true,
                    padding: '2em',
                    customClass: {
                        popup: 'sweet-alert-popup',
                    },
                }).then((result: any) => {
                    if (result.value) {
                        if (this.createPurchaseParams.get('purchaseorderStatus')?.value == 0) {
                            this.createPurchaseParams.get('purchaseorderStatus')?.setValue(event, { emitEvent: false });
                        }
                        if (event == 1) {
                            this.createPurchaseOrder(0);
                        }
                    }
                });
            } else if (event == 8) {
                this.createPurchaseParams.patchValue({
                    purchaseorderStatus: 8,
                });
                this.createPurchaseOrder(0);
            } else {
                if (this.createPurchaseParams.controls['isWIPNumber'].value == true && this.createPurchaseParams.controls['purchaseorderWIP'].value !== '') {
                    this.createPurchaseParams.patchValue({
                        purchaseorderStatus: 4,
                    });
                }
                this.createPurchaseOrder(0);
            }
        } else {
            this.isValid = false;
            this.isSubmitForm = false;
            this.logFormValidationErrors(this.createPurchaseParams);
            this.appService.createToast('Enter Required Fields', 'error');
        }
    }

    getUnitCost(item: any): string {
        const unitCost = item.get('purchaseitemUnitcost')?.value || 0;
        let formatedunitCost = this.formatPrice(Number(unitCost), this.pricestandardData['priceStandardName'], false);
        return formatedunitCost;
    }

    getVatCost(item: any): string {
        const vatCost = item.get('purchaseitemVATView')?.value || 0;
        let formatedvatCost = this.formatPrice(Number(vatCost), this.pricestandardData['priceStandardName'], false);
        return formatedvatCost;
    }

    getSubTotal(item: any): String {
        const quantity = item.get('purchaseitemQuantity')?.value || 0;
        const unitCost = item.get('purchaseitemUnitcost')?.value || 0;
        const subTotal = quantity * unitCost;
        return this.formatPrice(subTotal, this.pricestandardData['priceStandardName']);
    }

    getTotal(item: any): string {
        const quantity = item.get('purchaseitemQuantity')?.value || 0;
        const unitCost = item.get('purchaseitemUnitcost')?.value || 0;
        const subTotal = quantity * unitCost;
        const total = this.createPurchaseParams.value.purchaseorderSupplier.supplierIsVAT ? subTotal + (subTotal * parseFloat(this.vat)) / 100 : subTotal;
        let formatedtotal = this.formatPrice(Number(total), this.pricestandardData['priceStandardName'], false);
        return formatedtotal;
    }

    getStandardPriceParams(item: any): string {
        const purchaseorderStandard = item ? item : 0;
        let formatedtotal = this.formatPrice(Number(purchaseorderStandard), this.pricestandardData['priceStandardName'], false);
        return formatedtotal;
    }

    onCustomFieldValueChange(eachItem: any, attributeId: any, index: number) {
        const newItems = this.createPurchaseParams.value.purchaseItems;
        const i = newItems.findIndex(
            (item: any) =>
                item.purchaseorderitem === eachItem.controls.purchaseorderitem.value &&
                item.purchaseitembrand === eachItem.controls.purchaseitembrand.value &&
                item.purchaseitemValueId === newItems[index].purchaseitemValueId
        );
        const Itemdupes = newItems.filter(
            (item: any) =>
                item.purchaseorderitem === eachItem.controls.purchaseorderitem.value &&
                item.purchaseitembrand === eachItem.controls.purchaseitembrand.value &&
                item.purchaseitemValueId === newItems[index].purchaseitemValueId
        );
        const savedItems = this.savedPurchaseItems || [];
        const isDuplicateInSavedItems = savedItems.some(
            (item: any) =>
                this.toUpperCase(item.purchaseorderitemId.itemasterNumber) === this.toUpperCase(eachItem.value.purchaseorderitemId.itemasterNumber) &&
                item.purchaseorderitemId.itemasterBrandId.brandId === eachItem.value.purchaseitembrand &&
                item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId === eachItem.value.purchaseitemValueId &&
                item.purchaseitemdeleteFlag == false
        );
        if (i === index && !isDuplicateInSavedItems && Itemdupes.length == 1) {
            let attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
            attributeDetails.itemattributeParentId = { attributeId: attributeId };
            let attributevalueDetails = attributeDetails.attributeValueItems.find((item: any) => item.attributevalueId === newItems[index].purchaseitemValueId);
            attributeDetails.itemattributeValueId = {
                attributevalueId: newItems[index].purchaseitemValueId,
                attributevalueContent: attributevalueDetails.attributevalueContent,
            };
            let attrArray = [];
            attrArray.push(attributeDetails);
            const purchaseOrderItemIdControl = eachItem.get('purchaseorderitemId') as FormGroup;
            if (purchaseOrderItemIdControl) {
                purchaseOrderItemIdControl.patchValue({
                    ...purchaseOrderItemIdControl.value,
                    itemAttribute: attrArray,
                });
            }
            let temp_data = {
                itemMasterId: eachItem.value.purchaseorderitemId.itemasterNumber,
                itemBrandId: eachItem.value.purchaseitembrand,
                itemUnitId: eachItem.value.purchaseorderitemId.itemUnitId,
                attributeId: attributeId,
                attributevalueId: newItems[index].purchaseitemValueId,
                companyId: this.createPurchaseParams.value.purchaseCompanyId,
            };
            this.service.purchase_item_price(temp_data).subscribe((rData: any) => {
                if (rData.status === 'Success' && rData.data.length > 0) {
                    const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
                    salesItems.at(index).patchValue({
                        itemasterId: rData.data[0].itemasterId,
                    });
                    let itemVat = (
                        (parseFloat(rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0) * parseFloat(this.vat)) /
                        100
                    ).toFixed(2);
                    const itemVatView = Number(this.formatPrice(Number(itemVat), this.pricestandardData['priceStandardName'], false));
                    eachItem.patchValue({
                        purchaseitemUnitcost: rData.data[0].itemasterAverageprice ? rData.data[0].itemasterAverageprice : 0,
                        purchaseitemVAT: itemVat ? itemVat : 0,
                        newItemFlag: false,
                        purchaseitemUnitcostView: rData.data[0].itemasterAverageprice
                            ? this.formatPrice(Number(rData.data[0].itemasterAverageprice), this.pricestandardData['priceStandardName'], false)
                            : '0.00',
                        purchaseitemVATView: isNaN(itemVatView) ? 0.0 : itemVatView,
                    });
                    if (purchaseOrderItemIdControl) {
                        purchaseOrderItemIdControl.patchValue({
                            ...purchaseOrderItemIdControl.value,
                            itemasterId: rData.data[0].itemasterId,
                            itemasterAverageprice: rData.data[0].itemasterAverageprice,
                            itemasterBaseprice: rData.data[0].itemasterBaseprice,
                        });
                    }
                } else {
                    eachItem.patchValue({
                        purchaseitemUnitcost: 0,
                        purchaseitemVAT: 0.0,
                        newItemFlag: true,
                        purchaseitemVATView: '0.00',
                        purchaseitemUnitcostView: '0.00',
                    });
                    if (purchaseOrderItemIdControl) {
                        purchaseOrderItemIdControl.patchValue({
                            ...purchaseOrderItemIdControl.value,
                            itemasterId: 0,
                        });
                    }
                }
            });
        } else {
            this.appService.createToast('Duplicate Item Detected', 'warning');
            const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
            purchaseItems.at(index).patchValue({
                purchaseitemValueId: '',
            });
        }
        this.updateNetAmount();
    }

    onBrandChange(brandId: any, index: any, partNumber: any) {
        const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
        salesItems.at(index).patchValue({
            purchaseitemUnitcost: 0,
            purchaseitemVAT: 0,
            purchaseitemVATView: '0.00',
            purchaseitemUnitcostView: '0.00',
            purchaseitemValueId: '',
            attributeList: [],
        });
        let itemNumber = this.createPurchaseParams
            .get('purchaseItems')
            ?.value.filter((item: any) => item.purchaseorderitem === partNumber && item.attributeList.length == 0)[0].purchaseorderitemId.itemasterNumber;
        let unit = salesItems.at(index).value?.purchaseorderitemId?.itemasterUnitId?.unitID;
        this.itemasterService.getItemcheckByPartNumberBrandAndUnit({ partNumber: itemNumber, brandId: brandId, companyId: this.createPurchaseParams.value.purchaseCompanyId, unitId: unit }).subscribe((rdata: any) => {
            if (rdata.status === 'Success') {

                salesItems.at(index).patchValue({
                    itemasterId: rdata.data.itemasterId,
                    brandName: rdata.data.brandName
                });
            }
        });
        if (brandId) {
            this.itemasterService
                .getItemTypeListByPartNumnberAndBrand({
                    partNumber: itemNumber,
                    brandId: brandId,
                    companyId: this.createPurchaseParams.value.purchaseCompanyId,
                    unitId: unit
                })
                .subscribe((rdata: any) => {
                    if (rdata.status === 'Success') {
                        const outputsMap = new Map<number, { attributeId: number; attributeValueItems: any[] }>();
                        rdata.data.forEach((item: { itemattributeParentId: { attributeId: number }; itemattributeValueId: { attributevalueId: number } }) => {
                            const { itemattributeParentId, itemattributeValueId } = item;
                            const existingAttribute = outputsMap.get(itemattributeParentId.attributeId);
                            if (existingAttribute) {
                                if (!existingAttribute.attributeValueItems.some((v) => v.attributevalueId === itemattributeValueId.attributevalueId)) {
                                    existingAttribute.attributeValueItems.push(itemattributeValueId);
                                }
                            } else {
                                outputsMap.set(itemattributeParentId.attributeId, {
                                    ...itemattributeParentId,
                                    attributeValueItems: [itemattributeValueId],
                                });
                            }
                        });
                        this.purchaseItems.controls[index].patchValue({
                            attributeList: Array.from(outputsMap.values()),
                            purchaseitemValueId: '',
                        });
                    }
                });
        } else {
            const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
            salesItems.at(index).patchValue({
                salesitembrand: '',
                attributeList: [],
            });
        }
    }

    createPurchaseOrder(status: number) {
        this.isSubmitForm = this.isValid = true;
        let finalNetAmount = parseFloat(this.createPurchaseParams.value.finalNetAmountView.toString().replace(/,/g, '')) || 0;
        let creditLimit = parseFloat(this.supplierCreditLimit) || 0;
        let supplierCreditReached = parseFloat(this.supplierCreditLReached) || 0;
        let remainingCredit = supplierCreditReached ? creditLimit - supplierCreditReached : creditLimit;
        let formValue = this.createPurchaseParams.value;
        if (formValue.purchaseorderTransactionType === 'Credit') {
            formValue.purchaseorderTransactionType === 0;
            this.createPurchaseParams.patchValue({
                purchaseorderTransactionType: 0,
            });
        } else if (formValue.purchaseorderTransactionType === 'Cash') {
            formValue.purchaseorderTransactionType === 1;
            this.createPurchaseParams.patchValue({
                purchaseorderTransactionType: 1,
            });
        }
        this.is_btn_active = true;
        if (this.createPurchaseParams.valid) {
            this.showPrint = true;
            switch (this.submitAction) {
                case 'create':
                case 'update':
                    this.createPurchaseParams.patchValue({
                        purchaseorderStatus: 8,
                    });
                    break;
                case 'draft-create':
                case 'draft-update':
                    this.createPurchaseParams.patchValue({
                        purchaseorderStatus: 0,
                    });
                    break;
            }
            if (this.purchaseId == 0) {
                this.service.purchase_order_creation(this.createPurchaseParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success') {
                        if (this.createPurchaseParams.value.purchaseorderStatus == 1) {
                            if (
                                this.createPurchaseParams.value.purchaseorderTransactionType != 1 &&
                                this.supplierIscreditallowed &&
                                finalNetAmount > remainingCredit
                            ) {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('NB: Credit Limit Exceeded. Purchase Order Sent To Admin Approval', 'danger');
                            } else {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('Purchase Order Sent To Admin Approval', 'success');
                            }
                        } else if (this.createPurchaseParams.value.purchaseorderStatus == 0) {
                            if (
                                this.createPurchaseParams.value.purchaseorderTransactionType != 1 &&
                                this.supplierIscreditallowed &&
                                finalNetAmount > remainingCredit
                            ) {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('NB: Credit Limit Exceeded. Purchase Order Saved As Draft', 'danger');
                            } else {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('Purchase Order Saved As Draft', 'success');
                            }
                        } else {
                            if (
                                this.createPurchaseParams.value.purchaseorderTransactionType != 1 &&
                                this.supplierIscreditallowed &&
                                finalNetAmount > remainingCredit
                            ) {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('NB: Credit Limit Exceeded. Purchase Order Created Successfully', 'danger');
                            } else {
                                this.router.navigate(['/access-module/purchase/purchase-list']);
                                this.appService.createToast('Purchase Order Created Successfully', 'success');
                            }
                        }
                    } else if (rData.statusCode === 1008) {
                        this.isSubmitForm = false;
                        this.isValid = false;
                        this.appService.createToast('Enter Required Fields', 'error');
                    } else {
                        this.isSubmitForm = false;
                        this.isValid = false;
                        this.appService.createToast('Enter Required Fields', 'error');
                    }
                });
            } else {
                const purchaseItemsFormArray = this.createPurchaseParams.get('purchaseItems') as FormArray;
                const itemsToPush = this.finalpurchaseItems.filter((item) => item.purchaseitemdeleteFlag === true);
                
                itemsToPush.forEach((item) => {
                    const vat = Number(item.purchaseitemVAT);
                    const purchaseItemFormGroup = this.fb.group({
                        purchaseitemId: [item.purchaseitemId],
                        purchaseorderitem: [item.purchaseorderitemId.itemasterNumber],
                        purchaseitembrand: [item.purchaseorderitemId.itemasterBrandId.brandId],
                        purchaseitemValueId: [item.purchaseorderitemId.itemAttribute[0].itemattributeValueId.attributevalueId],
                        purchaseorderitemId: [item.purchaseorderitemId],
                        purchaseitemQuantity: [item.purchaseitemQuantity.toFixed(2), Validators.required],
                        purchaseitemUnitcost: [item.purchaseitemUnitcost, Validators.required],
                        purchaseitemVAT: [vat !== 0 ? vat.toFixed(2) : 0.0],
                        amount: [(item.purchaseitemUnitcost * item.purchaseitemQuantity + parseFloat(item.purchaseitemVAT)).toFixed(2)],
                        purchaseitemCreatedBy: [item.purchaseitemCreatedBy],
                        purchaseitemCreatedOn: [item.purchaseitemCreatedOn],
                        purchaseitemUpdatedBy: [item.purchaseitemUpdatedBy],
                        purchaseitemUpdatedOn: [item.purchaseitemUpdatedOn],
                        purchaseitemdeleteFlag: [item.purchaseitemdeleteFlag],
                    });
                    purchaseItemsFormArray.push(purchaseItemFormGroup);
                });
                this.service.purchase_order_update(this.createPurchaseParams.value).subscribe((rData: any) => {
                    if (rData.status === 'Success' && formValue.purchaseorderStatus != 4 && formValue.purchaseorderStatus != 1) {
                        this.router.navigate(['/access-module/purchase/purchase-list']);
                        this.appService.createToast('Purchase Order Updated Successfully', 'success');
                    } else if (rData.status === 'Success' && formValue.purchaseorderStatus == 1) {
                        this.router.navigate(['/access-module/purchase/purchase-list']);
                        this.appService.createToast('Purchase Order Sent To Admin Approval', 'success');
                    } else if (rData.status === 'Success' && formValue.purchaseorderStatus == 4) {
                        this.appService.createToast('WIP Number Updated Successfully & Purchase Order has been confirmed', 'success');
                    } else if (rData.statusCode === 1008) {
                        this.isSubmitForm = false;
                        this.isValid = false;
                        this.appService.createToast('Enter Required Fields', 'error');
                    } else {
                        this.isSubmitForm = false;
                        this.isValid = false;
                        this.appService.createToast('Enter Required Fields', 'error');
                    }
                });
            }
        } else {
            this.is_btn_active = this.isValid = false;
            this.appService.createToast('Enter Required Fields', 'error');
            this.logFormValidationErrors(this.createPurchaseParams);
        }
        this.is_btn_active = false;
    }

    print() {
        this.service.purchaseOrderPrint({ purchaseId: this.purchaseId }).subscribe((blob) => {
            const url = window.URL.createObjectURL(blob);
            const pdfWindow = window.open(url, '_blank');
            if (pdfWindow) {
                pdfWindow.onload = () => {
                    pdfWindow.print();
                };
            }
        });
    }

    logFormValidationErrors(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach((key: string) => {
            const control = formGroup.get(key);
            if (control && control.invalid) {
                const errors = control.errors;
                console.log('Field: ${key}, Errors:', errors);
            }
        });
    }

    onDiscard(event: any) {
        if (this.createPurchaseParams.dirty) {
            Swal.fire({
                icon: 'warning',
                title: 'Discard this Purchase Order?',
                text: 'The changes may not be saved and redirect to purchase order list. Do you want to proceed?',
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
                    this.router.navigate(['/access-module/purchase/purchase-list']);
                }
            });
        } else {
            this.router.navigate(['/access-module/purchase/purchase-list']);
        }
    }

    changeTab(tabName: any) {
        this.tab = tabName;
    }

    calculateFinalAmount() {
        const roundedOff = this.createPurchaseParams.get('purchaseorderRoundoff')?.value;
        const purchaseNetAmount = parseFloat(this.createPurchaseParams.get('purchaseNetAmountView')?.value.replace(/,/g, ''));
        let finalAmount: number;
        if (roundedOff === null || roundedOff === '' || roundedOff === '0.00') {
            finalAmount = purchaseNetAmount;
        } else {
            finalAmount = purchaseNetAmount + parseFloat(roundedOff);
        }
        this.createPurchaseParams.patchValue({
            purchaseorderRoundoff: roundedOff,
            finalNetAmountView: finalAmount.toFixed(2),
        });
    }

    onFriendlyDecimalInput(event: Event): void {
        const inputElement = event.target as HTMLInputElement;
        let value = inputElement.value;
        value = value.replace(/[^0-9.-]/g, '');
        value = value.replace(/(?!^)-/g, '');
        inputElement.value = value;
    }

    onInputBlur(event: Event): void {
        const inputElement = event.target as HTMLInputElement;
        let value = inputElement.value;
        if (!isNaN(parseFloat(value))) {
            const num = parseFloat(value);
            value = num.toFixed(2);
        } else {
            value = '0.00';
        }
        inputElement.value = value;
        this.createPurchaseParams.get('purchaseorderRoundoff')?.setValue(value);
        this.calculateFinalAmount();
    }

    copyToClipboard(text: any): void {
        navigator.clipboard
            .writeText(text)
            .then(() => {
                this.appService.createToast('Copied to clipboard!', 'success');
            })
            .catch((err) => {
                this.appService.createToast('Failed to copy!', 'error');
                console.error('Error copying to clipboard:', err);
            });
    }

    focusNextInput(index: number) {
        setTimeout(() => {
            const nextField = this.nextFields.toArray()[index];
            if (nextField) {
                nextField.focus();
            }
        }, 100);
    }

    getAllEmailTemplateList() {
        this.service.getAllEmailTemplate({ emailTempSourceType: 1, "companyId": this.createPurchaseParams.value.purchaseCompanyId }).subscribe((rData: any) => {
            if (rData.data && rData.data.length > 0) {
                this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 1);
            }
        });
    }

    showMessage(msg = '', type = 'success') {
        const toast: any = Swal.mixin({
            toast: true,
            position: 'top',
            showConfirmButton: true,
            timer: 6000,
            timerProgressBar: true,
            customClass: {
                container: 'toast',
            },
        });
        toast.fire({
            icon: type,
            title: msg,
            padding: '10px 20px',
        });
    }

    navigatetoEmail() {
        if (this.templateList.length != 0) {
            if (!this.companySmtpHost || !this.companySmtpPort) {
                this.appService.createToast("Please fill all the Company's SMTP details before proceeding to mail.", 'error');
            } else {
                if (!this.purchaseId) {
                    console.error('Error: purchaseId is undefined or null.');
                }
                try {
                    const encryptedpurchaseId = CryptoJS.AES.encrypt(String(this.purchaseId), environment.secret_key).toString();
                    this.router.navigate(['/access-module/purchase/email-po'], { queryParams: { purchaseId: encryptedpurchaseId } });
                } catch (error) {
                    console.error('Encryption error:', error);
                    this.appService.createToast('Encryption failed.', 'error');
                }
            }
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'No Email Templates',
                text: 'No email templates are available for purchase emails. Please define at least one before proceeding.',
                confirmButtonText: 'OK',
                padding: '2em',
                customClass: { popup: 'sweet-alert-popup' },
            });
        }
    }

    removeSpaces() {
        const control = this.itemMasterParams.get('itemasterNumber');
        if (control) {
            const noSpaces = control.value?.replace(/\s+/g, '') || '';
            control.setValue(noSpaces);
        }
    }

    onPaste(event: ClipboardEvent): void {
        event.preventDefault();
        const clipboardData = event.clipboardData?.getData('text') || '';
        const cleaned = clipboardData.replace(/\s+/g, '').slice(0, 30); // remove spaces & trim to maxlength
        this.itemMasterParams.get('itemasterNumber')?.setValue(cleaned);
    }

    onSubItemChange(partNumber: any): void {
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchPartNumber.next(partNumber);
            this.searchSubject.next(partNumber);
        }
    }

    openSearchItemModal(index: number) {
        const selectComponent = this.salesItemSelects.toArray()[index];
        if (selectComponent) {
            this.selectedRowIndex = index;
            selectComponent.close();
        }
        this.PartSearchModal.open();
        setTimeout(() => {
            this.supersededInput.nativeElement.focus();
        }, 0);
    }

    selectHighlightedItem(select: any) {
        if (select && select.itemsList && select.itemsList.markedItem) {
            select.select(select.itemsList.markedItem);
        }
    }

    onPartNumberChange(itempartnumber: any) {
        if (itempartnumber) {
            this.itemasterService
                .getItemMasterListByPartNumberAndcompany({
                    companyId: this.createPurchaseParams.value.purchaseCompanyId,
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
                                        row.marginType === 1 &&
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
                                        row.marginType === 1 && item.itemasterBaseprice >= row.marginLimitStart && item.itemasterBaseprice <= row.marginLimitEnd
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
                                itemCompanyName: this.capitalize(item.itemasterCompany.companyName),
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
                .getSupersededItemDetails({ itemasterNumber: itempartnumber.itemasterNumber, companyId: this.createPurchaseParams.value.purchaseCompanyId })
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

    onCheckboxChange(index: number) {
        // if (this.selectedIndex === index) {
        //   this.selectedIndex = 0;
        // } else {
        //   this.selectedIndex = index;
        // }
        // this.PartSearchModal.close();
    }

    onKeyDownModal(event: KeyboardEvent): void {
        const maxIndex = this.testtableData.length - 1;
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (this.selectedIndex < maxIndex) {
                this.selectedIndex++;
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (this.selectedIndex > 0) {
                this.selectedIndex--;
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
            .getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber, companyId: this.createPurchaseParams.value.purchaseCompanyId })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.brandList = rdata.data;
                }
            });
        this.itemasterService
            .getItemTypeListByPartNumnberAndBrand({
                partNumber: itemMaster.itemasterNumber,
                brandId: itemMaster.itemasterBrandId?.brandId,
                companyId: this.createPurchaseParams.value.purchaseCompanyId,
            })
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.setattributeValueId(itemMaster.valueId, this.selectedRowIndex, itemMaster.itemasterNumber, itemMaster.itemasterBrandId.brandId);
                }
            });
        // this.itemasterService
        //     .getSaleItemDetails({
        //         partNumber: itemMaster.itemasterNumber,
        //         brandId: itemMaster.itemasterBrandId?.brandId,
        //         valueId: itemMaster.valueId,
        //         branchId: this.createPurchaseParams.value?.purchaseBranchId,
        //         unitId: itemMaster?.itemasterUnitId?.unitID,
        //     })
        //     .subscribe((rdata: any) => {
        //         if (rdata.status == 'Success') {
        //                 // salesItems.at(this.selectedRowIndex).patchValue({
        //                 //     salesitemitemmaster: { iteminventoryId: rdata.data.iteminventoryId, itemMaster },
        //                 // });
        //         }
        //     });
        this.updateNetAmount();
        const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
        salesItems.at(this.selectedRowIndex).patchValue({
            purchaseorderitemId: itemMaster,
            purchaseorderitem: itemMaster.itemasterId,
            purchaseitemName: itemMaster.itemasterName,
            purchaseitembrand: itemMaster.itemasterBrandId?.brandId,
            purchaseitemValueId: itemMaster.valueId,
            itemAttribute: itemMaster.itemAttribute,
        });
        this.focusNextInput(this.selectedRowIndex);
        this.PartSearchModal.close();
        this.itemPartNumber = null;
        this.testtableData = [];
    }

    get formArray(): FormArray {
        return this.form.get('rows') as FormArray;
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
}
