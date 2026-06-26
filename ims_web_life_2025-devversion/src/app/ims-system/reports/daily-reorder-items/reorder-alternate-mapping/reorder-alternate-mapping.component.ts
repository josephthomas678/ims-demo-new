import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { Subject } from 'rxjs';
import { debounceTime, switchMap } from 'rxjs/operators';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
@Component({
  selector: 'app-reorder-alternate-mapping',
  templateUrl: './reorder-alternate-mapping.component.html',
  styleUrls: ['./reorder-alternate-mapping.component.css']
})
export class ReorderAlternateMappingComponent {
@ViewChild('mappingModal') mappingModal !: ModalComponent;
groupedAlternates :any[]= [];
alternateList:any[]=[];
mappedCount:any;
unmappedCount:any;
selectedAlt: any = null;
selectedItem: any = null;

searchInput$ = new Subject<string>();
filteredItems: any[] = [];
isLoading = false;
searchPartNumber:any;
searchBrand:any;
// MOCK (replace with API)
allItems: any[] = [];
brandList: any[] = [];
selectedCompanyId:any;
index:any;
poDetails:any;
showAddItemDrawer=false;
is_btn_active: boolean = false;
attributeList: any[] = [];
itembrandList: any = [];
unitList: any[] = [];
categoryList: any[] = [];
subcategoryList: any[] = [];
itemMasterParams!: FormGroup;
selectedItems: any[] = [];
attributeMappingList: any[] = [];
temp_attributeList: any[] = [];
isSubmitItemForm = false;
constructor(public itemasterService: ItemMasterService,private router: Router,private service: PostAuthService,public fb: FormBuilder,private appService: AppService){
  this.groupedAlternates = JSON.parse(atob(atob(localStorage.getItem("groupedAlternates") || '')));
  console.log("---------grouped alternates-----",this.groupedAlternates);
  this.poDetails = JSON.parse(atob(atob(localStorage.getItem("selectedPO") || '')));
  
  this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
}
ngOnInit() {
  this.searchInput$
    .pipe(
      debounceTime(300),
      switchMap(term => this.searchItems(term))
    )
    .subscribe(res => {
      this.filteredItems = this.addMatchScore(res);
      this.isLoading = false;
    });
}



openMappingModal(alt: any,index:number) {
  this.selectedAlt = alt;
  this.selectedItem = null;
  this.index=index;
  
  // preload suggestions
  this.filteredItems = this.addMatchScore(this.allItems);
  this.searchPartNumber = this.selectedAlt?.itemasterNumber;
  // this.getbrandList(this.selectedAlt?.itemasterNumber);
  this.searchItemsManual();
  this.mappingModal.open();
}

closeModal() {
  this.selectedAlt = null;
  this.selectedItem = null;
}

onItemSelect(item: any) {
  this.selectedItem = item;
}

confirmMapping() {
  this.selectedAlt.mappedItem = this.selectedItem;
  this.groupedAlternates[this.index].selectedAlternate = this.selectedItem;
  this.closeModal();
}

searchItems(term: string) {
  this.isLoading = true;

  if (!term) {
    return Promise.resolve(this.allItems);
  }

  const filtered = this.allItems.filter(item =>
    item.itemasterName?.toLowerCase().includes(term.toLowerCase()) ||
    item.itemasterNumber?.toLowerCase().includes(term.toLowerCase()) ||
    item.itemasterSKU?.toLowerCase().includes(term.toLowerCase())
  );

  return Promise.resolve(filtered);
}
addMatchScore(items: any[]) {
  return items.map(item => {
    let score = 0;

    // Part number match
    if (item.itemasterNumber === this.selectedAlt.itemasterNumber) {
      score += 70;
    }

    // Brand match
    if (item.brandName === this.selectedAlt.brandName) {
      score += 30;
    }

    return {
      ...item,
      matchScore: score
    };
  }).sort((a, b) => b.matchScore - a.matchScore);
}
getMappedCount(group: any) {
  return group.alternates.filter((a: { mappedItem: any; }) => a.mappedItem).length;
}

getUnmappedCount(group: any) {
  return group.alternates.filter((a: { mappedItem: any; }) => !a.mappedItem).length;
}

getPriceDiff(alt: any, item: any): number {
  if (!item?.itemasterAverageprice) return 0;

  return (
    ((alt.itemasterBaseprice - item.itemasterAverageprice) /
      item.itemasterAverageprice) *
    100
  );
}

getPriceDiffClass(alt: any, item: any) {
  const diff = this.getPriceDiff(alt, item);

  return diff < 0
    ? 'text-green-600 font-medium'
    : 'text-red-600 font-medium';
}
    trimSpaceValue(value: string | null, type = false): string {
        if (type) {
            return value ? value.replace(/\s+/g, ' ').trim() : '0';
        } else {
            return value ? value.replace(/\s+/g, '').trim() : '0';
        }
    }
    selectItem(item: any) {
  this.selectedItem = item;
}
searchItemsManual(){

  console.log("----------partNumber-----",this.searchPartNumber);
  console.log("----------searchBrand-----",this.searchBrand);
        const searchCriteria = {
            companyId: this.selectedCompanyId,
            branchId:'0',
            brandvalueId: this.searchBrand || '0',
            typevalueId: '0',
            unitvalueId: '0',
            partNumber: this.searchPartNumber ? this.trimSpaceValue(this.searchPartNumber)?.toUpperCase() : '0',
            itemName:  '0',
            isWildcardSearch: false,
        };
              this.itemasterService.getItemMasterListByPartNumber(searchCriteria).subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                  console.log("-----------data-----",rdata.data);
                  this.filteredItems = rdata.data;
                } else {

                }
            });

}
areAllAlternatesMapped(): boolean {
  return this.groupedAlternates.every(group =>
    group.alternates.every((alt: { mappedItem: any; }) => alt.mappedItem)
  );
}

