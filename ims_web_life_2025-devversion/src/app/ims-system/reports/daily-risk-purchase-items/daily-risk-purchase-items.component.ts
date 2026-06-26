import { Component,ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";

@Component({
  selector: 'app-daily-risk-purchase-items',
  templateUrl: './daily-risk-purchase-items.component.html',
  styleUrls: ['./daily-risk-purchase-items.component.css'],
})
export class DailyRiskPurchaseItemsComponent {

  @ViewChild('PreviousHistoryModal') PreviousHistoryModal!: ModalComponent;
  itemsLoad: boolean = true;
  riskItemList: any[] = [];
  selectedItems: any[]=[];
  brandList: any[] = [];
  typeList: any[] = [];
    purchaseHistoryList: any[] = [];
    salesHistoryList: any[] = [];
    
    filteredriskItemParams = {
      'companyId': '',
      'page': 1,
      'size': 50,
      'startDate':'',
      'endDate':'',
      'partNumber':'',
      'settingsSalesMonthCount':3,
      'selectedBrandId':null,
      'selectedTypeId':null,
      'sortField':'imLastPoDate',
      'sortOrder':'asc'
    }
  selectedCompanyId: string = '0';
  userRoleLevel: number = 1;
  totalRows: number = 0;
  defaultDate: any = ''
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
    filteredParams = {
        page: 1,
        size: 10,
    };
cols = [
 { field: 'itemInfo', title: 'Item', sort: true },
 { field: 'totalStock', title: 'Current Stock', sort: true },
 { field: 'imAverageprice', title: 'Average Cost', sort: true },
 { field: 'imLastPoDate', title: 'Last Purchase Date', sort: true },
 { field: 'imLastPoQuantity', title: 'Last Purchased Qty', sort: true },
 { field: 'noOfDays', title: 'Ordered On', sort: true },
 { field: 'view', title: 'View', template: 'viewTemplate' },
 { field: 'itemasterIsRiskFlag', title: 'Action', template: 'itemasterIsRiskFlag' },
 { field: 'itemasterIsRiskComment', title: 'Comment', template: 'itemasterIsRiskComment' }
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

  riskCalendarform!: FormGroup;
    riskCalendar: FlatpickrOptions;
      constructor(
        private router: Router,
        private service: PostAuthService,
        public fb: FormBuilder,
        private appService: AppService
      ) {
      const today = new Date();
      const sevenDaysEarlier = new Date();
      sevenDaysEarlier.setDate(today.getDate());
      const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      this.riskCalendarform = this.fb.group({
        date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
      });
    
      this.riskCalendar = {
        defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
        dateFormat: 'Y-m-d',
        mode: 'range',
        position: 'auto left',
      };
            const userRoleData = localStorage.getItem('userRole') || '';
      const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
      this.userRoleLevel = userRole.roleLevelFlag || null;
        if (this.userRoleLevel === 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredriskItemParams.companyId = this.selectedCompanyId;
          // this.getDatasForPurchase(this.selectedCompanyId);
          
          this.DateFilter(this.defaultDate, true);
          this.getRiskItemsList();
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
  
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredriskItemParams.companyId = this.selectedCompanyId.toString();
          // this.getDatasForPurchase(this.selectedCompanyId);
          this.DateFilter(this.defaultDate, true);
          this.getRiskItemsList();
          
        } else {
          
        }
      }
  
    formatDate(dateString: string): string {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    }
  
      DateFilter(event: any, type = false) {
      const value = !type ? event.target.value : event;
      const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
      if (startDate && endDate) {
        this.filteredriskItemParams['startDate'] = startDate;
        this.filteredriskItemParams['endDate'] = endDate;
      } else if (startDate) {
        this.filteredriskItemParams['startDate'] = startDate;
        this.filteredriskItemParams['endDate'] = startDate;
      }
      // if (type) this.getRiskItemsList();
    }
      getRiskItemsList(){
   this.itemsLoad = true;
      this.service.getAllFilteredRiskItemList(this.filteredriskItemParams).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.totalRows = rData.data.totalElements;
          this.riskItemList = rData.data.content;
          this.totalRows = rData.data.totalElements;
          this.selectedItems = [];

  // IMPORTANT: convert 0-based to 1-based
  this.filteredriskItemParams.page = rData.data.number + 1;
  // this.riskItemList = rData.data.content;
          this.riskItemList = rData.data.content.map((item: any) => {
            return {
              ...item,
              imLastPoDate:this.formatDate(item?.imLastPoDate),
              noOfDays: this.calculateDays(item?.imLastPoDate),
              action:item?.itemasterIsRiskFlag,
              itemasterIsRiskFlag: item?.itemasterIsRiskFlag,
              imAverageprice:item?.imAverageprice.toFixed(2)
            };
      });
      this.itemsLoad = false;
        }
      });
    }

calculateDays(date: string) {
  if (!date) return '';

  const lastDate = new Date(date);
  const today = new Date();

  // remove time portion
  lastDate.setHours(0,0,0,0);
  today.setHours(0,0,0,0);

  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return '1 Day Ago';

  return `${diffDays} Days Ago`;
}


