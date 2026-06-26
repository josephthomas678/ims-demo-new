import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-daily-reorder-items',
  templateUrl: './daily-reorder-items.component.html',
  styleUrls: ['./daily-reorder-items.component.css']
})
export class DailyReorderItemsComponent {
  @ViewChild('PreviousHistoryModal') PreviousHistoryModal!: ModalComponent;
generateReportForm!: FormGroup;
defaultDate: any;
sortDirection: 'asc' | 'desc' = 'asc';
isSorting=false;
sortField: string = '';
selectedBranch: any;
selectedBrand: any;
selectedType: any;
Math = Math;
    purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
    SaleDataCalendarform!: FormGroup;
    SaleDataCalendar: FlatpickrOptions;
    userRoleLevel: number = 1;
    itemsLoad: boolean = true;
    isLoading: boolean = true;
    brandList: any[] = [];
    branchList: any[] = [];
    lockedList: any[] = [];
    companyList: any[] = [];
    reorderItems: any[] =[];
      reordereDetails: any;
  temp_reordereDetails: any;
        filteredSalesDataParams = {
        companyId: '',
        branchId: '0',
        saleDataMode: 1,
        startDate: '',
        endDate: '',
        itemNumber: '',
        brand: null,
        type: null,
        page: 1,
        size: 50,
    };
        filteredParams = {
        page: 1,
        size: 10,
    };
    purchaseTotal: any;
        selectedRowIndex: number = 0;
    poHistory: boolean = false;
    totalRowsPO: number = 0;
    totalRowsSO: number = 0;
        selectedItemWrapper: any;
    purchasePagination = { page: 1, size: 10 };
    salesPagination = { page: 1, size: 10 };
        averagePrice = 0.0;
    partnumber: string = '';
    brandname: string = '';
    typename: string = '';
     selectedItem: any;
    isHistoryLoading: boolean = true;
    salesTotal: any;
    salesMarginData: any = [];
        salesMargin: any = '0';
    presentStock = 0;
    newStock = 0;
    presentAvgcost = 0.0;
    newAvgcost = 0.0;
    presentRSP = 0.0;
    newRSP = '0.0';
    tab: string = 'purchase';
    totalRows = 0;
    selectedItems: any[] = [];
    basketItems: any[] = [];
    showBasket: boolean = false;
    cols = [
  { field: 'isselected', title: '', sortable: false, width: '40px' },
  { field: 'itemInfo', title: 'Item', slot: 'itemInfo' },
  { field: 'stock', title: 'Current Stock', slot: 'stock' },
  { field: 'salesReorderItemSuperStockQuantity', title: 'Superseeded Stock', slot: 'stock' },
  { field: 'suggestedQty', title: 'Suggested Qty', slot: 'suggestedQty' },
  { field: 'supplier', title: 'Supplier', slot: 'supplier' },
  { field: 'price', title: 'Last Price', slot: 'price' },
  { field: 'lastPurchase', title: 'Last Purchase', slot: 'lastPurchase' },
  { field: 'status', title: 'Status', slot: 'status' },
  { field: 'action', title: 'Actions', slot: 'action' }
];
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
    search: string = '';
      constructor(
          public fb: FormBuilder,
          public appService: AppService,
          private router: Router,
          public itemasterService: ItemMasterService,
          private service: PostAuthService
      ) {
          this.generateReportForm = this.fb.group({
              salesreorderId: [null],
              salesreorderCompanyId: [null, Validators.required],
              salesReorderCompany: [Object, Validators.required],
              salesReorderStartDate: [null],
              salesReorderEndDate: [null],
              salesReorderBranch: [Object, Validators.required],
              salesreorderBranchId: [null],
              salesReorderApercentage: [null, Validators.required],
              salesReorderBpercentage: [null, Validators.required],
              salesReorderCpercentage: [null, Validators.required],
              salesReorderFpercentage: [null, Validators.required],
              salesReorderNpercentage: [null, Validators.required],
              salesReorderSpercentage: [null, Validators.required],
              salesReorderMode: [1],
              salesReorderBrand: [null],
              salesReorderType: [null],
              salesReorderLeadTime: [3, Validators.required],
              salesReorderReviewPeriod: [18, Validators.required],
              salesReorderBrandId: [Object],
              settingsSalesMonthCount:[6,Validators.required]
          });
          const today = new Date();
          const sevenDaysEarlier = new Date();
          sevenDaysEarlier.setDate(today.getDate());
          const formatDate = (date: Date): string => {
              const year = date.getFullYear();
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const day = String(date.getDate()).padStart(2, '0');
              return `${year}-${month}-${day}`;
          };
          this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
          this.SaleDataCalendarform = this.fb.group({
              date3: [this.defaultDate],
          });
          this.SaleDataCalendar = {
              defaultDate: this.defaultDate,
              dateFormat: 'Y-m-d',
              mode: 'range',
              position: 'auto left',
          };
          this.DateFilter(this.defaultDate, true);
          const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
          this.userRoleLevel = userRole.roleLevelFlag;
          if (this.userRoleLevel == 5) {
              this.filteredSalesDataParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
              this.filteredSalesDataParams.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
              // this.getLockedatributeList(this.filteredSalesDataParams.companyId);
              // this.onCompanyChange(this.filteredSalesDataParams.companyId);
            //   this.getDatasForPurchase(this.filteredSalesDataParams.companyId);
            this.getDailyreorderReportListbycompanyId();
          } else {
              this.filteredSalesDataParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
              // this.getLockedatributeList(this.filteredSalesDataParams.companyId);
              this.getDailyreorderReportListbycompanyId();
            //   this.getDatasForPurchase(this.filteredSalesDataParams.companyId);
          }
      }

