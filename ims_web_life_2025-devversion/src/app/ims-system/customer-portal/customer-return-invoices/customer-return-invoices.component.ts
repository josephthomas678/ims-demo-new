import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { CustomerPortalService } from 'src/app/service/customer-portal.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-customer-return-invoices',
  templateUrl: './customer-return-invoices.component.html',
  styleUrls: ['./customer-return-invoices.component.css']
})
export class CustomerReturnInvoicesComponent {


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
    'customerId': '',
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
      private service: CustomerPortalService,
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
      const encodedCustomerId = localStorage.getItem("userId");

          if (encodedCustomerId) {
            const customerId = atob(atob(atob(encodedCustomerId))); // decode 3 times
            this.filteredSalesReturnParams.customerId = customerId;
          } else {
            this.filteredSalesReturnParams.customerId = '';
          }
      this.userRoleLevel = userRole.roleLevelFlag || null;
      if (this.userRoleLevel == 5) {
        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
        this.filteredSalesReturnParams.companyId = this.selectedCompanyId;
        this.filteredSalesReturnParams.branchId = this.selectedBranchId;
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
      } else {
      }
    }
      ngOnInit(): void {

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
    changeServer(data: any) {
    this.filteredSalesReturnParams.page = data.current_page;
    this.filteredSalesReturnParams.size = data.pagesize;
    this.handleFilterSalesReturnRequest(this.filteredSalesReturnParams);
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
    this.service.getAllreturnInvoiceListBycustomerId(this.filteredSalesReturnParams).subscribe((rData: any) => {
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

  navigateToSalesOrderReturnView(retId:any){
    this.router.navigate(['/access-module/customer-return-invoice-view'], { queryParams: { param: btoa(btoa(retId)) } });


  }
}
