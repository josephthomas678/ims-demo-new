import { Component, OnInit, QueryList, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectComponent } from '@ng-select/ng-select';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-branchtransfer-request',
    templateUrl: './branchtransfer-request.component.html',
    styleUrls: ['./branchtransfer-request.component.css'],
})
export class BranchtransferRequestComponent implements OnInit {

    @ViewChildren('salesItemSelect') salesItemSelects!: QueryList<NgSelectComponent>;
    @ViewChildren('nextField') nextFields!: QueryList<NgSelectComponent>;
    branchTransfer!: FormGroup;
    isSubmitForm = false;
    companyList: any[] = [];
    branchList: any[] = [];
    ItemattributeList: any[] = [];
    userRoleLevel: number = 1;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    vat: string = '0';
    itemList: any[] = [];
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    brandList: any[] = [];
    itembrandList: any[] = [];
    attributeList: any[] = [];
    pricestandardData: any;
    savedBranchItems: any[] = [];
    isFirstLoad = true;
    isValid: boolean = false;
    customerList: any[] = [];
    selectedCustomer: any;

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        public itemasterService: ItemMasterService,
        private appService: AppService,
        private router: Router
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        this.branchTransfer = this.fb.group({
            branchTransferId: [''],
            companyId: ['', [Validators.required]],
            sourcecompanyId: ['', [Validators.required]],
            company: [Object],
            bTransferSourcebranchId: ['', [Validators.required]],
            bTransferDestinationbranchId: ['', [Validators.required]],
            branch: [Object],
            branchItems: this.fb.array([]),
            bTransferCustomer: [Object],
            branchCustomerId: ['', [Validators.required, Validators.min(0)]],
            bTransferStatus:[0]
        });
        if (this.userRoleLevel == 5) {

            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.branchTransfer.patchValue({
                companyId: this.selectedCompanyId,
                sourcecompanyId: this.selectedCompanyId,
                bTransferDestinationbranchId: this.selectedBranchId
            });
            this.onCompanyChange(this.selectedCompanyId);
            this.getDatasForPurchase(this.selectedCompanyId);
        } else if(this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            //  this.getDatasForPurchase(this.selectedCompanyId);
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.branchTransfer.patchValue({
                companyId: this.selectedCompanyId,
                sourcecompanyId: this.selectedCompanyId,
            });
        this.getDatasForPurchase(this.selectedCompanyId);
        }
    }

    onKeyDown(event: KeyboardEvent) {
        if (event.key === 'Enter') {
            event.preventDefault();
        }
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }

    focusNextInput(index: number) {
        setTimeout(() => {
            const nextField = this.nextFields.toArray()[index];
            if (nextField) {
                nextField.focus();
            }
        }, 100);
    }

    ngOnInit(): void {
        
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getUniqueItemMasterListByBranchId({
                        companyId: this.branchTransfer.value.companyId,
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
    }

    createPurchaseRow(): FormGroup {
        return this.fb.group({
            branchitembrand: ['', Validators.required],
            branchitemAttributeId: [''],
            branchitemValueId: ['', Validators.required],
            branchitem: [null, Validators.required],
            bItemmaster: [Object],
            itemId: [Object],
            bItemrequestedquantity: ['1', [Validators.required, Validators.min(0)]],
            branchitemStockQuantity: ['0', [Validators.required, Validators.min(0)]],
            branchitemStockInhand: ['0'],
            branchitemSReqbyOthers: ['0', [Validators.min(0)]],
            branchitemSReqbySelf: ['0', [Validators.min(0)]],
            branchitemPendingOrder: ['0', [Validators.min(0)]],
            branchitemdeleteFlag: [false],
            newItemFlag: [false],
            subTotal: [{ value: 0, disabled: true }],
            amount: [{ value: 0, disabled: true }, Validators.required],
            attributeList: [[]],
            branchitemName: [''],
            itemNumber: [''],
            branchitemUnit:['']
        });
    }

    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.itembrandList = rData.data.brandDetails;
                this.attributeList = rData.data.attributeList;
                console.log("------------this.attributeList---------",this.attributeList);
                this.pricestandardData = rData.data.pricestandardData;
                if (companyId == -1) {
                    this.companyList = rData.data.orgDetail.organisationCompanys;
                }else if(rData.data.orgDetail){
                    this.companyList = rData.data.orgDetail.organisationCompanys;
                }
                if (this.userRoleLevel == 5) {
                    // this.branchTransfer.patchValue({ companyId: this.selectedCompanyId });
                    // this.onCompanyChange(this.selectedCompanyId, '');
                }
            }
        });
    }

    onCompanyChange($event: any) {
        if (this.branchItems.length > 0) {
            this.branchItems.clear();
        }
        const selectedCompany = this.companyList.find((comp) => comp.companyId == $event);
        this.branchTransfer.patchValue({ company: selectedCompany });
        if (this.userRoleLevel != 5) {
            this.getDatasForPurchase($event);
        }
        this.getAttributeListbycompanyId($event);
        this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
                this.loadInitialData();
                if (this.userRoleLevel == 5) {
                    // this.branchTransfer.patchValue({ bTransferSourcebranchId: this.selectedBranchId });
                    this.onBranchChange(this.selectedBranchId, false);
                }
            }
        });
        this.service.get_taxing_scheme_by_company({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.vat = rData.data.taxingRate;
            }
        });
        this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => {
                        const customerName =
                            customer.customerType === 1 ? this.toUpperCase(customer.customerCompanyName) : this.toUpperCase(customer.customerContactName);
                        return {
                            ...customer,
                            customerId: customer.customerId,
                            customerName: `${customerName}`,
                        };
                    });
                // this.onCustomerChange(customerID, true);
            }
        });
    }

    onCustomerChange(event: any, editFlag: boolean): void {
        const selectedCustomer = this.customerList.find((cust) => cust.customerId === event);
        this.service.getCustomerDetailsById({ customerId: event }).subscribe((rData) => {
            if (rData.status === 'Success') {
                this.branchTransfer.patchValue({
                    bTransferCustomer: (this.selectedCustomer = rData.data),
                });
            }
        });
        if (!selectedCustomer.customerIsVAT) {
            this.appService.createToast('VAT is Excluded for this customer', 'warning');
        }
    }

    onBranchChange($event: any, rowFlag: boolean) {
        // const selectedBranch = this.branchList.find((branch: any) => branch.branchId == $event);
        // this.branchTransfer.patchValue({
        //     bTransferSourcebranchId: $event,
        // });
        if (rowFlag && this.branchItems.length == 0)
            this.branchItems.push(this.createPurchaseRow());
    }

    onItemChange(event: any, index: number): void {
        const partNumber = event.target.value;
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
    }

    onPOItemChange(event: any, index: number, type: boolean): void {
        const selectedItemID = event.itemasterId;
        if (selectedItemID) {
            let itemMaster: any;
            // let itemDetails = this.itemList.filter((item: any) => item.itemasterId === selectedItemID);
            let itemDetails = this.itemList.find((item: any) => item.itemasterId === selectedItemID);

            if (itemDetails) {
                this.processSalesItem(itemDetails, index, type);
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    if (fetchedItemMaster) {
                        this.processSalesItem(fetchedItemMaster, index, type);
                    } else {
                    }
                });
            }
            if (type) {
                const itemaster = this.itemList.find((item: any) => item.itemasterId === selectedItemID);
                //console.log("here------------------>",itemaster)
                const branchItems = this.branchTransfer.get('branchItems') as FormArray;
                const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
                const vat = ((1 * unitCost * parseFloat(this.vat)) / 100).toFixed(2);
                branchItems.at(index).patchValue({
                    //branchitem: itemaster,
                    itemNumber: itemaster.itemasterNumber,
                    branchitembrand: '',
                    branchitemValueId: '',
                    // branchitemUnitcost: 0,
                    // purchaseitemVAT: 0.00,
                });
            }
        } else {
            const branchItems = this.branchTransfer.get('branchItems') as FormArray;
            branchItems.at(index).patchValue({
                branchitem: null,
                purchaseitembrand: '',
                purchaseitemValueId: '',
            });
        }
    }

    processSalesItem(itemMaster: any, index: number, type: boolean) {
        console.log("------itemMaster-------",itemMaster);
        if (type) {
            const salesItems = this.branchTransfer.get('branchItems') as FormArray;
            salesItems.at(index).patchValue({
                itemId: { iteminventoryId: '', itemMaster },
                itemNumber: itemMaster.itemasterNumber,
                attributeList: [],
                branchitemName: itemMaster.itemasterName,
                branchitemUnit:itemMaster?.itemasterUnitId?.unitID
            });
            //console.log("index",index)
        }
        this.itemasterService.getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber,companyId: this.branchTransfer.value.companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.brandList = rdata.data;
                // //console.log("----------this.brandList---------",this.brandList);
            }
        });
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

    branchTransferSubmit() {
        // this.isSubmitForm = true;
    }

    get branchItems(): FormArray {
        return this.branchTransfer.get('branchItems') as FormArray;
    }

    loadInitialData() {
        this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: this.branchTransfer.value.companyId, partNumber: '' }).subscribe((rdata: any) => {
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
        const salesItems = this.branchTransfer.get('branchItems') as FormArray;
        salesItems.at(index).patchValue({
            itemUnitcost: 0,
            itemVAT: 0,
            itemVATView: '0.00',
            itemUnitcostView: '0.00',
            itemValueId: '',
            attributeList: [],
        });
        let unit =salesItems.at(index).value?.branchitemUnit;
        console.log("------------unit",salesItems.at(index).value)
        console.log("------------unit",unit)
        if (brandId) {
            this.itemasterService.getItemTypeListByPartNumnberAndBrand({ partNumber: partNumber, brandId: brandId,companyId: this.branchTransfer.value.companyId,unitId:unit }).subscribe((rdata: any) => {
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
                    this.branchItems.controls[index].patchValue({
                        attributeList: Array.from(outputsMap.values()),
                        itemValueId: '',
                    });
                }
            });
        } else {
            const salesItems = this.branchTransfer.get('branchItems') as FormArray;
            salesItems.at(index).patchValue({
                salesitembrand: '',
                attributeList: [],
            });
        }
    }

    onBranchItemChange(event: any, index: number, type: boolean): void {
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
                const branchItems = this.branchTransfer.get('branchItems') as FormArray;
                const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
                const vat = ((1 * unitCost * parseFloat(this.vat)) / 100).toFixed(2);
                branchItems.at(index).patchValue({
                    itemId: itemaster,
                    itemNumber: itemaster.itemNumber,
                    itembrand: '',
                    itemValueId: '',
                    itemUnitcost: 0,
                    itemVAT: 0.0,
                    itemUnitcostView: '0.00',
                    itemVATView: '0.00',
                });
            }
        } else {
            const branchItems = this.branchTransfer.get('branchItems') as FormArray;
            branchItems.at(index).patchValue({
                itemId: null,
                itembrand: '',
                itemValueId: '',
                itemUnitcost: 0,
                itemVAT: 0.0,
                itemUnitcostView: '0.00',
                itemVATView: '0.00',
            });
        }
    }

    onCustomFieldValueChange(eachItem: any, attributeId: any, index: number) {
        const branchItems = this.branchTransfer.get('branchItems') as FormArray;
        const newItems = branchItems.value;
        console.log('newItems------------>', newItems);
        
        const i = newItems.findIndex(
            (item: any) =>
                item.branchitem.itemasterId === eachItem.value.branchitem.itemasterId &&
                item.branchitembrand === eachItem.value.branchitembrand &&
                item.branchitemValueId === eachItem.value.branchitemValueId
        );

        let attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
        attributeDetails.itemattributeParentId = { attributeId: attributeId };
        console.log('attributeDetails------------>', attributeDetails);
        let attributevalueDetails = attributeDetails.attributeValueItems.find((item: any) => item.attributevalueId === newItems[index].branchitemValueId);

        attributeDetails.itemattributeValueId = {
            attributevalueId: newItems[index].branchitemValueId,
            attributevalueContent: attributevalueDetails.attributevalueContent,
        };

        let attrArray = [];
        attrArray.push(attributeDetails);
        const ItemIdControl = eachItem.get('itemId') as FormGroup;
        console.log('ItemIdControl----------->', ItemIdControl);
        if (ItemIdControl) {
            ItemIdControl.patchValue({
                ...ItemIdControl.value,
                itemAttribute: attrArray,
            });
        }
 
        let temp_data = {
            partNumber: eachItem.value.itemNumber,
            brandId: eachItem.value.branchitembrand,
            unitId: ItemIdControl.value.itemMaster.itemUnitId,
            attributeId: attributeId,
            valueId: newItems[index].branchitemValueId,
            companyId: this.branchTransfer.value.companyId,
            branchId: this.branchTransfer.value.bTransferDestinationbranchId
            // branchId: 7,
        };
        this.itemasterService.getSaleItemDetails(temp_data).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.branchItems.at(index).patchValue({
                    bItemmaster: rData.data,
                    branchitemStockQuantity: rData.data.iteminventoryStockQuantity,
                    branchitemSReqbyOthers: 0,
                    branchitemSReqbySelf: 0,
                    branchitemPendingOrder: rData.data.reservedStockQuantity,
                });
                this.getItemStockdetails(rData.data.itemMaster?.itemasterId,this.branchTransfer.value.bTransferSourcebranchId,index);

            } else {
                this.appService.createToast('Item is not added in this branch', 'warning');
                eachItem.patchValue({
                    itemUnitcost: 0,
                    itemVAT: 0.0,
                    newItemFlag: true,
                    itemVATView: '0.00',
                    itemUnitcostView: '0.00',
                });
                if (ItemIdControl) {
                    ItemIdControl.patchValue({
                        ...ItemIdControl.value,
                        itemasterId: 0,
                    });
                }
            }
        });
    }

    getItemStockdetails(itemMasterId:any,branchId:any,index:number){

    this.itemasterService.getItemStockdetails({itemasterId:itemMasterId,branchId:branchId}).subscribe((rData: any) => {
        if (rData.status === 'Success') {

            this.branchItems.at(index).patchValue({
                    branchitemStockInhand: rData.data.iteminventoryStockQuantity,
                });
        }
    });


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

    preventInvalidQuanity(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-', '.'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    addPurchaseRow() {
        const branchitems = this.branchTransfer.get('branchItems') as FormArray;
        const allRowsValid = branchitems.controls.every((row, index) => {
            const formGroup = row as FormGroup;
            if (!formGroup.valid) {
                console.log(`Row ${index} is invalid`);
                console.log('Invalid controls and their errors:');
                Object.keys(formGroup.controls).forEach((controlName) => {
                    const control = formGroup.get(controlName);
                    if (control && control.invalid) {
                        console.log(` - ${controlName}:`, control.errors);
                        console.log('this.purchaseItems.controls', branchitems.controls[index]);
                    }
                });
                return false;
            }
            return true;
        });
        if (allRowsValid) {
            branchitems.push(this.createPurchaseRow());
            setTimeout(() => {
                if (!this.isFirstLoad) {
                    const nextIndex = branchitems.length - 1;
                    const nextSelect = this.salesItemSelects.toArray()[nextIndex];
                    if (nextSelect) {
                        nextSelect.focus();
                    } else {
                    }
                }
            }, 300);
        } else {
            this.appService.createToast('Please fill all fields before adding a new row.', 'danger');
        }
    }

branchTransaferApproval    () {
        this.isSubmitForm = this.isValid = true;
        this.service.branchTransfer_Request_creation(this.branchTransfer.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request send Successfully', 'success');
            }
        });
    }

    onDiscard() { }

    removeRow(item: any, index: number) {
        // if (item.value.salesitem != "") {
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
                const branchItems = this.branchTransfer.get('branchItems') as FormArray;
                //   if (this.branchItems.length > 1) {
                //       let index = branchItems.value.findIndex(eachitem => eachitem.salesitemId == item.value.salesitemId);

                branchItems.removeAt(index);
                //   }
            }
        });
        //         } else {
        //           if (this.salesItems.length > 1) {
        //             if (item.value.salesitemId) {
        //               let index = this.finalsalesItems.findIndex(eachitem => eachitem.salesitemId == item.value.salesitemId);
        //               this.finalsalesItems[index].salesitemdeleteFlag = true;
        //             }
        //             this.salesItems.removeAt(index);
        //             this.updateNetAmount();
        //           }
        // }
    }
}
