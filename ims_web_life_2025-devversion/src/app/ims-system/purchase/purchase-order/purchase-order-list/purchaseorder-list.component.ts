import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { FormBuilder, FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';
import { AppService } from 'src/app/service/app.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';

@Component({
  selector: 'app-purchaseorder-list',
  templateUrl: './purchaseorder-list.component.html',
  styleUrls: ['./purchaseorder-list.component.css']
})
export class PurchaseorderListComponent implements OnInit {

  purchaseList: any[] = [];
  filteredpurchaseList: any[] = [];
  templateList: any[] = [];
  userList: any[] = [];
  supplierList: any[] = [];
  purchaseCalendarform!: FormGroup;
  purchaseCalendar: FlatpickrOptions;
  itemsLoad: boolean = true;
  companyList: any;
  branchList: any;
  pricestandardData: any;
  companySmtpHost: string = "";
  companySmtpPort: string = "";
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  userDepartment: string = '0';
  totalRows: number = 0;

  filteredpurchaseListParams = {
    'companyId': '',
    'branchId': '',
    'supplierId': '',
    'purchaseorderStatus': '',
    'purchaseorderTransactionType': '',
    'searchItemPurchaseList': '',
    'purchaseorderStartDate': '',
    'purchaseorderEndDate': '',
    'purchaseorderNumber': '',
    'createdBy': '',
    'page': 1,
    'size': 20
  }

  purchaseorderStatusParams = [
    { 'purchaseorderStatusID': 0, 'purchaseorderStatus': 'Draft' },
    { 'purchaseorderStatusID': 1, 'purchaseorderStatus': 'Pending Approval' },
    { 'purchaseorderStatusID': 2, 'purchaseorderStatus': 'Approved' },
    { 'purchaseorderStatusID': 3, 'purchaseorderStatus': 'Rejected' },
    { 'purchaseorderStatusID': 4, 'purchaseorderStatus': 'Confirmed' },
    { 'purchaseorderStatusID': 5, 'purchaseorderStatus': 'Converted To Cost Sheet' },
    { 'purchaseorderStatusID': 6, 'purchaseorderStatus': 'Completed' },
    { 'purchaseorderStatusID': 7, 'purchaseorderStatus': 'Re-Reviewing' },
    { 'purchaseorderStatusID': 8, 'purchaseorderStatus': 'Created' },
  ];

  scols = [
    { field: 'purchaseorderNumber', title: 'PO No' },
    { field: 'supplierDisplayName', title: 'Vendor' },
    { field: 'purchaseorderDate', title: 'Inv Date' },
    { field: 'purchaseorderAmount', title: 'Amount', template: 'purchaseorderAmount' },
    { field: 'purchaseorderVat', title: 'Vat', template: 'purchaseorderVat' },
    { field: 'purchaseorderNetAmount', title: 'Net Amount', template: 'purchaseorderNetAmount' },
    { field: 'purchaseorderStatus', title: 'Po Status', template: 'purchaseorderStatus', headerClass: 'justify-start' },
    { field: 'purchaseorderTransactionType', title: 'Order Type', template: 'purchaseorderTransactionType', headerClass: 'justify-start' },
    { field: 'purchaseCreatedBy', title: 'Created By', template: 'purchaseCreatedBy', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  cols = [
    { field: 'purchaseCreatedBy', title: 'Prepared By', template: 'purchaseCreatedBy', headerClass: 'justify-start' },
    { field: 'purchaseorderStatus', title: 'Status', headerClass: 'justify-start', template: 'purchaseorderStatus' },
    { field: 'purchaseorderDate', title: 'Created' },
    { field: 'purchaseorderNumber', title: 'Purchase Order' },
    { field: 'supplierDisplayName', title: 'Vendor Name' },
    { field: 'purchasesalesman', title: 'Sales Person' },
    { field: 'purchaseCustomer', title: 'Customer' },
    { field: 'purchaseorderTransactionType', title: 'Order Type', template: 'purchaseorderTransactionType', headerClass: 'justify-start' },
    { field: 'purchaseorderWIPNO', title: 'WIP Number' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    public fb: FormBuilder,
    private service: PostAuthService,
    private appService: AppService) {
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
    this.userDepartment = atob(atob(atob(localStorage.getItem('userDepartment') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(localStorage.getItem('usercompanyId') || '{}'));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredpurchaseListParams.companyId = this.selectedCompanyId;
      if (Number(this.userDepartment) != 5) {
        this.filteredpurchaseListParams.branchId = this.selectedBranchId;
      }
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredpurchaseListParams.companyId = this.selectedCompanyId.toString();
      this.getDatasForPurchase(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getDatasForPurchase(-1);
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
    this.getAllEmailTemplateList(this.selectedCompanyId);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  toCamelCase(value: string): string {
    return value
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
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
    const formattedNumber =
      otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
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

  DateFilter(event: any, type: any) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredpurchaseListParams['purchaseorderStartDate'] = startDate;
      this.filteredpurchaseListParams['purchaseorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredpurchaseListParams['purchaseorderStartDate'] = startDate;
      this.filteredpurchaseListParams['purchaseorderEndDate'] = startDate;
    }
    !type ? this.getAllPurchaseList() : "";
  }

  changeServer(data: any) {
    this.filteredpurchaseListParams.page = data.current_page;
    this.filteredpurchaseListParams.size = data.pagesize;
    this.getAllPurchaseList();
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.onCompanyChange(this.filteredpurchaseListParams.companyId)
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.filteredpurchaseListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          if (Number(this.userDepartment) != 5) {
            this.filteredpurchaseListParams.branchId = this.selectedBranchId;
          }
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredpurchaseListParams.branchId = this.selectedBranchId;
        }
        this.getAllPurchaseList();
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredpurchaseListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChange($event: any) {
    this.filteredpurchaseListParams.branchId = $event;
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.pricestandardData = rData.data.pricestandardData;
        this.supplierList = rData.data.splrDetails;
        this.userList = rData.data.userList;
        if (companyId == -1) {
          this.companyList = rData.data.orgDetail.organisationCompanys;
          this.companySmtpHost = rData.data.orgDetail?.organisationCompanys[0].companySmtpHost;
          this.companySmtpPort = rData.data.orgDetail?.organisationCompanys[0].companySmtpPort;
        } else if (rData.data.orgDetail) {
          this.companyList = rData.data.orgDetail.organisationCompanys;
          this.companySmtpHost = rData.data.orgDetail?.organisationCompanys[0].companySmtpHost;
          this.companySmtpPort = rData.data.orgDetail?.organisationCompanys[0].companySmtpPort;
        }
      }
    });
  }

  onSupplierChange($event: any) {
    this.filteredpurchaseListParams.supplierId = $event;
  }

  onUserChange($event: any) {
    this.filteredpurchaseListParams.createdBy = $event;
  }

  navigateToPurchaseOrder(value: any) {
    this.router.navigate(['/access-module/purchase/purchase-create'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToPurchaseCreate() {
    this.router.navigate(['/access-module/purchase/purchase-create']);
  }

  getAllPurchaseList() {
    this.itemsLoad = true;
    this.service.getPurchaseOrderListByDate(this.filteredpurchaseListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.filteredpurchaseList = this.purchaseList = rData.data.content.map((purchase: any) => {
          const createdByUserName = this.userList.find((item: any) => item.userId === purchase.purchaseorderCreatedBy)?.userName;
          return {
            ...purchase,
            supplierDisplayName: this.toCamelCase(purchase.purchaseorderSupplier.supplierDisplayName),
            purchaseorderNumber: purchase.purchaseorderNumber,
            purchaseorderDate: this.formatDate(purchase.purchaseorderDate),
            purchaseorderAmount: (purchase.purchaseorderTotal).toFixed(2),
            purchaseorderVat: purchase.purchaseorderVAT != null ? (purchase.purchaseorderVAT).toFixed(2) : "0.00",
            purchaseorderNetAmount: (((purchase.purchaseorderTotal + purchase.purchaseorderVAT) - purchase.purchaseorderDiscount) - purchase.purchaseorderRoundoff).toFixed(2),
            purchaseorderStatus: purchase.purchaseorderStatus,
            billStatus: purchase.purchaseorderStatus == '0' ? "Created" : "Billed",
            purchaseorderTransactionType: purchase.purchaseorderTransactionType == 0 ? false : true,
            purchaseCreatedBy: (createdByUserName),
            purchaseorderWIPNO: purchase.purchaseorderWIP ? purchase.purchaseorderWIP : '-',
            purchaseorderSalesmanDetails: (purchase.purchaseorderSalesmanDetails != null || purchase.purchaseorderSalesmanDetails) ? purchase.purchaseorderSalesmanDetails : null,
            purchasesalesman: (purchase.purchaseorderSalesmanDetails != null || purchase.purchaseorderSalesmanDetails) ? purchase.purchaseorderSalesmanDetails.userName : '-',
            purchaseCustomer: (purchase.purchaseorderCustomer != null) ?
              ((purchase.purchaseorderCustomer.customerCompanyName != null && purchase.purchaseorderCustomer.customerCompanyName != '') ?
                this.toCamelCase(purchase.purchaseorderCustomer.customerCompanyName) : this.toCamelCase(purchase.purchaseorderCustomer.customerContactName)) : '-'
          };
        });
        this.itemsLoad = false;
      }
    });
  }

  // searchpurchaseList() {
  //   this.itemsLoad = true
  //   this.reset_search();
  //   if (this.filteredpurchaseListParams.companyId) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => filter.purchaseorderCompany.companyId === this.filteredpurchaseListParams.companyId);
  //   }
  //   if (this.filteredpurchaseListParams.branchId) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => filter.purchaseorderBranch.branchId === this.filteredpurchaseListParams.branchId);
  //   }
  //   if (this.filteredpurchaseListParams.purchaseorderStartDate && this.filteredpurchaseListParams.purchaseorderEndDate) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => {
  //       const formattedDate = new Date(filter.purchaseorderDate.split('-').reverse().join('-')).toISOString().split('T')[0];
  //       return (
  //         formattedDate >= this.filteredpurchaseListParams.purchaseorderStartDate &&
  //         formattedDate <= this.filteredpurchaseListParams.purchaseorderEndDate
  //       );
  //     });
  //   }
  //   if (this.filteredpurchaseListParams.purchaseorderTransactionType) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => filter.purchaseorderTransactionType == (this.filteredpurchaseListParams.purchaseorderTransactionType));
  //   }
  //   if (this.filteredpurchaseListParams.purchaseorderStatus) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => filter.purchaseorderStatus == (this.filteredpurchaseListParams.purchaseorderStatus));
  //   }
  //   if (this.filteredpurchaseListParams.searchItemPurchaseList) {
  //     this.filteredpurchaseList = this.filteredpurchaseList.filter((filter: any) => this.capitalize(filter.customerDisplayName) === this.capitalize(this.filteredpurchaseListParams.searchItemPurchaseList));
  //   }
  //   this.itemsLoad = false;
  // }

  deletePurchaseOrder(eachPurchase: any) {
    Swal.fire({
      icon: 'warning',
      title: 'Are You Sure ?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      }
    }).then((result) => {
      if (result.value) {
        this.service.deletePurchaseOrder({
          'purchaseorderId': eachPurchase.purchaseorderId,
        }).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.appService.createToast('Deleted.', 'success');
            this.itemsLoad = true
            this.getAllPurchaseList();
          }
        });
      }
    });
  }

  reset_search(reset = false) {
    this.filteredpurchaseList = this.purchaseList
    if (reset) {
      this.filteredpurchaseListParams = {
        'companyId': '',
        'branchId': '',
        'supplierId': '',
        'purchaseorderStatus': '',
        'purchaseorderTransactionType': '',
        'searchItemPurchaseList': '',
        'purchaseorderStartDate': '',
        'purchaseorderEndDate': '',
        'purchaseorderNumber': '',
        'createdBy': '',
        'page': 1,
        'size': 20
      }
    }
  }

  isDeleteValid(status: string): boolean {
    return ![0, 1, 3, 7, 8].includes(Number(status));
  }

  handleFilterPurchaseOrder(eventData: any): void {
    if (eventData) {
      this.filteredpurchaseListParams = {
        'companyId': eventData.companyId ? eventData.companyId : this.filteredpurchaseListParams['companyId'],
        'branchId': eventData.branchId,
        'supplierId': eventData.supplierId,
        'purchaseorderStatus': eventData.purchaseorderStatus,
        'purchaseorderTransactionType': eventData.purchaseorderTransactionType,
        'searchItemPurchaseList': eventData.searchItemPurchaseList,
        'purchaseorderStartDate': eventData.purchaseorderStartDate,
        'purchaseorderEndDate': eventData.purchaseorderEndDate,
        'purchaseorderNumber': eventData.purchaseorderNumber,
        'createdBy': eventData.createdBy,
        'page': eventData.page,
        'size': eventData.size
      }
      this.purchaseCalendar = {
        defaultDate: `${eventData.purchaseorderStartDate} to ${eventData.purchaseorderStartDate}`,
        dateFormat: 'Y-m-d',
        mode: 'range',
        position: 'auto left',
      };
      this.purchaseCalendarform.patchValue({
        date3: [`${eventData.purchaseorderStartDate} to ${eventData.purchaseorderStartDate}`],
      });
      this.getAllPurchaseList()
    }
  }

  getAllEmailTemplateList(companyID: any) {
    this.service.getAllEmailTemplate({ "emailTempSourceType": 1, "companyId": companyID }).subscribe((rData: any) => {
      if (rData.data && rData.data.length > 0) {
        this.templateList = rData.data.filter((template: any) => template.emailTempSourceType === 1);
      }
    });
  }

  navigatetoEmail(eachPurchase: any) {
    if (this.templateList.length != 0) {
      if (
        !this.companySmtpHost ||
        !this.companySmtpPort
      ) {
        this.appService.createToast("Please fill all the Company's SMTP details before proceeding to mail.", 'error');
      } else {
        if (!eachPurchase.purchaseorderId) {
          console.error("Error: purchaseId is undefined or null.");
        }
        try {
          const encryptedpurchaseId = CryptoJS.AES.encrypt(String(eachPurchase.purchaseorderId), environment.secret_key).toString();
          this.router.navigate(['/access-module/purchase/email-po'], { queryParams: { purchaseId: encryptedpurchaseId } });
        } catch (error) {
          console.error("Encryption error:", error);
          this.appService.createToast("Encryption failed.", 'error');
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
}