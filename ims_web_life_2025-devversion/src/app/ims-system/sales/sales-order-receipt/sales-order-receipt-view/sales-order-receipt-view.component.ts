import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-sales-order-receipt-view',
  templateUrl: './sales-order-receipt-view.component.html',
  styleUrls: ['./sales-order-receipt-view.component.css']
})
export class SalesOrderReceiptViewComponent implements OnInit {

  salesInvoiceId!: any;
  selectedCustomer: any;
  invoiceDetails: any;
  salesItems: any[] = [];
  contactNumber: string = '';
  shippingAddress: string = '';
  emailId: string = '';
  invoiceDate: string = '';

  constructor(
      private route: ActivatedRoute,
      private service: PostAuthService,
  ) { }

  ngOnInit(): void {
      this.route.queryParams.subscribe(params => {
          const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesInvoiceId']), environment.secret_key);
          this.salesInvoiceId = bytes.toString(CryptoJS.enc.Utf8);
      });
      this.getSalesOrderDetailsById();
  }

  getSalesOrderDetailsById() {
      this.service.getAllSalesDetailsById({ salesorderId: this.salesInvoiceId }).subscribe((rData: any) => {
          if (rData.status == "Success") {
              this.selectedCustomer = rData.data.salesorderCustomer;
              this.invoiceDate = this.formatDate(rData.data.salesorderInvoiceDate);
              const primaryContact = this.selectedCustomer.customerContacts.find((contact: { customerContactPrimary: string; }) => contact.customerContactPrimary === "1");
              if (primaryContact) {
                  this.contactNumber = primaryContact.customerContactPhone;
                  this.emailId = primaryContact.customerContactEmail;
              } else {
                  this.contactNumber = 'Not available';
              }
              const address = this.selectedCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
              if (address) {
                  this.shippingAddress = address.custAddressDetails;
              } else {
                  this.shippingAddress = 'Address not available';
              }
              this.invoiceDetails = rData.data
              this.salesItems = rData.data.salesItems
              console.log(this.salesItems);
          }
      });
  }

  formatDate(dateString: string): string {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;
    }

  print = () => {
      window.print();
  };
}

