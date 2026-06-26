import { Component, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-purchase-request-list',
  templateUrl: './purchase-request-list.component.html',
  styleUrls: ['./purchase-request-list.component.css']
})

export class PurchaseRequestListComponent {

  @ViewChild('purchaserequestDetailsModal') purchaserequestDetailsModal !: ModalComponent;
  @ViewChild('DetailsModal') DetailsModal !: ModalComponent;
  filteredpurchaseList: any[] = [];
  purchaseHistoryList: any[] = [];
  salesHistoryList: any[] = [];
  stockHistoryList: any[] = [];
  transferHistoryList: any[] = [];
  userList: any[] = [];
  userDet = {}
  purchaseCalendarform!: FormGroup;
  purchaseCalendar: FlatpickrOptions;
  itemsLoad: boolean = true;
  companyList: any;
  branchList: any;
  purchaseData: any;
  userId: any;
  attributeList: any;
  brandDetails: any;
  ItemDetails: any;
  purchaseTotal: any;
  salesTotal: any;
  isPrint: boolean = false;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  totalRows: number = 0;
  tab: string = 'purchase';
  poHistory: boolean = false;
  currentSalesPage = 0;
  pageSizeSales = 10;
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalSalesPages = 0;
  currentTransferPage = 0;
  totalTransferPages = 0;
  partnumber: string = '';
  brandname: string = '';

  filteredParams = {
    'page': 0,
    'size': 10,
  }

  filteredListParams = {
    'companyId': '',
    'branchId': '',
    'startDate': '',
    'endDate': '',
    'brandId': '',
    'statusId': '',
    'page': 1,
    'size': 20
  }

  cols: any[] = [
    { field: 'itemasterNumber', title: 'Part NO.' },
    { field: 'itemasterName', title: 'Description' },
    { field: 'brand', title: 'Brand' },
    { field: 'attribute', title: 'Attributes' },
    { field: 'userName', title: 'Req By' },
    { field: 'availableStock', title: 'Curr. Stock' },
    { field: 'purchaserequestQuantity', title: 'Req Stock' },
    { field: 'purchasedQuantity', title: 'Qty Purchased' },
    { field: 'purchaserequestCreatedOn', title: 'Requested Date' },
    { field: 'action', title: 'Action', headerClass: 'justify-center' },
  ];

  purchaseRequestStatus = [
    { 'statusId': 0, 'statusName': 'PENDING' },
    { 'statusId': 1, 'statusName': 'PURCHASED' },
    { 'statusId': 2, 'statusName': 'CANCELLED' },
  ];

