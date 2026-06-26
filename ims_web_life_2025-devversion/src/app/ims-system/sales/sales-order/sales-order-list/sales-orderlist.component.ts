import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import Swal from 'sweetalert2';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-sales-orderlist',
  templateUrl: './sales-orderlist.component.html',
  styleUrls: ['./sales-orderlist.component.css']
})
export class SalesOrderlistComponent implements OnInit {

  salesList: any[] = [];
  filteredsalesList: any[] = [];
  customerList: any[] = [];
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  itemsLoad: boolean = true;
  companyList: any;
  branchList: any;
  defaultDate: any;
  salesmanList: any[] = [];
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  totalRows: number = 0;

  filteredsalesListParams = {
    'companyId': '',
    'branchId': '',
    'customerId': '',
    'salesorderStatus': '',
    'salesorderCreditType': '',
    'searchItemsalesorderList': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'saleOrderNumber': '',
    'salesManId': '',
    'page': 1,
    'size': 20
  }

  salesorderStatusParams = [
    { 'salesorderStatusID': 0, 'salesorderStatus': 'DRAFT' },
    { 'salesorderStatusID': 1, 'salesorderStatus': 'PENDING APPROVAL' },
    { 'salesorderStatusID': 3, 'salesorderStatus': 'REJECTED' }
  ];

  cols: any[] = [
    { field: 'salesNumber', title: ' Order Number' },
    { field: 'customerName', title: 'Customer' },
    { field: 'orderDate', title: 'Order Date ' },
    { field: 'salesTotal', title: 'Total', headerClass: "right-data" },
    { field: 'customerCreditType', title: 'Sale Type', headerClass: "justify-center" },
    { field: 'salesStatus', title: 'Status', template: 'salesStatus', headerClass: 'justify-start' },
    { field: 'createdby', title: 'Sale Created By' },
  ];

