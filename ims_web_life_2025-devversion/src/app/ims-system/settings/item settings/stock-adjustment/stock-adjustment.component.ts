import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
@Component({
    selector: 'app-stock-adjustment',
    templateUrl: './stock-adjustment.component.html',
    styleUrls: ['./stock-adjustment.component.css'],
})
export class StockAdjustmentComponent {
    isLoading: boolean = true;
    stockadjustParams!: FormGroup;
    compList: any[] = [];
    branchList: any[] = [];
    selectedCompanyId: string = '0';
    attributeList: any[] = [];
    brandList: any[] = [];
    unitList: any[] = [];
    categoryList: any[] = [];
    isSubmitForm = false;
    itemList: any[] = [];
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    is_btn_active = false;
    allItemList: any[] = [];
    searchTerm = "";
    constructor(
        private fb: FormBuilder,
        private authService: PostAuthService,
        public appService: AppService,
        public itemasterService: ItemMasterService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.stockadjustParams = this.fb.group({
            stockAdjustId: [''],
            stockAdjustitemmaster: [Object],
            stockAdjustItem: [null],
            partNumber: [''],
            stockAdjustQuantity: [''],
            stockAdjustCreatedBy: [''],
            stockAdjustCreatedOn: [''],
            stockAdjustUpdatedBy: [''],
            stockAdjustUpdatedOn: [''],
            stockAdjustdeleteFlag: [false],
            companyId: [''],
            branchId: [''],
            stockAdjustbrand: [''],
            attributeList: [[]],
            stockAdjustValueId: [''],
            stockAdjustunitId: [''],
            instockQty: [0],
            stockReserveQty: [0],
        });
        this.isLoading = false;
    }