    ngOnInit(): void {

        
    }
        getLockedatributeList(companyId: any) {
        this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
            if (rdata.status == 'Success') {
                this.lockedList = rdata.data;
            }
        });
    }
    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
        if (startDate && endDate) {
            this.filteredSalesDataParams['startDate'] = startDate;
            this.filteredSalesDataParams['endDate'] = endDate;
            this.generateReportForm.patchValue({
                salesReorderStartDate: startDate,
                salesReorderEndDate: endDate,
            });
        } else if (startDate) {
            this.filteredSalesDataParams['startDate'] = startDate;
            this.filteredSalesDataParams['endDate'] = startDate;
            this.generateReportForm.patchValue({
                salesReorderStartDate: startDate,
                salesReorderEndDate: startDate,
            });
        }
    }
    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.generateReportForm.patchValue({
                    salesReorderApercentage: rData.data.settingsData.settingsApercentage,
                    salesReorderBpercentage: rData.data.settingsData.settingsBpercentage,
                    salesReorderCpercentage: rData.data.settingsData.settingsCpercentage,
                    salesReorderFpercentage: rData.data.settingsData.settingsFpercentage,
                    salesReorderNpercentage: rData.data.settingsData.settingsNpercentage,
                    salesReorderSpercentage: rData.data.settingsData.settingsSpercentage,
                    settingsSalesMonthCount:rData.data.settingsData.settingsSalesMonthCount
                });
                this.brandList = rData.data.brandDetails;
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                this.onCompanyChange(this.filteredSalesDataParams.companyId);
            }
        });
            }
        });
    }
       onCompanyChange($event: any, search = false) {
        if ($event) {
            this.filteredSalesDataParams.companyId = $event;
            let company = this.companyList.find(comp => comp.companyId == this.filteredSalesDataParams.companyId);
            console.log("--------company----------",company);
            this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
                if (rData.status == 'Success') {
                    this.itemsLoad = false;
                    this.generateReportForm.patchValue({
                        salesreorderCompanyId: company?.companyId,
                        salesReorderCompany: company,
                    });
                    this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
                    if (this.userRoleLevel != 5) {
                        this.filteredSalesDataParams.branchId = this.branchList[0].branchId;
                    }
                    this.getDailyreorderReportListbycompanyId();
                }
            });
        }
    } 

    getDailyreorderReportListbycompanyId(){

            this.service.getDailyreorderReportListbycompanyId(this.filteredSalesDataParams).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                            //  this.temp_reordereDetails = this.reordereDetails = rData.data.content;
                             this.reorderItems = rData.data.content.map((item: any) => ({
                              ...item,
                              isselected: false,
                              qty:item?.salesReorderItemQtypurchse?Math.ceil(item?.salesReorderItemQtypurchse):0,
                              price:item.salesReorderItemAveragecost
                          }));
                             this.totalRows = rData.data.totalElements;
        //   this.reordereDetails.reorderItems = this.sortReorderItems(rData.data.content);
                    this.isLoading = false;
                    this.itemsLoad = false;
                } else {
                    this.isLoading = false;
                    this.itemsLoad = false;
                }
            });
    }

      private sortReorderItems(items: any[]): any[] {
    if (!Array.isArray(items)) return [];
    return [...items].sort((a, b) => {
      const priceCompare = a.salesReorderItemPriceClass.localeCompare(b.salesReorderItemPriceClass);
      if (priceCompare !== 0) return priceCompare;
      return a.salesReorderItemQtyClass.localeCompare(b.salesReorderItemQtyClass);
    });
  }

  sortTable(field: string): void {
  this.isSorting=true;
  
  if (!this.reordereDetails?.reorderItems) {
    return;
  }
  console.log("-------field---------",field);
  setTimeout(() => {
  // Toggle sort direction
  if (this.sortField === field) {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    this.sortField = field;
    this.sortDirection = 'asc';
  }

  this.reordereDetails.reorderItems.sort((a: any, b: any) => {
    const valA = this.getSortValue(a, field);
    const valB = this.getSortValue(b, field);

    if (valA == null && valB == null) return 0;
    if (valA == null) return this.sortDirection === 'asc' ? -1 : 1;
    if (valB == null) return this.sortDirection === 'asc' ? 1 : -1;

    return this.sortDirection === 'asc'
      ? valA - valB
      : valB - valA;
  });
      this.isSorting = false;

  }, 0);
}

