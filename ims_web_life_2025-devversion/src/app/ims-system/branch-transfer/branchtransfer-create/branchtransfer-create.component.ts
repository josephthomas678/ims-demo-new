import { Component, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ModalComponent } from 'angular-custom-modal';
import { debounceTime, map, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-branchtransfer-create',
  templateUrl: './branchtransfer-create.component.html',
  styleUrls: ['./branchtransfer-create.component.css']
})
export class BranchtransferCreateComponent {

    @ViewChild('AssigneeModal') AssigneeModal!: ModalComponent;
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
      isButtonDisabled = false;
      userList: any[] = [];
      assignedUser: any;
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
            sourcecompanyId: [''],
            company: [Object],
            bTransferSourcebranchId: ['', [Validators.required]],
            bTransferDestinationbranchId: ['', [Validators.required]],
            branch: [Object],
            branchItems: this.fb.array([]),
            bTransferCustomer: [Object],
            branchCustomerId: ['', [Validators.min(0)]],
            bTransferStatus:[3],
            bTransferAssignedTo: [''],
            bTransferNote:['']
        });
        if (this.userRoleLevel == 5) {

            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.getDatasForPurchase(this.selectedCompanyId);
            console.log("--------------companyList---------",this.companyList);
            this.onCompanyChange(this.selectedCompanyId);
            this.branchTransfer.patchValue({
                // companyId: this.selectedCompanyId.toString(),
                sourcecompanyId: this.selectedCompanyId,
                bTransferSourcebranchId: this.selectedBranchId
            });
            
            
        } else if(this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.branchTransfer.patchValue({
                companyId: this.selectedCompanyId,
                sourcecompanyId: this.selectedCompanyId,
            });
        this.getDatasForPurchase(this.selectedCompanyId);
        this.onCompanyChange(this.selectedCompanyId);
        }else{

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
                  branchitemId: [null, Validators.required],
                  branchitem: [null, Validators.required],
                  bItemmaster: [Object],
                  itemId: [Object],
                  branchitemUnit:[],
                  bItemrequestedquantity: ['0', [Validators.required, Validators.min(0)]],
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
                  iteminventoryIsle:[''],
                  iteminventoryRack:['']
              });
          }
      
          getDatasForPurchase(companyId: any) {
              this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
                  if (rData.status == 'Success') {
                      this.itembrandList = rData.data.brandDetails;
                      this.attributeList = rData.data.attributeList;
                      this.pricestandardData = rData.data.pricestandardData;
                      this.userList = rData.data.userList;
                      if (companyId == -1) {
                          this.companyList = rData.data.orgDetail.organisationCompanys;
                      }else if(rData.data.orgDetail){
                        this.companyList = rData.data.orgDetail.organisationCompanys;
                      }
                      if (this.userRoleLevel == 5) {
                        //   this.branchTransfer.patchValue({ companyId: this.selectedCompanyId.toString() });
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
            //   if (this.userRoleLevel != 5) {
                  this.getDatasForPurchase($event);
            //   }
              this.getAttributeListbycompanyId($event);
              this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
                  if (rData.status == 'Success') {
                    
                      this.branchList = rData.data;
                      this.loadInitialData();
                      if (this.userRoleLevel == 5) {
                          // this.branchTransfer.patchValue({ bTransferSourcebranchId: this.selectedBranchId });
                           this.branchList = this.branchList.filter((each:any) =>each.branchId!=this.selectedBranchId);
                          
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
                      
                      const branchItems = this.branchTransfer.get('branchItems') as FormArray;
                      const unitCost = itemaster.itemasterAverageprice != null ? itemaster.itemasterAverageprice : 0;
                      const vat = ((1 * unitCost * parseFloat(this.vat)) / 100).toFixed(2);
                      branchItems.at(index).patchValue({
                          itemNumber: itemaster.itemasterNumber,
                          branchitembrand: '',
                          branchitemValueId: '',
                      });
                  }
              } else {
                  const branchItems = this.branchTransfer.get('branchItems') as FormArray;
                  branchItems.at(index).patchValue({
                      branchitemId: null,
                      branchitem:null,
                      purchaseitembrand: '',
                      purchaseitemValueId: '',
                  });
              }
          }
      
          processSalesItem(itemMaster: any, index: number, type: boolean) {
            console.log("---------itemMaster--------",itemMaster);
              if (type) {
                  const salesItems = this.branchTransfer.get('branchItems') as FormArray;
                  salesItems.at(index).patchValue({
                      itemId: { iteminventoryId: '', itemMaster },
                      branchitem:itemMaster.itemasterId,
                      itemNumber: itemMaster.itemasterNumber,
                      attributeList: [],
                      branchitemName: itemMaster.itemasterName,
                      branchitemUnit:itemMaster?.itemasterUnitId?.unitID
                  });
                  //console.log("index",index)
              }
              this.itemasterService.getItemBrandListByPartNumnber({ partNumber: itemMaster.itemasterNumber,companyId:this.branchTransfer.value.companyId }).subscribe((rdata: any) => {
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
              this.isSubmitForm = true;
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
              if (brandId) {
                this.itemasterService.getItemcheckByPartNumberBrandAndUnit({ partNumber: partNumber, brandId: brandId,companyId: this.branchTransfer.value.companyId,unitId:unit }).subscribe((rdata: any) => {
                      if (rdata.status === 'Success') {
                        salesItems.at(index).patchValue({
                            branchitem:rdata.data.itemasterId
                        });
                      }
                  });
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
              
              const i = newItems.findIndex(
                  (item: any) =>
                      item.branchitem.itemasterId === eachItem.value.branchitem.itemasterId &&
                      item.branchitembrand === eachItem.value.branchitembrand &&
                      item.branchitemValueId === eachItem.value.branchitemValueId
              );
      

              let attributeDetails = this.attributeList.find((item: any) => item.attributeId === attributeId);
              attributeDetails.itemattributeParentId = { attributeId: attributeId };


              let attributevalueDetails = attributeDetails.attributeValueItems.find((item: any) => item.attributevalueId === newItems[index].branchitemValueId);
      
              attributeDetails.itemattributeValueId = {
                  attributevalueId: newItems[index].branchitemValueId,
                  attributevalueContent: attributevalueDetails.attributevalueContent,
              };
      
              let attrArray = [];
              attrArray.push(attributeDetails);
              const ItemIdControl = eachItem.get('itemId') as FormGroup;
              if (ItemIdControl) {
                  ItemIdControl.patchValue({
                      ...ItemIdControl.value,
                      itemAttribute: attrArray,
                  });
              }
              console.log("------this.branchTransfer.get('branchItems')?.value[index]------",this.branchTransfer.get('branchItems')?.value[index]);
              console.log("------bbb------",this.branchTransfer.get('branchItems')?.value[index].bItemmaster.value);
        const itemMaster = this.branchTransfer.get('branchItems')?.value[index]?.itemId.itemMaster
            ? this.branchTransfer.get('branchItems')?.value[index]?.itemId.itemMaster
            : this.branchTransfer.get('branchItems')?.value[index]?.salesitemitemmaster;
        const itemNumber = itemMaster.itemasterNumber;
        const brandId = this.branchTransfer.get('branchItems')?.value[index].branchitembrand;
        const valueId = this.branchTransfer.get('branchItems')?.value[index].branchitemValueId;
        const branchItemsArray = this.branchTransfer.get('branchItems') as FormArray;
        const isDuplicate = branchItemsArray.controls.some(
            (item, i) =>
                i !== index &&
                item.get('itemId')?.value.itemMaster?.itemasterNumber === itemNumber &&
                item.get('branchitembrand')?.value === brandId &&
                item.get('branchitemValueId')?.value === valueId
        );
        if (isDuplicate) {
            this.appService.createToast('Duplicate Item Detected', 'warning');
            branchItemsArray.at(index).patchValue({
                branchitemValueId: '',
            });
            return;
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
                          branchitemSReqbyOthers: 0,
                          branchitemSReqbySelf: 0,
                          branchitemPendingOrder: rData.data.reservedStockQuantity,
                      });
              this.getItemStockdetails(rData.data.itemMaster?.itemasterId,this.branchTransfer.value.bTransferSourcebranchId,index);        
      
                  } else {
                    //   this.appService.createToast('Item is not added in this branch', 'warning');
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

                      this.getItemStockdetails(newItems[index].branchitem,this.branchTransfer.value.bTransferSourcebranchId,index);
                  }
              });
          }
      
          getItemStockdetails(itemMasterId:any,branchId:any,index:number){
      
          this.itemasterService.getItemStockdetails({itemasterId:itemMasterId,branchId:branchId}).subscribe((rData: any) => {
              if (rData.status === 'Success') {
      
                  this.branchItems.at(index).patchValue({
                          branchitemStockQuantity: rData.data.reservedStockQuantity?parseFloat(rData.data.iteminventoryStockQuantity)-parseFloat(rData.data.reservedStockQuantity):rData.data.iteminventoryStockQuantity,
                          branchitemStockInhand: rData.data.totalcompanyStock,
                          iteminventoryIsle:
                          rData.data.iteminventoryIsle && rData.data.iteminventoryIsle.branchBinconfigIsleName
                                ? this.toUpperCase(rData.data.iteminventoryIsle.branchBinconfigIsleName)
                                : '-',
                          iteminventoryRack: rData.data.iteminventoryRack ? rData.data.iteminventoryRack : '-',
                      });
                      console.log("---this.branchItems.value-----",this.branchItems.value)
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
logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Fieldzzz: ${key}, Errors:`, errors);
      }
    });
  }

      onUserChange(event: any) {
        this.branchTransfer.patchValue({
            bTransferAssignedTo: event,
        });
    }
    branchTransafer() {
        // this.isButtonDisabled = true;
         if (this.branchTransfer.valid) {
        this.AssigneeModal.open()
         }else{
            this.logFormValidationErrors(this.branchTransfer);
            this.isButtonDisabled = false;
            this.appService.createToast('Please enter the No.of Quantity!!!!', 'error');
    }
    }
    TransferNow() {
        this.isButtonDisabled = true;
        if (this.branchTransfer.valid) {
            
        this.branchTransfer.patchValue({
            bTransferStatus: 3,
        });
        console.log("-------this.branchTransfer.value---------",this.branchTransfer.value)
        this.service.branchTransfer_Request_initiate(this.branchTransfer.value).subscribe((rData: any) => {
            if (rData.statusCode == 200 && rData.status === 'Success') {
                this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                this.appService.createToast('Transfer Request Accept Successfully', 'success');
            } else {
                this.isButtonDisabled = false;
                this.appService.createToast('Request Failed!!!!', 'error');
            }
        });
    }else{
        
            this.isButtonDisabled = false;
            this.appService.createToast('Please enter the No.of Quantity!!!!', 'error');
    }
    }

    onDiscard() {

         Swal.fire({
                    icon: 'warning',
                    title: 'Discard this Transfer?',
                    text: 'The changes may not be saved and redirect to branch transfer list. Do you want to proceed?',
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
                        this.router.navigate(['/access-module/branch-transfer/branch-transfer-request-list']);
                    }
                });
        
     }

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
                branchItems.removeAt(index);
            }
        });
    }

    discardModal(){
        this.AssigneeModal.close();
         this.isButtonDisabled = false;
    }
onQuantityChange($event:any,index:number){
    const branchitems = this.branchTransfer.get('branchItems') as FormArray;
    console.log("------------$event-----",$event.target.value);
    console.log("------------$index-----",index);
    console.log("------------$branchitems-----",branchitems.value[index].branchitemStockQuantity);
    if($event.target.value>branchitems.value[index].branchitemStockQuantity){
            branchitems.at(index).patchValue({
                  bItemrequestedquantity: 0
              });
            this.appService.createToast('Insufficient stock at branch!!!!', 'warning');
            return;
    }
}
}