  constructor(
    private router: Router,
    public fb: FormBuilder,
    private service: PostAuthService,
    private appService: AppService
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    this.defaultDate = null;
    this.salesorderCalendarform = this.fb.group({
      date3: [null]
    });
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.salesorderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.getDatasForPurchase();
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredsalesListParams.companyId = this.selectedCompanyId;
      this.filteredsalesListParams.branchId = this.selectedBranchId;
      this.getAllCompanyList();
      this.DateFilter(this.defaultDate, true)
      this.getCustomerList(this.selectedCompanyId);
      this.getAllSalesList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredsalesListParams.companyId = this.selectedCompanyId.toString();
      this.DateFilter(this.defaultDate, true);
      this.getCustomerList(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId);
      this.getAllSalesList();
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
    if (this.userRoleLevel != 1 && this.userRoleLevel != 4) {
      this.getAllCompanyList();
    }
    const canEdit = this.hasPermission(37, 'featureEditFlag');
    const canDelete = this.hasPermission(37, 'featureRemoveFlag');
    if (canEdit || canDelete) {
      this.cols.push({
        field: 'action',
        title: 'Action',
        sort: false,
        headerClass: 'justify-center'
      });
    }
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

  toCamelCase(customerName: string): string {
    return customerName
      .toLowerCase()
      .split(' ')
      .map(customerName => customerName.charAt(0).toUpperCase() + customerName.slice(1))
      .join(' ');
  }

  changeServer(data: any) {
    this.filteredsalesListParams.page = data.current_page;
    this.filteredsalesListParams.size = data.pagesize;
    this.getAllSalesList();
  }

  getCustomerList(companyId: any) {
    this.customerList = [];
    this.service.getCustomerListByCompanyId({ companyId }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.customerList = rData.data
          .filter((customer: any) => customer.customerStatusFlag === false)
          .map((customer: any) => ({
            ...customer,
            customerId: customer.customerId,
            customerName: customer.customerType === 1
              ? this.capitalize(customer.customerCompanyName)
              : this.capitalize(customer.customerContactName),
          }));
      }
    });
  }

  getDatasForPurchase() {
    this.service.getDatasForPurchase({ "company_id": -1 }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.salesmanList = rData.data.userList.map((item: any) => {
          return {
            ...item,
            userNameView: this.toUpperCase(item.userName)
          };
        });
      }
    });
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.onCompanyChange(this.filteredsalesListParams.companyId)
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.filteredsalesListParams.branchId = '';
    this.branchList = [];
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success" && rData.data?.length > 0) {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredsalesListParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredsalesListParams.branchId = this.selectedBranchId;
        }
      } else {
        this.appService.createToast('No Branch is created for the selected company', 'warning');
        this.filteredsalesListParams.branchId = '';
        this.branchList = [];
      }
    });
  }

  onBranchChange($event: any) {
    this.filteredsalesListParams.branchId = $event;
  }

  onCustomerChange($event: any): void {
    this.filteredsalesListParams.customerId = $event;
  }

  getAllSalesList() {
    this.itemsLoad = true
    this.service.getSalesOrderListByFilter(this.filteredsalesListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.filteredsalesList = this.salesList = rData.data.content.map((sales: any) => {
          return {
            ...sales,
            customerName: sales.salesorderCustomer.customerType == 2 ? this.toCamelCase(sales.salesorderCustomer.customerContactName) : this.toCamelCase(sales.salesorderCustomer.customerCompanyName),
            saleCompany: sales.salesorderCompany?.companyName,
            salesNumber: this.toUpperCase(sales.salesorderNumber),
            orderDate: this.formatDate(sales.salesorderInvoiceDate),
            salesTotal: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            paymentBalance: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            stockAvailable: "3",
            customerCreditType: sales.salesorderType == 0 ? false : true,
            createdby: sales.salescreatedBy ? this.toCamelCase(sales.salescreatedBy.userName) : '-',
            salesStatus: sales.salesorderStatus,
          };
        });
        this.itemsLoad = false;
      }
    });
  }

  reset_search(reset = false) {
    this.filteredsalesList = this.salesList
    if (reset) {
      this.filteredsalesListParams = {
        'companyId': '',
        'branchId': '',
        'customerId': '',
        'salesorderStatus': '',
        'salesorderCreditType': '',
        'searchItemsalesorderList': '',
        'salesorderStartDate': '',
        'salesorderEndDate': '',
        'saleOrderNumber': '',
        'salesManId': '',
        'page': 1,
        'size': 20
      }
      this.salesorderCalendarform.patchValue({
        date3: this.defaultDate
      })
      this.salesorderCalendar = {
        defaultDate: this.defaultDate,
        dateFormat: 'Y-m-d',
        mode: 'range',
        position: 'auto left',
      };
      // this.DateFilter(this.defaultDate, true);
    }
  }

  handleFilterSalesRequest(eventData: any): void {
    if (eventData) {
      this.filteredsalesListParams = {
        'companyId': eventData.companyId ? eventData.companyId : (this.userRoleLevel == 5 ? this.selectedCompanyId : this.companyList[0]['companyId']),
        'branchId': eventData.branchId ? eventData.branchId : (this.userRoleLevel == 5 ? this.selectedBranchId : this.branchList[0]['branchId']),
        'customerId': eventData.customerId,
        'salesorderStatus': eventData.salesorderStatus,
        'salesorderCreditType': eventData.salesorderCreditType,
        'searchItemsalesorderList': eventData.searchItemsalesorderList,
        'salesorderStartDate': eventData.salesorderStartDate,
        'salesorderEndDate': eventData.salesorderEndDate,
        'saleOrderNumber': eventData.saleOrderNumber,
        'salesManId': eventData.salesManId,
        'page': 1,
        'size': 20
      }
      this.getAllSalesList()
    }
  }

  createSalesOrder() {
    this.router.navigate(['/access-module/sales/sales-list/sales-create']);
  }

  editSalesOrder(value: any) {
    const encryptedSalesId = CryptoJS.AES.encrypt(String(value.salesorderId), environment.secret_key).toString();
    if (value.salesorderStatus === 0 || value.salesorderStatus === 3) {
      this.router.navigate(['/access-module/sales/sales-list/sales-create'], { queryParams: { salesId: encryptedSalesId } });
    } else if (value.salesorderStatus === 1) {
      this.router.navigate(['/access-module/sales/sales-order-invoice-list/sales-order-invoice-view'], { queryParams: { salesInvoiceId: encryptedSalesId } });
    }
  }

  viewSalesOrderInvoice(invoiceId: any) {
    const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(invoiceId.salesorderId), environment.secret_key).toString();
    this.router.navigate(['/access-module/sales/sales-order-invoice-list/sales-order-invoice-view'], { queryParams: { salesInvoiceId: encryptedSalesInvoiceId } });
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredsalesListParams['salesorderStartDate'] = startDate;
      this.filteredsalesListParams['salesorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredsalesListParams['salesorderStartDate'] = startDate;
      this.filteredsalesListParams['salesorderEndDate'] = startDate;
    }
    if (!type) this.getAllSalesList();
  }

  deleteSalesOrder(salesDetails: any) {
    Swal.fire({
      icon: 'warning',
      title: 'Delete this sales order?',
      text: "The changes may not be saved and redirect to sales order management. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result: any) => {
      if (result.value) {
        this.service.deleteSalesOrder({ salesorderId: salesDetails.salesorderId }).subscribe((rData: any) => {
          if (rData.status == "Success") {
            this.getAllSalesList();
          }
        });
      }
    });
  }
}