  constructor(
    public fb: FormBuilder,
    public itemasterService: ItemMasterService,
    private service: PostAuthService,
    private appService: AppService,
  ) {
    this.userId = localStorage.getItem("userId");
    this.userId = JSON.parse(atob(atob(atob(this.userId))));
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.purchaseCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.purchaseCalendar = {
      defaultDate: `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel === 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredListParams.companyId = this.selectedCompanyId;
      this.filteredListParams.branchId = this.selectedBranchId;
      this.getAllCompanyList();
      this.getDatasForPurchase(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredListParams.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getAllPurchaseRequestList();
    } else {
      this.getAllCompanyList();
    }
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
  }

  changeServer(data: any) {
    this.filteredListParams.page = data.current_page;
    this.filteredListParams.size = data.pagesize;
    this.getAllPurchaseRequestList();
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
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
      this.filteredListParams['startDate'] = startDate;
      this.filteredListParams['endDate'] = endDate;
    } else if (startDate && !endDate) {
      this.filteredListParams['startDate'] = startDate;
      this.filteredListParams['endDate'] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;

        if (this.userRoleLevel != 5) {
          this.selectedCompanyId = rData.data[0].companyId;
          this.filteredListParams.companyId = this.companyList[0].companyId
          this.onCompanyChange(this.filteredListParams.companyId);
          this.getDatasForPurchase(rData.data[0].companyId);
        }
        this.getAllPurchaseRequestList();

      }
    });
  }

  // onCompanyChange(companyID: any) {
  //   this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
  //     if (rData.status == "Success") {
  //       this.branchList = rData.data;
  //     }
  //   });
  // }

  onCompanyChange(companyID: any) {
    this.filteredListParams.branchId = '';
    this.branchList = [];
    this.filteredListParams.companyId = companyID;
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredListParams.branchId = this.selectedBranchId;

        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredListParams.branchId = this.selectedBranchId;
        }
        this.getDatasForPurchase(this.selectedCompanyId);
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.purchaseData = rData.data;
        this.brandDetails = this.purchaseData.brandDetails;
        this.attributeList = this.purchaseData.attributeList[0].attributeValueItems
        this.userList = rData.data.userList;
        const userDetails = rData.data.userList.find(
          (user: { userId: any }) => user.userId == this.userId
        );
        if (userDetails) this.userDet = userDetails
      }
    });
  }

  getAllPurchaseRequestList() {
    this.itemsLoad = true;
    this.service.getAllPurchaseRequestList(this.filteredListParams).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.totalRows = rdata.data.totalElements;
        this.filteredpurchaseList = rdata.data.content.map((item: any) => {
          return {
            ...item,
            purchaserequestId: item.purchaserequestId,
            itemasterNumber: this.toUpperCase(item.purchaserequestritemId.itemasterNumber),
            userName: this.toCamelCase(item.purchaserequestSalesmanId.userName),
            purchaserequestQuantity: item.purchaserequestQuantity,
            purchaserequestStatus: item.purchaserequestStatus,
            itemasterName: this.toCamelCase(item.purchaserequestritemId.itemasterName),
            purchaserequestCreatedOn: this.formatDate(item.purchaserequestCreatedOn),
            brand: this.toCamelCase(item.purchaserequestritemId.itemasterBrandId.brandName),
            attribute: item.purchaserequestritemId.itemAttribute,
            availableStock: item.purchaserequestritemId.itemInventoryDetails.reduce((sum: any, eachItem: { iteminventoryStockQuantity: any; }) => sum + eachItem.iteminventoryStockQuantity, 0)
          };
        });
        this.itemsLoad = false;
      } else {
        this.itemsLoad = false;
      }
    });
  }

  printView(): void {
    this.isPrint = true
    this.service.purchaseRequestPrint(this.filteredListParams).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
        this.isPrint = false;
      }
    });
  };

  toggleCreatepurchaserequestDetailsModal() {
    this.purchaserequestDetailsModal.open();
  }

  handlePurchaseRequest(eventData: any): void {
    if (eventData) {
      this.getAllPurchaseRequestList();
      this.purchaserequestDetailsModal.close();
    }
  }

  updatePurchaseRequest(item: any, type: any) {
    this.itemsLoad = true;
    const paramsData = {
      'purchaserequestId': item.purchaserequestId,
      'purchaserequestQuantity': item.purchaserequestQuantity,
      'purchasedQuantity': type == 2 ? 0 : item.purchasedQuantity,
      'purchaserequestSalesmanId': item.purchaserequestSalesmanId,
      'purchaserequestStatus': type,
      'purchaserequestritemId': item.purchaserequestritemId
    }
    this.service.updatePurchaseRequest(paramsData).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.getAllPurchaseRequestList();
      } else {
        this.appService.createToast("Could'nt update purchase quantity", 'danger');
      }
    });
  }

  changeStatus(item: any, type: any, value: any) {
    if (item.purchasedQuantity > 0 || type == 2) {
      Swal.fire({
        icon: 'warning',
        title: value ? 'Mark As Purchased?' : 'Cancel this Purchase Request?',
        text: value ? "No more changes can be made after marking purchase in this request. Do you want to proceed?" : "No more changes can be made after neglecting this request. Do you want to proceed?",
        showCancelButton: true,
        confirmButtonText: value ? 'CONFIRM PURCHASE' : 'REJECT REQUEST',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        customClass: {
          popup: 'sweet-alert-popup',
        },
      }).then((result: any) => {
        if (result.value) {
          this.updatePurchaseRequest(item, type)
        }
      });
    } else {
      this.appService.createToast('Please Provide Purchased Quantity', 'danger');
    }
  }

  // handleFilterUserPurchaseRequest(eventData: any): void {
  //   if (eventData) {
  //     this.filteredListParams = {
  //       'companyId': eventData.companyId ? eventData.companyId : this.filteredListParams['companyId'],
  //       'branchId': eventData.branchId,
  //       'startDate': eventData.startDate,
  //       'endDate': eventData.endDate,
  //       'brandId': eventData.brandId,
  //       'statusId': eventData.statusId,
  //       'page': 1,
  //       'size': 20
  //     }
  //     this.getAllPurchaseRequestList()
  //   }
  // }
  changePage(page: number, data: any) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.toggleDetailsModal(data, true);
    }
  }
  onPageSizeChange(data: any) {
    this.currentPage = 0;
    this.toggleDetailsModal(data, true);
  }
  getTotalPurchaseQuantity(): number {
    return this.purchaseHistoryList.reduce((total, item) => {
      return total + (item.costsheetItemQuantity || 0);
    }, 0)
  }

  getTotalSalesQuantity(): string {
    const total = this.salesHistoryList.reduce((sum: number, item: any) => {
      return sum + (item.salesitemQuantity || 0);
    }, 0);
    return total;
  }
  onPageSizeSalesChange(data: any) {
    this.currentSalesPage = 0;
    this.toggleDetailsModal(data, true);
  }

  changeSalesPage(page: number, data: any) {
    if (page >= 0 && page < this.totalSalesPages) {
      this.currentSalesPage = page;
      this.toggleDetailsModal(data, true);
    }
  }
  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }
  toggleDetailsModal(data: any, preserveTab: boolean = false) {
    console.log("------data-------", data);
    if (!preserveTab) {
      this.tab = 'purchase';
    }
    this.poHistory = true;
    if (this.tab.toLowerCase() === 'sales') {
      this.filteredParams.page = this.currentSalesPage;
      this.filteredParams.size = this.pageSizeSales;
    } else {
      this.filteredParams.page = this.currentPage;
      this.filteredParams.size = this.pageSize;
    }
    this.purchaseHistoryList = [];
    this.salesHistoryList = [];
    this.service.getItem_transaction_details_by_masterId({ "itemMasterId": data?.purchaserequestritemId?.itemasterId, "companyId": this.selectedCompanyId, "page": this.filteredParams.page, "size": this.filteredParams.size }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.poHistory = false;
        const purchaseHistory = rData.data.purchaseHistory;
        const saleHistory = rData.data.saleHistory;
        const returnHistory = rData.data.purchaseReturnHistory;
        const saleReturnHistory = rData.data.saleReturnHistory;
        const transferHistory = rData.data.transferDetails;
        this.currentPage = purchaseHistory.number;
        this.totalPages = purchaseHistory.totalPages;
        this.purchaseTotal = rData.data.totalPurchaseCostSumPO
        this.salesTotal = rData.data.totalUnitCostSumSO
        this.purchaseHistoryList = purchaseHistory.content.map((item: any) => {
          return {
            ...item,
            supplierName: item.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
            costsheetInvoiceNumber: item.costsheetInvoiceNumber ? this.capitalize(item.costsheetInvoiceNumber) : '-',
            costsheetUpdatedOn: this.formatDate(item.costsheetApprovedDate),
            costsheetItemQuantity: item.costsheetItems ? item.costsheetItems[0].costsheetItemQuantity : 0,
            costsheetItemLandedCost: item.costsheetItems ? item.costsheetItems[0].costsheetItemLandedCost : 0,
            costsheetItemUnitcost: item.costsheetItems ? item.costsheetItems[0].costsheetItemUnitcost : 0,
            costsheetReturnInvoiceNumber: '-',
            purchaseorderTransactionType: item.costsheetPurchaseOrder?.purchaseorderTransactionType == 1 ? true : false,
            poType: item.costsheetPurchaseOrder?.purchaseorderType?.purchaseTypeName,
            type: 0
          };
        });
        returnHistory.content.map((item: any) => {
          let temp = {
            supplierName: item.costsheetReturnCostSheet.costsheetPurchaseOrder?.purchaseorderSupplier?.supplierName || 'Unknown Supplier',
            costsheetInvoiceNumber: item.costsheetReturnCostSheet.costsheetInvoiceNumber ? this.capitalize(item.costsheetReturnCostSheet.costsheetInvoiceNumber) : '-',
            costsheetReturnInvoiceNumber: item.costsheetReturnInvoiceNumber ? this.capitalize(item.costsheetReturnInvoiceNumber) : '-',
            costsheetUpdatedOn: this.formatDate(item.costsheetReturnApprovedDate),
            costsheetItemQuantity: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemQuantity : 0,
            costsheetItemLandedCost: "-",
            costsheetItemUnitcost: item.costsheetReturnItems ? -item.costsheetReturnItems[0].csReturnItemUnitcost : 0,
            type: 1
          };
          this.purchaseHistoryList.push(temp);
        });
        this.currentSalesPage = saleHistory.number;
        this.totalSalesPages = saleHistory.totalPages;
        this.salesHistoryList = saleHistory.content.map((item: any) => {
          return {
            ...item,
            salesorderInvoiceNumber: item.salesorderInvoiceNumber,
            customerName: item.salesorderCustomer?.customerType == 1 ? item.salesorderCustomer?.customerCompanyName : item.salesorderCustomer?.customerContactName,
            salesorderInvoiceDate: item.salesorderApprovedeDate ? this.formatDate(item.salesorderApprovedeDate) : this.formatDate(item.salesorderInvoiceDate),
            salesitemQuantity: item.salesItems ? item.salesItems[0].salesitemQuantity : 0,
            salesitemUnitcost: item.salesItems ? item.salesItems[0].salesitemUnitcost : 0,
            type: 0
          };
        });
        saleReturnHistory.content.map((item: any) => {
          let temp = {
            salesorderInvoiceNumber: item.salesReturnInvoiceNumber,
            customerName: item.salesReturnSalesOrder.salesorderCustomer?.customerType == 1 ? item.salesReturnSalesOrder.salesorderCustomer?.customerCompanyName : item.salesReturnSalesOrder.salesorderCustomer?.customerContactName,
            salesorderInvoiceDate: item.salesReturnApprovedDate ? this.formatDate(item.salesReturnApprovedDate) : this.formatDate(item.salesReturnUpdatedOn),
            salesitemQuantity: item.salesReturnItems ? -item.salesReturnItems[0].salesItemReturnedQuantity : 0,
            salesitemUnitcost: item.salesReturnItems ? -item.salesReturnItems[0].salesReturnItemUnitcost : 0,
            type: 1
          }
          this.salesHistoryList.push(temp);
        });
        this.stockHistoryList = rData.data.itemstockdetails.content.map((stock: any) => {
          return {
            ...stock,
            branch: stock.iteminventoryBranch ? stock.iteminventoryBranch.branchName : '-',
            currentStock: stock.iteminventoryStockQuantity ? (stock.iteminventoryStockQuantity).toFixed(2) : '0.00',
            totalPurchased: stock.itemMaster ? (stock.itemMaster.totalPurchasedQuantity).toFixed(2) : '0.00',
            totalSold: stock.itemMaster ? (stock.itemMaster.totalSoldQuantity).toFixed(2) : '0.00',
            totalPurchaseReturned: stock.itemMaster ? (stock.itemMaster.totalPurchaseReturnQuantity).toFixed(2) : '0.00',
            totalSoldReturned: stock.itemMaster ? (stock.itemMaster.totalSoldReturnQuantity).toFixed(2) : '0.00'
          }
        });

        this.currentTransferPage = transferHistory.number;
        this.totalTransferPages = transferHistory.totalPages;
        this.transferHistoryList = transferHistory.content.map((item: any) => {
          return {
            ...item,
            bTransferNumber: item.bTransferNumber,
            fromBranchName: item.fromBranchName,
            bItemquantity: item.bItemquantity,
            toBranchName: item.toBranchName,
            asigneeName: item.asigneeName,
            bTransferStatus: item.bTransferStatus
          };
        });
      }
    });
    this.partnumber = data?.purchaserequestritemId?.itemasterNumber;
    this.brandname = data?.purchaserequestritemId?.itemasterBrandId?.brandName;
    this.ItemDetails = data?.purchaserequestritemId;
    this.ItemDetails.createdby = this.userList.find((item: any) => item.userId === data?.purchaserequestritemId?.itemasterCreatedBy).userName;
    this.ItemDetails.updatedby = this.userList.find((item: any) => item.userId === data?.purchaserequestritemId?.itemasterUpdatedBy).userName;
    this.DetailsModal.open();
  }
}