getSortValue(item: any, field: string): number {
  switch (field) {

    case 'salesReorderItemAveragecost':
      return item.salesReorderItemAveragecost ?? 0;

    case 'salesReorderItemQuantitySold':
      return item.salesReorderItemQuantitySold ?? 0;

    case 'salesReorderItemStockQuantity':
      return item.salesReorderItemStockQuantity ?? 0;

    case 'salesReorderItemSaleperMonth':
      return item.salesReorderItemSaleperMonth ?? 0;

    case 'salesReorderSafetyQuantity':
      return item.salesReorderSafetyQuantity ?? 0;

    case 'salesReorderItemreorderQuantity':
      return item.salesReorderItemreorderQuantity ?? 0;

    case 'salesReorderItemQtypurchse':
      return item.salesReorderItemQtypurchse ?? 0;

    case 'salesReorderItemSaleProbability':
      // Sorting by actual probability (not % text)
      return (item.salesReorderItemSaleProbability ?? 0) * 100;

    case 'MSC':
      // MSC = SaleProbability * 12 (as per your UI)
      return (item.salesReorderItemSaleProbability ?? 0) * 12;

    case 'salesReorderItemSaleDeviation':
      return item.salesReorderItemSaleDeviation ?? 0;

    default:
      return 0;
  }
}

