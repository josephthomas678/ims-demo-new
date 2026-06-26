import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { debounceTime, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';

@Component({
    selector: 'app-purchase-request-create',
    templateUrl: './purchase-request-create.component.html',
    styleUrls: ['./purchase-request-create.component.css']
})

export class PurchaseRequestCreateComponent implements OnInit {

    @Input() filteredListParams: any = {};
    @Output() purchaseRequestCreated = new EventEmitter<any>();
    createPurchaseParams !: FormGroup;
    itemList = [];
    detailsLoad: boolean = false;
    search = '';
    issubmitForm: boolean = false;
    searchSubject = new Subject<string>();
    brandDetails: any[] = [];
    attributeList: any[] = [];
    itemRequestHistory: any[] = [];
    availableStock: number = 0;
    totalRequested: number = 0;
    selectedCompanyId: string = '0';
    userRoleLevel: number = 1;
    createpurchasecols = [
        { field: 'purchaserequestritemId.itemasterNumber', title: 'Part No' },
        { field: 'purchaserequestritemId.itemasterBrandId.brandName', title: 'Brand' },
        { field: 'purchaserequestritemId.itemAttribute', title: 'Attribute' },
        { field: 'purchaserequestQuantity', title: 'Requested Stock' },
        { field: 'purchaserequestSalesmanId.userName', title: 'Requested By' },
        { field: 'purchaserequestCreatedOn', title: 'Request On' }
    ]

    constructor(
        public itemasterService: ItemMasterService,
        public fb: FormBuilder,
        private appService: AppService,
        private service: PostAuthService,
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        // if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        // }
        this.createPurchaseParams = this.fb.group({
            'itemasterId': [null, [Validators.required]],
            'brandId': ['', [Validators.required]],
            'purchaserequestQuantity': ['', [Validators.required]],
            'purchaserequestritemId': [Object],
            'attributevalueId': ['', [Validators.required]],
            'purchaserequestSalesmanId': [Object],
            'itemasterName': '',
            'unitId':''
        })
    }

    ngOnInit(): void {
        console.log("-----this.filteredListParams--------",this.filteredListParams);
        this.searchSubject.pipe(
            debounceTime(300),
            switchMap(partNumber => {
                return this.itemasterService.getUniqueItemMasterListByBranchId({ companyId: this.filteredListParams.companyId, partNumber: partNumber })
            })
        ).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.itemList = rdata.data.map((item: any) => {
                    return {
                        ...item,
                        itemasterId: item.itemasterId,
                        itemasterNumber: this.capitalize(item.itemasterNumber),
                        unitName: " (" + this.capitalize(item.itemasterUnitId.unitName) + ")",
                        itemUnitId: item.itemasterUnitId.unitID,
                        itemasterNameView: this.capitalize(item.itemasterNumber) + '-' + this.capitalize(item.itemasterName),
                        itemasterName: this.capitalize(item.itemasterName),
                    };
                });
                this.detailsLoad = false;
            } else {
                this.detailsLoad = false;
            }
        });
    }

    capitalize(userName: string): string {
        return userName.charAt(0).toUpperCase() + userName.slice(1);
    }

    preventInvalidInput(event: KeyboardEvent) {
        const invalidChars = ['e', 'E', '+', '-'];
        if (invalidChars.includes(event.key)) {
            event.preventDefault();
        }
    }

    reset_form() {
        this.issubmitForm = false;
        this.createPurchaseParams = this.fb.group({
            'itemasterId': ['', [Validators.required]],
            'brandId': ['', [Validators.required]],
            'purchaserequestQuantity': ['', [Validators.required]],
            'purchaserequestritemId': [Object],
            'attributevalueId': ['', [Validators.required]],
            'purchaserequestSalesmanId': [Object],
            'itemasterName': '',
            'unitId':''
        })
    }

    onItemChange(event: any): void {
        this.detailsLoad = true;
        const partNumber = event.target.value;
        if (partNumber != "") {
            this.searchSubject.next(partNumber);
        }
    }

    onBrandChange(brand: any): void {
        this.availableStock = 0;
        this.totalRequested = 0;
        console.log("-------------",);
        // const salesItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
        // let unit = salesItems.at(index).value?.purchaseorderitemId?.itemasterUnitId?.unitID;unitId
        if (brand != "") {
            this.itemasterService.getItemTypeListByPartNumnberAndBrand({ partNumber: this.createPurchaseParams.get('purchaserequestritemId')?.value.itemasterNumber, brandId: brand, companyId: this.selectedCompanyId,unitId: this.createPurchaseParams.get('unitId')?.value}).subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    const outputsMap = new Map<number, { attributeId: number; attributeValueItems: any[] }>();
                    rdata.data.forEach((item: { itemattributeParentId: { attributeId: number }; itemattributeValueId: { attributevalueId: number } }) => {
                        const { itemattributeParentId, itemattributeValueId } = item;
                        const existingAttribute = outputsMap.get(itemattributeParentId.attributeId);
                        if (existingAttribute) {
                            if (!existingAttribute.attributeValueItems.some(v => v.attributevalueId === itemattributeValueId.attributevalueId)) {
                                existingAttribute.attributeValueItems.push(itemattributeValueId);
                            }
                        } else {
                            outputsMap.set(itemattributeParentId.attributeId, {
                                ...itemattributeParentId,
                                attributeValueItems: [itemattributeValueId],
                            });
                        }
                    });
                    this.attributeList = Array.from(outputsMap.values());
                }
            });
        }
    }

    ontypeChange(valueData: any, attribute: any) {
        this.availableStock = 0;
        this.totalRequested = 0;
        if (valueData != "") {
            this.itemasterService.getPurchaseRequestItemDetails({ "partNumber": this.createPurchaseParams.get('purchaserequestritemId')?.value.itemasterNumber, "brandId": this.createPurchaseParams.get('brandId')?.value, "valueId": valueData, "attribute": attribute.attributeId, "companyId": this.filteredListParams.companyId, "unitId": this.createPurchaseParams.get('purchaserequestritemId')?.value.itemasterUnitId.unitID }).subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    this.createPurchaseParams.patchValue({
                        itemasterId: rdata.data.itemasterId,
                        purchaserequestritemId: rdata.data
                    });
                    this.availableStock = rdata.data.itemInventoryDetails.reduce((sum: any, eachItem: { iteminventoryStockQuantity: any; }) => sum + eachItem.iteminventoryStockQuantity, 0);
                    this.totalRequested = this.itemRequestHistory.filter(request => request.purchaserequestritemId.itemasterId === rdata.data.itemasterId) // Filter by itemasterId
                        .reduce((sum, request) => sum + request.purchaserequestQuantity, 0);
                }
            });
        }
    }

    savePurchaseRequest() {
        this.issubmitForm = true;
        this.detailsLoad = true;
        if (this.createPurchaseParams.valid) {
            if (parseFloat(this.createPurchaseParams.get('purchaserequestQuantity')?.value) > 0) {
                this.service.savePurchaseRequest(this.createPurchaseParams.value).subscribe((rdata: any) => {
                    if (rdata.status == 'Success') {
                        this.reset_form();
                        this.outData(true);
                    } else {
                        this.detailsLoad = false;
                    }
                });
            } else {
                this.detailsLoad = false;
                this.appService.createToast('Please Enter Proper Quantity', 'warning');
            }
        } else {
            this.detailsLoad = false;
            this.appService.createToast('Please Enter Required Values', 'warning');
        }
    }

    getspecificpurchaseRequest(partNumber: any): void {
        const selectedItemID = partNumber.itemasterId;
        this.itemRequestHistory = [];
        console.log("------partNumber--------",partNumber);
        this.createPurchaseParams.patchValue({
            purchaserequestritemId: partNumber,
            brandId: '',
            attributevalueId: '',
            itemasterName: partNumber.itemasterName,
            unitId:partNumber?.itemasterUnitId?.unitID
        });
        this.availableStock = 0;
        this.totalRequested = 0;
        this.itemasterService.getItemBrandListByPartNumnber({ partNumber: partNumber.itemasterNumber,companyId:this.selectedCompanyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.brandDetails = rdata.data;
            }
        });
        this.service.getPurchaseRequestListByItemNumber({ partNumber: partNumber.itemasterNumber }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.itemRequestHistory = rdata.data;
            }
        });
    }

    outData(params: any) {
        this.purchaseRequestCreated.emit(params);
    }
}