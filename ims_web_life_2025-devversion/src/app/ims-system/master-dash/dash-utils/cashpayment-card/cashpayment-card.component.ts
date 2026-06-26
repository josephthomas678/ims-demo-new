import { Component, Input, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-cashpayment-card',
  templateUrl: './cashpayment-card.component.html',
  styleUrls: ['./cashpayment-card.component.css']
})
export class CashpaymentCardComponent {

  @Input() dashDataSet2: any;
  @Input() selectedBranchDetails: any;
  @Input() selectedCompany: any;
  @Input() source: any;
  @Input() loadFlags: any;
  @ViewChild('cashSalesModal') cashSalesModal!: ModalComponent;
  itemsLoad: boolean = true;
  groupedSales: any[] = [];
  pendingSales: any[] = [];
  viewType: boolean = true;
  totalPages: number = 1;
  currentPage: number = 1;

  filterData = {
    'companyId': '',
    'customerType': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'salesorderInvoiceNumber': '',
    'customerName': '',
    'salesManId': '',
    'salesorderStatus': '',
    'branchId': '',
    'page': 1,
    'size': 20
  }

  constructor(private service: PostAuthService, public appService: AppService,) {

  }

  ngOnInit(): void {
    // this.loadFlags.pendingCollection = true;
  }

  viewTypeChange() {
    this.loadPendingSalesData(1);
  }

  loadPendingSalesData(page: number): void {
    this.itemsLoad = true;
    this.currentPage = page;
    this.filterData.page = page;
    if (this.viewType) {
      this.service.getAllFilteredSalesOrderInvoicedListOrderby(this.filterData).subscribe((rData: any) => {
        if (rData.status === "Success") {
          this.pendingSales = rData.data.content.sort((a: any, b: any) =>
            new Date(a.salesorderApprovedeDate).getTime() - new Date(b.salesorderApprovedeDate).getTime()
          );
          this.totalPages = rData.data.totalPages || 1;
        } else {
          this.appService.createToast('No detailed cash sales found', 'danger');
          this.pendingSales = [];
        }
        this.itemsLoad = false;
      });
    } else {
      this.service.getAllFilteredSalesOrderInvoicedListForGrouping(this.filterData).subscribe((rData: any) => {
        if (rData.status === "Success") {
          // const data = rData.data || [];
          // const groupedMap = new Map<number, { customerId: number, customerCompanyName: string, totalSales: number, firstPendingDate: string, createdBy?: string }>();
          // for (const order of data) {
          //   const customer = order.salesorderCustomer;
          //   if (!customer) continue;
          //   const customerId = customer.customerId;
          //   const currentTotal = order.salesorderTotal + order.salesorderVAT || 0;
          //   const createdOn = new Date(order.salesorderCreatedOn);
          //   const createdBy = order.salescreatedBy?.userName?.trim() || 'N/A';
          //   const customerDisplayName = customer.customerCompanyName?.trim() || customer.customerContactName?.trim() || 'Unnamed Customer';
          //   if (groupedMap.has(customerId)) {
          //     const group = groupedMap.get(customerId)!;
          //     group.totalSales += currentTotal;
          //     if (createdOn < new Date(group.firstPendingDate)) {
          //       group.firstPendingDate = order.salesorderCreatedOn;
          //     }
          //   } else {
          //     groupedMap.set(customerId, {
          //       customerId,
          //       customerCompanyName: customerDisplayName,
          //       totalSales: currentTotal,
          //       firstPendingDate: order.salesorderCreatedOn,
          //       createdBy
          //     });
          //   }
          // }
          // this.groupedSales = Array.from(groupedMap.values()).sort((a, b) => b.totalSales - a.totalSales);
          // this.totalPages = 1;
          this.groupedSales = rData.data.map((customer: any) => {
            return {
              ...customer,
              firstPendingDate: customer.firstSaleDate,
              createdBy: "NIL",
              totalSales: customer.totalCashSalesPending
            };
          });
        } else {
          this.appService.createToast('No summary cash sales found', 'danger');
          this.groupedSales = [];
        }
        this.itemsLoad = false;
      });
    }
  }

  viewPendingInvoices(): void {
    this.cashSalesModal.open();
    this.filterData.companyId = this.selectedCompany;
    this.filterData.branchId = this.selectedBranchDetails?.branchId || null;
    this.filterData.salesorderStatus = '10';
    this.filterData.salesManId = this.source === 0 ? null : this.source;
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 2);
    this.filterData.salesorderEndDate = yesterday.toISOString().split('T')[0];
    this.filterData.salesorderStartDate = "2000-01-01";
    this.loadPendingSalesData(1);
  }


  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.loadPendingSalesData(this.currentPage - 1);
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.loadPendingSalesData(this.currentPage + 1);
    }
  }
}