resetFilter(){

  this.selectedBranch = null;
  this.selectedBrand = null;
  this.selectedType = null;


}
    togglePurchasePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
      console.log("-------------item--------",item);
        this.loadHistory(item, 'purchase', preserveTab);
    }
        capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }
        formatDate(dateString: string): string {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    }
        private loadHistory(item: any, type: 'purchase' | 'sales', preserveTab: boolean = false): void {
          if (!preserveTab) this.PreviousHistoryModal.open();
            this.selectedItemWrapper = item?.salesReorderItemaster;
            this.averagePrice = item?.salesReorderItemaster?.itemasterAverageprice;
            this.selectedItem = item.salesReorderItemaster;
            this.isHistoryLoading = true;
            this.poHistory = true;
            // if (item.value.newItemFlag) {
            //     if (type === 'purchase') this.purchaseHistoryList = [];
            //     if (type === 'sales') this.salesHistoryList = [];
            //     this.appService.createToast(`No ${type} history found`, 'danger');
            //     this.isHistoryLoading = false;
            //     return;
            // }
            this.service.getItem_transaction_details_by_masterId({
                itemMasterId: item?.salesReorderItemaster?.itemasterId,
                companyId: this.filteredSalesDataParams.companyId,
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
                    // if (!preserveTab) this.PreviousHistoryModal.open();
                } else {
                    this.isHistoryLoading = false;
                    this.appService.createToast(`Can't fetch ${type} details`, 'danger');
                }
            });
        }
            private updateStockAndPrice(item: any, rData: any): void {
        if (item?.salesReorderItemaster?.itemasterAverageprice) {
            const filteredRow = this.salesMarginData.find(
                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                    row.marginType === 1 &&
                    item?.salesReorderItemaster.itemasterAverageprice >= row.marginLimitStart &&
                    item?.salesReorderItemaster.itemasterAverageprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : '0';
        }
        this.partnumber = item?.salesReorderItemaster.itemasterNumber;
        this.brandname = item?.salesReorderItemaster.brandName;
        this.presentStock = rData.data.totalStock;
        this.newStock = rData.data.totalStock;
        this.presentAvgcost = item?.salesReorderItemaster.itemasterAverageprice
            ? item?.salesReorderItemaster.itemasterAverageprice.toFixed(2)
            : 0.0;
        this.newAvgcost = parseFloat((item?.salesReorderItemaster.itemasterAverageprice).toFixed(2));
        this.presentRSP = (
            item?.salesReorderItemaster.itemasterAverageprice * parseFloat(this.salesMargin) +
            item?.salesReorderItemaster.itemasterAverageprice
        ).toFixed(2);
        this.newRSP = (this.newAvgcost * parseFloat(this.salesMargin) + this.newAvgcost).toFixed(2);
        this.typename = item?.salesReorderItemaster?.itemAttribute[0]?.itemattributeValueId?.attributevalueCode;
    }

        changeTab(tabName: any) {
        this.tab = tabName;
    }

    changeCurentServer(data: any){
             this.filteredSalesDataParams.page = data.current_page;
            this.filteredSalesDataParams.size = data.pagesize;
            this.getDailyreorderReportListbycompanyId();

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
loadReorderData(){


}

getClassInfo(cls: string) {

  if (!cls) return { icon: '', label: 'Unclassified', color: 'bg-gray-200 text-gray-600' };

  if (cls === 'DEAD')
    return { icon: '🔴', label: 'High Risk Stock', color: 'bg-red-100 text-red-700' };

  if (cls === 'NEW')
    return { icon: '🟣', label: 'New Stock', color: 'bg-purple-100 text-purple-700' };

  const green  = ['AF','BF','CF'];
  const blue   = ['AN','BN','CN'];
  const yellow = ['AS','BS','CS'];

  if (green.includes(cls))
    return { icon: '🟢', label: 'Fast Moving', color: 'bg-green-100 text-green-700' };

  if (blue.includes(cls))
    return { icon: '🔵', label: 'Normal Moving', color: 'bg-blue-100 text-blue-700' };

  if (yellow.includes(cls))
    return { icon: '🟡', label: 'Slow Moving', color: 'bg-yellow-100 text-yellow-700' };

  return { icon: '', label: 'Unclassified', color: 'bg-gray-200 text-gray-600' };
}

getStatusClass(status: string) {
  switch (status) {
    case 'Critical':
      return 'bg-red-100 text-red-600';

    case 'Reorder Required':
      return 'bg-blue-100 text-blue-600';

    case 'Slow Moving':
      return 'bg-yellow-100 text-yellow-700';

    case 'No Movement':
      return 'bg-red-200 text-red-700';

    case 'Sufficient':
      return 'bg-purple-100 text-purple-600';

    case 'Healthy':
      return 'bg-green-100 text-green-600';

    case 'New Item':
      return 'bg-indigo-100 text-indigo-600';

    default:
      return 'bg-gray-100 text-gray-600';
  }
}

getItemStatus(row: any): string {

  const stock = row.salesReorderItemStockQuantity || 0;
  const suggested = Math.ceil(row.salesReorderItemQtypurchse || 0);
  const salePerMonth = row.salesReorderItemSaleperMonth || 0;
  const freq = row.salesReorderItemFrequencyClass;

//   // 1. New Item (highest priority)
//   if (row.salesReorderItemaster?.typeName === 'New') {
//     return 'New Item';
//   }

  // 2. Out of stock
  if (stock === 0 && suggested > 0) {
    return 'Critical';
  }

  // 3. No movement
  // if (salePerMonth === 0 || freq === 'Z') {
  //   return 'No Movement';
  // }

  // 4. Low stock
  if (stock > 0 && stock < suggested) {
    return 'Reorder Required';
  }

  // 5. Slow moving
  if (salePerMonth > 0 && salePerMonth < 1) {
    return 'Slow Moving';
  }

  // 6. Overstock
  if (stock > suggested * 2) {
    return 'Sufficient';
  }

  // 7. Healthy
  return 'Healthy';
}

toggleSelection(row: any, event: any) {
  if (event.target.checked) {
    this.selectedItems.push(row);
  } else {
    this.selectedItems = this.selectedItems.filter(
      item => item.salesReorderItemId !== row.salesReorderItemId
    );
  }


}



addToBasket() {
  console.log('Selected Items:', this.selectedItems);

  // Your API call or logic here
}

removeFromBasket(index: number,salesReorderItemId:any) {
  this.selectedItems.splice(index, 1);
      this.selectedItems = this.selectedItems.filter(
      item => item.salesReorderItemId !== salesReorderItemId
    );
}

increaseQty(index: number) {
  this.selectedItems[index].qty++;
}

decreaseQty(index: number) {
  if (this.selectedItems[index].qty > 1) {
    this.selectedItems[index].qty--;
  }
}

getBasketTotal(): number {
  return this.selectedItems.reduce(
    (sum, item) => sum + (item.price * item.qty),
    0
  );
}

createPurchaseOrder() {
  localStorage.removeItem("selectedItems");
  localStorage.setItem("selectedItems", btoa(btoa(JSON.stringify(this.selectedItems))));
   this.router.navigate(['/access-module/report/selected-reorder-list']);
}
}
