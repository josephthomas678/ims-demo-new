import { Component } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { FlatpickrOptions } from "ng2-flatpickr";
import { AppService } from "src/app/service/app.service";
import { PostAuthService } from "src/app/service/post-auth.service";

@Component({
  selector: 'app-sales-order-return-list',
  templateUrl: './sales-order-return-list.component.html',
  styleUrls: ['./sales-order-return-list.component.css']
})
export class SalesOrderReturnListComponent {

  salesOrderReturnList: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  salesmanList: any[] = [];
  customerList: any[] = [];
  itemsLoad: boolean = true;
  defaultDate: any = ''
  salesOrderCalendarForm!: FormGroup;
  salesOrderCalendar: FlatpickrOptions;
  totalRows: number = 0;
  userRoleLevel: any;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';

  filteredSalesReturnParams = {
    'companyId': '',
    'branchId': '',
    'salesorderReturnStatus': '',
    'createdBy': '',
    'customerId': null,
    'salesReturnNumber': '',
    'salesInvoiceNumber': '',
    'salesReturnStartDate': '',
    'salesReturnEndDate': '',
    'page': 1,
    'size': 20
  }

  cols = [
    { field: 'salesReturnInvoiceNumber', title: 'Return Inv Number' },
    { field: 'salesReturnType', title: 'Sale Type' },
    { field: 'salesReturnSalesOrder.salesorderInvoiceNumber', title: 'Sale Inv Number' },
    { field: 'customerName', title: 'Customer Name' },
    { field: 'salesReturnApprovedDate', title: 'Date' },
    { field: 'salesReturnTotal', title: 'Total' },
    { field: 'salesorderReturnStatus', title: 'Return Status', template: 'salesorderReturnStatus', headerClass: 'justify-start' },
    { field: 'paymentStatus', title: 'Payment Status', template: 'salesorderReturnStatus', headerClass: 'justify-start' },
    { field: 'createdby', title: 'Created By' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService,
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
    this.salesOrderCalendarForm = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesOrderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
    const userRoleData = localStorage.getItem('userRole') || '';
    const userRole = userRoleData ? JSON.parse(atob(atob(userRoleData))) : {};
    this.userRoleLevel = userRole.roleLevelFlag || null;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredSalesReturnParams.companyId = this.selectedCompanyId;
      this.filteredSalesReturnParams.branchId = this.selectedBranchId;
      this.onCompanyChange(this.selectedCompanyId);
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
      this.filteredSalesReturnParams.companyId = this.selectedCompanyId.toString();
      this.onCompanyChange(this.selectedCompanyId);
      this.getDatasForPurchase(this.selectedCompanyId);
    } else {
      this.getAllCompanyList();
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
  }

  toCamelCase(customerName: string): string {
    return customerName
      .toLowerCase()
      .split(' ')
      .map(customerName => customerName.charAt(0).toUpperCase() + customerName.slice(1))
      .join(' ');
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  DateFilter(event: any, type = false) {
    console.log(!type ? event.target.value : '');
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredSalesReturnParams['salesReturnStartDate'] = startDate;
      this.filteredSalesReturnParams['salesReturnEndDate'] = endDate;
    } else if (startDate) {
      this.filteredSalesReturnParams['salesReturnStartDate'] = startDate;
      this.filteredSalesReturnParams['salesReturnEndDate'] = startDate;
    } else {
      this.filteredSalesReturnParams['salesReturnStartDate'] = '';
      this.filteredSalesReturnParams['salesReturnEndDate'] = '';
    }
    if (!type) this.handleFilterSalesReturnRequest(this.filteredSalesReturnParams);
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel === 5) {
          const selectedCompanyData = localStorage.getItem('selectedCompanyId') || '';
          this.filteredSalesReturnParams.companyId = selectedCompanyData ? atob(atob(atob(selectedCompanyData))) : '';
          this.onCompanyChange(this.filteredSalesReturnParams.companyId);
        } else {
          this.filteredSalesReturnParams.companyId = rData.data[0].companyId;
          this.onCompanyChange(rData.data[0].companyId)
        }
      }
    });
  }

  onCompanyChange($event: any) {
    if ($event) {
      this.branchList = [];
      this.filteredSalesReturnParams.branchId = '';
      this.filteredSalesReturnParams.companyId = $event;
      this.service.getBranchListByCompany({ companyId: $event }).subscribe((rData) => {
        if (rData.status === 'Success' && rData.data?.length > 0) {
          this.branchList = [
            { branchId: 0, branchName: 'All Branches' },
            ...rData.data
          ];
          if (this.userRoleLevel === 5) {
            const storedBranchId = localStorage.getItem('selectedBranchId') || '';
            this.filteredSalesReturnParams.branchId = storedBranchId ? atob(atob(atob(storedBranchId))) : '';
            this.onBranchChange(this.filteredSalesReturnParams.branchId);
          } else {
            this.filteredSalesReturnParams.branchId = this.branchList[0].branchId;
            this.onBranchChange(this.filteredSalesReturnParams.branchId);
          }
        } else {
          this.appService.createToast('No Branch is created for the selected company', 'warning');
          this.branchList = [];
          this.filteredSalesReturnParams.branchId = '';
        }
      });
      this.service.getCustomerListByCompanyId({ companyId: $event }).subscribe((rData) => {
        if (rData.status === "Success") {
          this.customerList = rData.data
            .filter((customer: any) => customer.customerStatusFlag === false)
            .map((customer: any) => {
              const customerName =
                customer.customerType === 1
                  ? customer.customerCompanyName.toUpperCase()
                  : customer.customerContactName.toUpperCase();
              return {
                ...customer,
                customerId: customer.customerId,
                customerName: `${customerName}`,
              };
            });
        }
      });
    } else {
      this.branchList = [];
      this.filteredSalesReturnParams.branchId = '';
    }
  }

  onBranchChange($event: any) {
    this.handleFilterSalesReturnRequest(this.filteredSalesReturnParams);
  }

  getDatasForPurchase(companyId: any) {
    this.service.getDatasForPurchase({ "company_id": companyId }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.salesmanList = rData.data.userList;
      }
    });
  }

  handleFilterSalesReturnRequest(returnParams: any) {
    this.itemsLoad = true;
    this.filteredSalesReturnParams = {
      companyId: returnParams.companyId,
      branchId: returnParams.branchId,
      salesorderReturnStatus: returnParams.salesorderReturnStatus || '',
      createdBy: returnParams.createdby || '',
      customerId: returnParams.customerId || null,
      salesReturnNumber: returnParams.salesReturnNumber || '',
      salesReturnStartDate: returnParams.salesReturnStartDate || '',
      salesReturnEndDate: returnParams.salesReturnEndDate || '',
      salesInvoiceNumber: returnParams.salesInvoiceNumber || '',
      page: returnParams.page || 1,
      size: returnParams.size || 20
    };
    this.service.getsalesReturnListByFilter(this.filteredSalesReturnParams).subscribe((rData: any) => {
      if (rData.status === "Success") {
        this.totalRows = rData.data.totalElements;
        this.salesOrderReturnList = rData.data.content.map((sales: any) => {
          return {
            ...sales,
            salesorderId: sales.salesReturnSalesOrder.salesorderId,
            salesReturnType: sales.salesReturnSalesOrder.salesorderType,
            salesReturnNumber: sales.salesReturnNumber.toUpperCase(),
            salesReturnInvoiceNumber: sales.salesReturnInvoiceNumber ? sales.salesReturnInvoiceNumber.toUpperCase() : '-',
            salesorderInvoiceNumber: sales.salesReturnSalesOrder.salesorderInvoiceNumber.toUpperCase(),
            customerName: this.toCamelCase(
              sales.salesReturnSalesOrder.salesorderCustomer.customerCompanyName
                ? sales.salesReturnSalesOrder.salesorderCustomer.customerCompanyName
                : sales.salesReturnSalesOrder.salesorderCustomer.customerContactName
            ),
            salesReturnCreatedOn: this.formatDate(sales.salesReturnCreatedOn),
            salesReturnTotal: (parseFloat(sales.salesReturnTotal) + parseFloat(sales.salesReturnVAT)).toFixed(2),
            salesorderReturnStatus: sales.salesReturnStatus,
            createdby: sales.salescreatedBy ? this.toCamelCase(sales.salescreatedBy.userName) : "-",
            salesReturnApprovedDate: sales.salesReturnApprovedDate ? this.formatDate(sales.salesReturnApprovedDate) : this.formatDate(sales.salesReturnCreatedOn),
            paymentStatus: (sales.salesReturnStatus == 2 || sales.salesReturnStatus == 3) && sales.salesReturnSettlementStatus == 1 ? 1 : 0
          };
        });
      }
      this.itemsLoad = false;
    });
  }

  changeServer(data: any) {
    this.filteredSalesReturnParams.page = data.current_page;
    this.filteredSalesReturnParams.size = data.pagesize;
    this.handleFilterSalesReturnRequest(this.filteredSalesReturnParams);
  }

  printView(value: any): void {
    value.isPrint = true
    const printSettings = {
      companyId: this.filteredSalesReturnParams.companyId,
      orderId: value.salesReturnId,
      printType: 0,
      isitemNumberFlag: false,
      isbrandFlag: false,
      isitemTypeFlag: false,
    };
    this.service.saleOrderReturnPrint(printSettings).subscribe((response: any) => {
      value.isPrint = false
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = value.salesReturnInvoiceNumber
        ? `S-RTN-${value.salesReturnInvoiceNumber.toUpperCase()}.pdf`
        : `S-RTN-${value.salesReturnInvoiceNumber.toUpperCase()}.pdf`;
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        value.isPrint = false;
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  };

  downloadView(value: any): void {
    value.isDownload = true
    const printSettings = {
      companyId: this.filteredSalesReturnParams.companyId,
      orderId: value.salesReturnId,
      printType: 1,
      isitemNumberFlag: false,
      isbrandFlag: false,
      isitemTypeFlag: false,
    };
    this.service.saleOrderReturnPrint(printSettings).subscribe((blob) => {
      value.isDownload = false
      const fileName = `S-RTN-${value.salesReturnInvoiceNumber}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  navigateToSalesOrderReturn(value: any) {
    this.router.navigate(['/access-module/sales/sales-return-list/sales-return'], { queryParams: { param: btoa(btoa(value)) } });
  }

  navigateToSalesOrderReturnView(value: any) {
    this.router.navigate(['/access-module/sales/sales-return-list/sales-return-view'], { queryParams: { param: btoa(btoa(value)) } });
  }
}