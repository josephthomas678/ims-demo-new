import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  Output,
  EventEmitter,
} from "@angular/core";
import { Router } from "@angular/router";
import { environment } from "src/environments/environment";
import * as CryptoJS from "crypto-js";

@Component({
  selector: "app-customer-orderhistory",
  templateUrl: "./customer-orderhistory.component.html",
  styleUrls: ["./customer-orderhistory.component.css"],
})
export class CustomerOrderhistoryComponent implements OnInit, OnChanges {
  @Input() salesOrderList: any[] = [];
  @Input() salesOrderTotal: number = 0;
  @Input() salesOrderPage: number = 1;
  @Input() salesOrderSize: number = 20;
  @Input() isLoading: boolean = false;


  @Output() orderPageChange = new EventEmitter<{
    page: number;
    size: number;
  }>();

  searchUser: string = "";
  customerOrderHistory: any[] = [];

  cols: any[] = [
    { field: "orderNumber", title: "Invoice Number" },
    { field: "orderStatus", title: "Order Status" },
    { field: "orderTotal", title: "Total Amount" },
    { field: "invoiceDate", title: "Invoice Date" },
    {
      field: "action",
      title: "Action",
      sort: false,
      headerClass: "justify-center",
    },
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    console.log("ngOnInit - salesOrderList:", this.salesOrderList);
    if (this.salesOrderList.length > 0) {
      this.mapSalesOrders();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["salesOrderList"] && this.salesOrderList?.length > 0) {
      console.log("ngOnChanges - salesOrderList updated:", this.salesOrderList);
      this.mapSalesOrders();
    }
  }

  mapSalesOrders(): void {
    this.customerOrderHistory = this.salesOrderList.map((salesOrder: any) => {
      return {
        ...salesOrder,
        costsheetId: salesOrder.salesorderId,
        orderNumber: salesOrder.salesorderInvoiceNumber,
        orderStatus: salesOrder.salesorderStatus,
        orderTotal: (
          salesOrder.salesorderTotal +
          salesOrder.salesorderVAT -
          salesOrder.salesorderDiscount
        ).toFixed(2),
        invoiceDate: this.formatDate(salesOrder.salesorderInvoiceDate),
      };
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  viewSalesOrderInvoice(invoiceId: any) {
    console.log("-----invoiceId----" + invoiceId);
    const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(
      String(invoiceId.salesorderId),
      environment.secret_key
    ).toString();
    this.router.navigate(
      [
        "/access-module/sales/sales-order-invoice-list/sales-order-invoice-view",
      ],
      { queryParams: { salesInvoiceId: encryptedSalesInvoiceId } }
    );
  }

  onPageChange(event: any): void {
    this.orderPageChange.emit({
    page: event.current_page,
    size: event.pagesize
  });
  }

  // changeServer(data: any) {
  //   this.customerFilterParams.page = data.current_page;
  //   this.customerFilterParams.size = data.pagesize;
  //   this.filteredCustomerList();
  // }
}