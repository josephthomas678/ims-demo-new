import { Component, OnInit, ViewChild } from '@angular/core';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { ModalComponent } from 'angular-custom-modal';
import Swal from 'sweetalert2';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-purchase-request',
  templateUrl: './purchase-request.component.html',
  styleUrls: ['./purchase-request.component.css']
})

export class PurchaseRequestComponent implements OnInit {

  @ViewChild('purchaserequestDetailsModal') purchaserequestDetailsModal !: ModalComponent;
  @ViewChild('DetailsModal') DetailsModal !: ModalComponent;
  purchaseList: any[] = [];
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
  poHistory: boolean = false;
  tab: string = 'purchase';
  companyList: any;
  branchList: any;
  purchaseData: any;
  userId: any;
  attributeList: any;
  brandDetails: any;
  ItemDetails: any;
  partnumber: string = '';
  brandname: string = '';
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  userRoleLevel: number = 1;
  totalRows: number = 0;
  currentSalesPage = 0;
  pageSizeSales = 10;
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalSalesPages = 0;
  currentTransferPage = 0;
  totalTransferPages = 0;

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

  cols = [
    { field: 'itemasterNumber', title: 'Part No.' },
    { field: 'itemasterName', title: 'Description' },
    { field: 'brand', title: 'Brand' },
    { field: 'attribute', title: 'Attributes' },
    { field: 'userName', title: 'Requested By' },
    { field: 'availableStock', title: 'Current Stock' },
    { field: 'purchaserequestQuantity', title: 'Requested Stock' },
    { field: 'purchasedQuantity', title: 'Quantity Purchased' },
    { field: 'purchaserequestCreatedOn', title: 'Requested Date' },
    { field: 'action', title: 'Action', headerClass: 'justify-center' },
  ];

  purchaseRequestStatus = [
    { 'statusId': 0, 'statusName': 'Pending' },
    { 'statusId': 1, 'statusName': 'Approved' },
    { 'statusId': 2, 'statusName': 'Neglected' },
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
      this.onCompanyChange(this.selectedCompanyId);
      this.filteredListParams.branchId = this.selectedBranchId;

      this.getAllCompanyList();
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

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  toCamelCase(customerName: string): string {
    return customerName
      .toLowerCase()
      .split(' ')
      .map(customerName => customerName.charAt(0).toUpperCase() + customerName.slice(1))
      .join(' ');
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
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
    if (!type) this.getAllPurchaseRequestList();
  }

  getAllCompanyList(prvFilterValues = false) {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel != 5) {
          this.selectedCompanyId = rData.data[0].companyId;
          this.filteredListParams.companyId = this.companyList[0].companyId
        }
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.filteredListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        this.getDatasForPurchase(companyID);
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredListParams.branchId = this.selectedBranchId;
        }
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
        this.attributeList = this.purchaseData.attributeList[0].attributeValueItems;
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
            attribute: (item.purchaserequestritemId.itemAttribute),
            availableStock: item.purchaserequestritemId.itemInventoryDetails.reduce((sum: any, eachItem: { iteminventoryStockQuantity: any; }) => sum + eachItem.iteminventoryStockQuantity, 0)
          };
        });
        this.itemsLoad = false;
      } else {
        this.itemsLoad = false;
      }
    });
  }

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
      'purchaserequestSalesmanId': item.purchaserequestSalesmanId,
      'purchaserequestStatus': type,
      'purchaserequestritemId': item.purchaserequestritemId
    }
    this.service.updatePurchaseRequest(paramsData).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.getAllPurchaseRequestList();
      }
    });
  }

  changeStatus(item: any, type: any, value: any) {
    Swal.fire({
      icon: 'warning',
      title: value ? 'Approve Purchase Request?' : 'Neglect this Purchase Request?',
      text: value ? "No more changes can be made after approving this request. Do you want to proceed?" : "No more changes can be made after neglecting this request. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: value ? 'APPROVE' : 'NEGLECT',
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
  }

  handleFilterPurchaseRequest(purchaseData: any) {
    this.filteredListParams = {
      'companyId': purchaseData.companyId ? purchaseData.companyId : this.filteredListParams['companyId'],
      'branchId': purchaseData.branchId ? purchaseData.branchId : this.filteredListParams['branchId'],
      'startDate': purchaseData.startDate,
      'endDate': purchaseData.endDate,
      'brandId': purchaseData.brandId,
      'statusId': purchaseData.statusId,
      'page': 1,
      'size': 20
    }
    this.getAllPurchaseRequestList();
  }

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

  toggleDetailsModal(data: any, preserveTab: boolean = false) {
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