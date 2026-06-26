import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-sales-order-receipt-list',
  templateUrl: './sales-order-receipt-list.component.html',
  styleUrls: ['./sales-order-receipt-list.component.css']
})
export class SalesOrderReceiptListComponent implements OnInit {

  salesInvoiceList: any[] = [];
  search = '';

  cols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'customerName', title: 'Customer' },
    { field: 'salesorderInvoiceDate', title: 'Invoice Date' },
    { field: 'salesTotal', title: 'Total' },
    { field: 'paymentBalance', title: 'Balance' },
    { field: 'salesStatus', title: 'Status', template: 'salesStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    private service: PostAuthService
  ) {

  }

  ngOnInit(): void {
    this.getAllSalesList();
  }

  getAllSalesList() {
    this.service.getAllSalesInvoiceList().subscribe((rData: any) => {
      if (rData.status == "Success" && rData.data && Array.isArray(rData.data)) {
        this.salesInvoiceList = rData.data.map((sales: any) => {
          return {
            ...sales,
            customerName: this.capitalize(sales.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(sales.salesorderInvoiceDate),
            salesTotal: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)),
            paymentBalance: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)),
            salesStatus: sales.salesorderStatus == '0' ? "CREATED" : "INVOICED",
          };
        });
      }
    });
  }

  capitalize(customerName: string): string {
    return customerName.charAt(0).toUpperCase() + customerName.slice(1);
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  yearformatDate(date: string): string {
    const [day, month, year] = date.split('-');
    return `${year}-${month}-${day}`;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  viewSalesOrderInvoice(invoiceId: any) {
    console.log(invoiceId);
    const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(invoiceId.salesorderId), environment.secret_key).toString();
      this.router.navigate(['/access-module/sales/sales-order-invoice-list/sales-order-invoice-view'], { queryParams: { salesInvoiceId: encryptedSalesInvoiceId } });
  }

}