changeServer(event: any) {

  console.log("Table Event:", event);

  // Pagination
  if (event.current_page) {
    this.filteredriskItemParams.page = event.current_page;
  }

  if (event.pagesize) {
    this.filteredriskItemParams.size = event.pagesize;
  }
    this.filteredriskItemParams.sortField = event.sort_column;
    this.filteredriskItemParams.sortOrder = event.sort_direction;
  this.getRiskItemsList();
}
sortData(field: string, direction: string) {

  this.riskItemList = [...this.riskItemList].sort((a, b) => {

    let valueA = a[field];
    let valueB = b[field];

    if (valueA == null) return 1;
    if (valueB == null) return -1;

    console.log("---type---------",typeof valueA);
    console.log("---direction---------",direction);
    if (typeof valueA === 'string') {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }

    if (direction === 'asc') {
      return valueA > valueB ? 1 : -1;
    } else {
      return valueA < valueB ? 1 : -1;
    }

  });

}
  
    statusMap = {
    0: { label: 'Pending', class: 'badge-outline-warning' },
    1: { label: 'Completed', class: 'badge-outline-success' }
  };
  
  firstIcon = `<svg ...>...</svg>`;
  lastIcon  = `<svg ...>...</svg>`;
  prevIcon  = `<svg ...>...</svg>`;
  nextIcon  = `<svg ...>...</svg>`;
  

  resetFilters() {
    this.filteredriskItemParams.partNumber = '';
    this.filteredriskItemParams.selectedBrandId = null;
    this.filteredriskItemParams.selectedTypeId = null;
    this.riskCalendarform.reset();
    this.filteredriskItemParams.page = 1;
    this.getRiskItemsList();
  }

      getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.filteredriskItemParams.settingsSalesMonthCount=rData.data.settingsData.settingsSalesMonthCount;
                this.brandList = rData.data.brandDetails;
                this.typeList = rData.data.attributeList[0].attributeValueItems;
                this.getRiskItemsList();
            }
        });
    }
toggleSelectAll(event: any) {
  const checked = event.target.checked;

  this.riskItemList = this.riskItemList.map((item: any) => ({
    ...item,
    itemasterIsRiskFlag: checked
  }));
}

isAllSelected() {
  return this.riskItemList.every((item: any) => item.itemasterIsRiskFlag);
}
onRiskChange(row: any) {
  console.log("----------row--------",row)
  if(row.itemasterIsRiskFlag==0){
    row.itemasterIsRiskFlag =1;
    this.selectedItems.push({"imId":row.imId,"itemasterIsRiskFlag":row.itemasterIsRiskFlag,'itemasterIsRiskComment':row.itemasterIsRiskComment});
  }else{
    row.itemasterIsRiskFlag =0;
        this.selectedItems = this.selectedItems.filter(
      (item: any) => item.imId !== row.imId
    );
  }
}
hideSelected(){

  console.log("--------dd---------",this.riskItemList);
  const payload = this.riskItemList
  .filter(item => item.itemasterIsRiskFlag)
  .map(item => ({
    imId: item.imId,
    itemasterIsRiskComment: item.itemasterIsRiskComment,
    itemasterIsRiskFlag:item.itemasterIsRiskFlag
  }));
          this.service.updateItemMasterListRiskFlag(payload).subscribe((rData: any) => {
            if (rData.status == 'Success') {
              this.appService.createToast('Selected Items updated Successfully!!', 'success');
          this.filteredriskItemParams.partNumber = '';
          this.filteredriskItemParams.selectedBrandId = null;
          this.filteredriskItemParams.selectedTypeId = null;
              this.getRiskItemsList();
            }
        });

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


    capitalize(input: string): string {
        return input.charAt(0).toUpperCase() + input.slice(1);
    }
    togglePurchasePreviousHistoryModal(item: any, index: number, preserveTab: boolean = false): void {
      this.loadHistory(item, 'purchase', preserveTab);
    }

        private loadHistory(item: any, type: 'purchase' | 'sales', preserveTab: boolean = false): void {
            if (!preserveTab) this.PreviousHistoryModal.open();
            this.averagePrice = item?.imAverageprice;
            this.isHistoryLoading = true;
            this.poHistory = true;
            this.service.getItem_transaction_details_by_masterId({
                itemMasterId: item?.imId,
                companyId: this.filteredriskItemParams.companyId,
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
                    
                } else {
                    this.isHistoryLoading = false;
                    this.appService.createToast(`Can't fetch ${type} details`, 'danger');
                }
            });
        }

      private updateStockAndPrice(item: any, rData: any): void {
        if (item?.imAverageprice) {
            const filteredRow = this.salesMarginData.find(
                (row: { marginLimitStart: number | string; marginLimitEnd: number | string; marginType: number }) =>
                    row.marginType === 1 &&
                    item?.imAverageprice >= row.marginLimitStart &&
                    item?.imAverageprice <= row.marginLimitEnd
            );
            this.salesMargin = filteredRow ? filteredRow.marginSales : '0';
        }
        this.partnumber = item?.imNumber;
        this.brandname = item?.imBrandName;
        this.presentStock = rData.data.totalStock;
        this.newStock = rData.data.totalStock;
        const avg = Number(item?.imAverageprice || 0);
        this.presentAvgcost = Number(avg.toFixed(2));
        this.newAvgcost = Number(avg.toFixed(2));
        this.presentRSP = parseFloat((
            (parseFloat(item?.imAverageprice) * parseFloat(this.salesMargin)) +
            parseFloat(item?.imAverageprice)
        ).toFixed(2));
        this.newRSP = (this.newAvgcost * parseFloat(this.salesMargin) + this.newAvgcost).toFixed(2);
        this.typename = item?.imTypeName;
    }

    changeTab(tabName: any) {
        this.tab = tabName;
    }
}