    ngOnInit(): void {
        this.getAllCompanyList();

        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((partNumber) => {
                    return this.itemasterService.getUniqueItemMasterListByBranchId({
                        companyId: this.stockadjustParams.value.companyId,
                        partNumber: partNumber,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.allItemList = rdata.data.map((item: any) => {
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
        setTimeout(() => {
            this.isLoading = false;
        }, 1000);
    }

    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }
    getAllCompanyList() {
        this.authService.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.compList = rData.data;
                this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
                this.onCompanyChange(this.selectedCompanyId);
            }
        });
    }

    onCompanyChange($event: any) {
        const selectedCompany = this.compList.find((comp) => comp.companyId == $event);
        console.log(selectedCompany);
        this.stockadjustParams.patchValue({ companyId: $event });
        this.authService.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = rData.data;
            } else {
                this.isLoading = false;
                this.appService.createToast('Branch Details Not Found', 'error');
            }
        });
        this.getAttributeListbycompanyId($event);
        this.authService.getItemUnitsByCompanyId({ companyId: $event }).subscribe((rData) => {
            this.unitList = rData.data;
        });
    }

    async getAttributeListbycompanyId(companyId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            this.authService.getActiveItemAttributeListByCompanyId({ companyId: companyId }).subscribe(
                (rData) => {
                    this.attributeList = rData.data.map((attr: any) => ({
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

    onItemChange(event: any): void {
        const partNumber = event.target.value;
        if (this.previousValues !== partNumber) {
            this.previousValues = partNumber;
            this.searchSubject.next(partNumber);
        }
    }

    onPOItemChange(event: any, type: boolean): void {
        const selectedItemID = event.itemasterId;

        let itemMaster: any;
        if (selectedItemID) {
            //  this.searchSpares(event.itemasterNumber);
            let itemDetails = this.allItemList.filter((item: any) => item.itemasterId === selectedItemID);
            if (itemDetails.length > 0) {
                itemMaster = itemDetails[0];
                this.stockadjustParams.patchValue({
                    stockAdjustitemmaster: itemMaster,
                    stockAdjustunitId: itemMaster.itemasterUnitId?.unitID,
                    salesitembrand: '',
                    partNumber:itemMaster?.itemasterNumber
                });
                this.getbrandList(itemMaster.itemasterNumber);
                this.itemList = [];
            } else {
                this.getItemDetails(selectedItemID).subscribe((fetchedItemMaster) => {
                    itemMaster = fetchedItemMaster;
                    this.getbrandList(itemMaster.itemasterNumber);
                    if (itemMaster) {
                        this.stockadjustParams.patchValue({
                            stockAdjustitemmaster: itemMaster,
                            stockAdjustunitId: itemMaster.itemasterUnitId?.unitID,
                            salesitembrand: '',
                        });
                    } else {
                    }
                   
                });
            }
        }
    }

    getbrandList(partNumber: any) {
        this.itemasterService.getItemBrandListByPartNumnber({ partNumber: partNumber,companyId:this.stockadjustParams.value.companyId }).subscribe((rdata: any) => {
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
  onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }
    handleEnterKey(searchTerm: string | undefined): void {
        const trimmedTerm = (searchTerm || '').trim();

        const match = this.itemList.find((item) => item.itemasterNumber.toLowerCase() === trimmedTerm.toLowerCase());

        if (match) {
            this.onPOItemChange(match.itemasterId, true);
        }
    }

    onBrandChange(brandId: any) {
        if (brandId) {
            this.itemasterService
                .getItemTypeListByPartNumnberAndBrand({ partNumber: this.stockadjustParams.value.stockAdjustitemmaster?.itemasterNumber, brandId: brandId,companyId: this.stockadjustParams.value.companyId,unitId:this.stockadjustParams.value.stockAdjustunitId })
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
                        console.log('--------outputArray-----------', outputArray);
                        this.stockadjustParams.patchValue({ attributeList: outputArray, stockAdjustValue: '' });
                    }
                });
        } else {
            // const salesItems = this.createSalesParams.get('salesItems') as FormArray;
            // salesItems.at(index).patchValue({
            //   salesitembrand: '',
            //   attributeList: []
            // });
        }
    }

    onCustomFieldValueChange() {
        console.log("--------stockAdjustItem-------",this.stockadjustParams.value.partNumber)
        this.itemasterService
            .getSaleItemDetails({
                partNumber: this.stockadjustParams.value.partNumber,
                brandId: this.stockadjustParams.value.stockAdjustbrand,
                valueId: this.stockadjustParams.value.stockAdjustValueId,
                branchId: this.stockadjustParams.value.branchId,
                unitId: this.stockadjustParams.value.stockAdjustunitId,
            })
            .subscribe((rdata: any) => {
                if (rdata.status == 'Success') {
                    // console.log("---------------",rdata.data);
                    this.stockadjustParams.patchValue({
                        stockAdjustitemmaster: rdata.data,
                        instockQty: rdata.data.reservedStockQuantity
                            ? parseFloat(rdata.data.iteminventoryStockQuantity) - parseFloat(rdata.data.reservedStockQuantity)
                            : rdata.data.iteminventoryStockQuantity,
                        stockReserveQty: rdata.data.reservedStockQuantity,
                    });
                    this.getItemadjustmentdetails(rdata.data.iteminventoryId);
                }
            });
    }

    onDiscard(event: any) {
        if (this.stockadjustParams.dirty) {
            Swal.fire({
                icon: 'warning',
                title: 'Discard this Item Master Create?',
                text: 'The changes may not be saved and redirect to item master list. Do you want to proceed?',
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
                    this.router.navigate(['/access-module/settings/general-settings']);
                }
            });
        } else {
            this.router.navigate(['/access-module/settings/general-settings']);
        }
    }
    adjuststockItem() {
        this.is_btn_active = true;
        this.itemasterService.saveadjuststockItem(this.stockadjustParams.value).subscribe((rData: any) => {
            if (rData.status === 'Success') {
                this.appService.createToast('Item stock quantity adjusted Successfully!!', 'success');
                this.router.navigate(['/access-module/settings/general-settings']);
            } else {
                this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
            }
        });
    }
  trimSpaceValue(value: string | null, type = false): string {
    if (type) {
      return value ? value.replace(/\s+/g, ' ').trim() : '0';
    } else {
      return value ? value.replace(/\s+/g, '').trim() : '0';
    }
  }
    toUpperCase(text: string): string {
    return text.toUpperCase();
  }
formatAdjustedStock(value: string): string {
  const num = Number(value);
  if (isNaN(num)) return value;
  return num > 0 ? `+${num}` : `${num}`;
}
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }
    searchSpares(partNumber: any) {
        if (partNumber) partNumber = this.trimSpaceValue(partNumber);
      console.log("----------partNumber------",partNumber);
        this.itemasterService.getstockadjustmentListByPartNumber({partNumber:partNumber}).subscribe((rdata: any) => {
            if (rdata.status === 'Success') {
                console.log("-----rData.data--------",rdata.data);
         this.itemList = rdata.data.map((item: any) => {
              item.itemasterBaseprice = Number(item.itemasterBaseprice);
              item.itemasterAverageprice = Number(item.itemasterAverageprice);
              item.itemRetailPrice = Number(item.itemRetailPrice);
              return {
                ...item,
                itemMasterId: item.itemasterId,
                itemasterNumber: this.toUpperCase(item.itemMaster.itemasterNumber),
                itemCompanyName: this.capitalize(item.itemMaster.itemasterCompany.companyName),
                stockAdjustedby: this.capitalize(item.stockAdjustedby),
                stockAdjustedon: this.formatDate(item.stockAdjustedon),
                stockAdjustedType:item.stockAdjustedType=="0"?"Stock check":"Direct Adjustment",
                brandName: this.capitalize(item.iteminventoryBrandId.brandName),
                typeName:item.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                itemasterSKU: this.capitalize(item.itemMaster.itemasterSKU),
                itemasterName: item.itemMaster.itemasterName ? this.capitalize(item.itemMaster.itemasterName) : item.itemMaster.itemasterName,
                itemReserved: item.totalReservedQuantity,
                unitName:item.itemMaster.itemasterUnitId.unitName,
                stockAdjusted:this.formatAdjustedStock(item.adjustedStock),
                inStock:item.iteminventoryStockQuantity,
                reservedStock:item.reservedStockQuantity?item.reservedStockQuantity:0
              };
            });
            } else {
                this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
            }
        });



    }

        getItemadjustmentdetails(iv_id: any) {

        this.itemasterService.getstockadjustmentListByInventoryId({iv_id:iv_id}).subscribe((rdata: any) => {
            if (rdata.status === 'Success') {
                console.log("-----rData.data--------",rdata.data);
         this.itemList = rdata.data.map((item: any) => {
              item.itemasterBaseprice = Number(item.itemasterBaseprice);
              item.itemasterAverageprice = Number(item.itemasterAverageprice);
              item.itemRetailPrice = Number(item.itemRetailPrice);
              return {
                ...item,
                itemMasterId: item.itemasterId,
                itemasterNumber: this.toUpperCase(item.itemMaster.itemasterNumber),
                itemCompanyName: this.capitalize(item.itemMaster.itemasterCompany.companyName),
                stockAdjustedby: this.capitalize(item.stockAdjustedby),
                stockAdjustedon: this.formatDate(item.stockAdjustedon),
                stockAdjustedType:item.stockAdjustedType=="0"?"Stock check":"Direct Adjustment",
                brandName: this.capitalize(item.iteminventoryBrandId.brandName),
                typeName:item.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
                itemasterSKU: this.capitalize(item.itemMaster.itemasterSKU),
                itemasterName: item.itemMaster.itemasterName ? this.capitalize(item.itemMaster.itemasterName) : item.itemMaster.itemasterName,
                itemReserved: item.totalReservedQuantity,
                unitName:item.itemMaster.itemasterUnitId.unitName,
                stockAdjusted:this.formatAdjustedStock(item.adjustedStock),
                inStock:item.iteminventoryStockQuantity,
                reservedStock:item.reservedStockQuantity?item.reservedStockQuantity:0
              };
            });
            } else {
                this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
            }
        });



    }

    onQtyChange(){

        // console.log("---------cur stock-------",this.stockadjustParams.value.instockQty);
        // console.log("---------Adj stock-------",this.stockadjustParams.value.stockAdjustQuantity);
        // console.log("---------New stock-------",this.stockadjustParams.value.instockQty+this.stockadjustParams.value.stockAdjustQuantity);
        if((this.stockadjustParams.value.instockQty+this.stockadjustParams.value.stockAdjustQuantity)<0){
                this.appService.createToast('Invalid stock quantity. The Stock Quantity must be zero or greater.!!', 'warning');
                this.stockadjustParams.patchValue({
                    stockAdjustQuantity:''
                });
                return;

        }
    }
}