viewPurchaseSummary() {
  // navigate or open modal
  console.log('All items mapped, proceed to summary',this.groupedAlternates);
console.log("--------this.poDetails------",this.poDetails);
const poPayload =this.addSelectedAlternatesToPO(this.groupedAlternates,this.poDetails);
console.log("--------poPayload------",poPayload);
   localStorage.removeItem("selectedPO");
   localStorage.removeItem("groupedAlternates");
   localStorage.setItem("poSummary", btoa(btoa(JSON.stringify(poPayload))));
   this.router.navigate(['/access-module/report/view-reorder-po-summary']);
  // Example:
  // this.router.navigate(['/purchase-summary']);
}
addSelectedAlternatesToPO(selectedAlternates: any[], poPayload: any[]) {

  selectedAlternates.forEach(sel => {

    const supplierId = sel.supplierId;

    // 🔍 Find existing PO group for supplier
    let supplierGroup = poPayload.find(p => p.supplierId === supplierId);

    // ➕ If supplier not exists → create new group
    if (!supplierGroup) {
      supplierGroup = {
        supplierId: supplierId,
        companyId: 1,
        purchaseItems: []
      };
      poPayload.push(supplierGroup);
    }

    // 👉 Prepare item from selectedAlternate
    const item = sel.selectedAlternate;

    const newItem = {
      purchaseorderitemId: item,   // (your current structure)
      purchaseitemQuantity: sel.qty || 1,
      purchaseitemUnitcost: sel.price || item.itemasterBaseprice || 0,
      totalCost: (sel.qty || 1) * (sel.price || item.itemasterBaseprice || 0)
    };

    // ⚠️ Avoid duplicate item insertion
    const alreadyExists = supplierGroup.purchaseItems.some(
      (      pi: { purchaseorderitemId: { itemasterId: any; }; }) => pi.purchaseorderitemId.itemasterId === item.itemasterId
    );

    if (!alreadyExists) {
      supplierGroup.purchaseItems.push(newItem);
    }

  });

  return poPayload;
}
    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.itembrandList = rData.data.brandDetails;
                this.attributeList = rData.data.attributeList;
            }
        });
    }
openAddNewItem(){
          this.service.getItemUnitsByCompanyId({ companyId: this.selectedCompanyId}).subscribe((rData) => {
            this.unitList = rData.data;
        });
        this.service.itemCategoryListByCompanyId({ companyId: this.selectedCompanyId }).subscribe((rData) => {
            this.categoryList = rData.data;
        });
  this.getDatasForPurchase(this.selectedCompanyId);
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
  this.showAddItemDrawer = true;
}
    onUnitChange($event: any) {
        const selectedunit = this.unitList.find((unit) => unit.unitID === $event);
        this.itemMasterParams.patchValue({ itemasterUnitId: selectedunit });
    }
        onItemBrandChange($event: any) {
        const selectedbrand = this.itembrandList.find((brand: { brandId: any }) => brand.brandId === $event);
        this.itemMasterParams.patchValue({ itemasterCompany: {companyId:this.selectedCompanyId}, itemasterBrandId: selectedbrand });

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
    OnValueChange(attributevalueContent: any, index: number) {
        this.attributeList[index].attributeValueItems.push({ attributevalueId: '0', attributevalueContent: attributevalueContent });
    }
    OnChange($event: any, index: number) {
        this.attributeList[index].valueId = $event;
    }
    onMouseWheel(event: WheelEvent): void {
        (event.target as HTMLInputElement).blur();
        event.preventDefault();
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
      onSubCategoryChange($event: any) {
        const selectedsubCategory = this.subcategoryList.find((subcat) => subcat.subCategoryId === $event);
        this.itemMasterParams.patchValue({ itemasterSubCategoryId: selectedsubCategory });
    }
        isValidInput(attribute: any): boolean {
        return attribute.attributevalueId ? true : false;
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
        toUpperCase(text: string): string {
        return text.toUpperCase();
    }
        capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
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
                        rData.data.itemAttribute =this.itemMasterParams.value.itemAttribute;
                        this.filteredItems.push(rData.data);
                        console.log("----this.filteredItems--",this.filteredItems);
                        this.showAddItemDrawer = false;
                        this.itemMasterParams.patchValue({ itemasterId: rData.data.itemasterId });

                        this.appService.createToast('New Item added Successfully!!', 'success');

                        this.is_btn_active = false;
                    } else if (rData.status === 'Duplicate') {
                        this.appService.createToast('Item Already Added In The Inventory!!', 'warning');
                        // this.isSubmitForm = false;
                        this.is_btn_active = false;
                    }
                });
            } else {
                let inputArray = this.modifyPayload(this.itemMasterParams.value);
                if (inputArray) {
                    this.itemasterService.saveItemMasterListNew(inputArray).subscribe((rData: any) => {
                        if (rData.status === 'Success') {
                        // rData.data.itemAttribute[0]?.itemattributeValueId?.attributevalueContent =rData.data.typeName;
                        this.filteredItems.push(rData.data);
                        console.log("----this.filteredItems--",this.filteredItems);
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
        logFormValidationErrors(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach((key: string) => {
            const control = formGroup.get(key);
            if (control && control.invalid) {
                const errors = control.errors;
                console.log('Field: ${key}, Errors:', errors);
            }
        });
    }
    cancelAddnew(){
      this.showAddItemDrawer = false;
    }
}
