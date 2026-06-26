import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { CustomerPortalService } from 'src/app/service/customer-portal.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
  selector: 'app-customer-invoices',
  templateUrl: './customer-invoices.component.html',
  styleUrls: ['./customer-invoices.component.css']
})



export class CustomerInvoicesComponent {

    cols: any[] = [
    { field: 'salesorderInvoiceNumber', title: 'Invoice Number' },
    { field: 'customerName', title: 'Customer' },
    { field: 'salesorderLPONumber', title: 'LPO#' },
    { field: 'salesorderInvoiceDate', title: 'Invoice Date' },
    { field: 'customerCreditType', title: 'Sale Type' },
    { field: 'salesStatus', title: 'Status', template: 'salesStatus', headerClass: 'justify-start' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];
  filteredsalesInvoiceListParams = {
    'customerId': '',
    'trnType': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'salesorderInvoiceNumber': '',
    'LPONumber':null,
    'page': 1,
    'size': 20
  }
    salesorderCalendarform!: FormGroup;
    salesorderCalendar: FlatpickrOptions;
    defaultDate: any = ''
    itemsLoad: boolean = true;
    salesInvoiceList: any[] = [];
    totalRows: number = 0;
    isAllPrintDownload: boolean = false;
    userType:number = 0;
    companyId:any;
    constructor(
        private router: Router,
        private service: CustomerPortalService,
        public fb: FormBuilder,
        private appService: AppService,
        private preservice: PostAuthService,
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
        this.salesorderCalendarform = this.fb.group({
          date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
        });
        this.salesorderCalendar = {
          defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
          dateFormat: 'Y-m-d',
          mode: 'range',
          position: 'auto left',
        };
          const encodedCustomerId = localStorage.getItem("userId");

          if (encodedCustomerId) {
            const customerId = atob(atob(atob(encodedCustomerId))); // decode 3 times
            this.filteredsalesInvoiceListParams.customerId = customerId;
          } else {
            this.filteredsalesInvoiceListParams.customerId = '';
          }
          const encodeduserType = localStorage.getItem('userType');
            if(encodeduserType){
            this.userType = Number(atob(atob(encodeduserType)));
            }else{
                this.userType = 0;
            }
           const encodedCompanyId = localStorage.getItem('companyId');
            if(encodedCompanyId){
            this.companyId = atob(atob(atob(encodedCompanyId)));
            }else{
                this.companyId = 0;
            }
 this.DateFilter(this.defaultDate, true);
      }


      ngOnInit(): void {
        if(this.filteredsalesInvoiceListParams.customerId){
        this.getPortalDetailsBycustomerId(this.filteredsalesInvoiceListParams.customerId)
        }
      }

      getPortalDetailsBycustomerId(customerId:any){
        this.service.getPortalDetailsBycustomerId({"customerId":customerId}).subscribe((rData: any) => {
          if (rData.status == "Success") {
          }
        });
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
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = startDate;
    }
    if (type) this.getAllSalesList(true);
  }

    getAllSalesList(intialize = false) {
    this.itemsLoad = true
    this.service.getAllSalesOrderInvoicedListBycustomerId(this.filteredsalesInvoiceListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.totalRows = rData.data.totalElements;
        this.salesInvoiceList = rData.data.content.map((sales: any) => {
          return {
            ...sales,
            isPrint: false,
            isDownload: false,
            customerName: sales.salesorderCustomer.customerType == 2 ? this.toCamelCase(sales.salesorderCustomer.customerContactName) : this.toCamelCase(sales.salesorderCustomer.customerCompanyName),
            salesorderInvoiceDate: this.formatDate(sales.salesorderApprovedeDate),
            salesTotal: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            paymentBalance: ((sales.salesorderTotal + sales.salesorderVAT) - (sales.salesorderDiscount)).toFixed(2),
            customerCreditType: sales.salesorderType == 0 ? false : true,
            salesStatus: sales.salesorderStatus,
            gpAmount: (sales.salesMarginAmount && sales.salesorderStatus !== 3 && sales.salesorderStatus !== 1) ?
              parseFloat(sales.salesMarginAmount).toFixed(2)
              : '0.00',
            gpPercent: (sales.salesMarginAmount && sales.salesorderStatus !== 3 && sales.salesorderStatus !== 1) ?
              ((parseFloat(sales.salesMarginAmount) /
                (parseFloat(sales.salesorderTotal) - (sales.salesorderDiscount ? parseFloat(sales.salesorderDiscount) : 0))) * 100
              ).toFixed(2) + ' %'
              : '0.00 %',
          };
        });
        if (!intialize) sessionStorage.setItem('filteredsalesInvoiceListParams', JSON.stringify(this.filteredsalesInvoiceListParams));
      }
      this.itemsLoad = false
    });
  }

    changeServer(data: any) {
    this.filteredsalesInvoiceListParams.page = data.current_page;
    this.filteredsalesInvoiceListParams.size = data.pagesize;
    this.getAllSalesList();
  }

    viewSalesOrderInvoice(invoiceId: any) {
      const encryptedSalesInvoiceId = CryptoJS.AES.encrypt(String(invoiceId.salesorderId), environment.secret_key).toString();
      this.router.navigate(['/access-module/customer-invoice-view'], { queryParams: { salesInvoiceId: encryptedSalesInvoiceId } });
    }
    printView(value: any): void {
    // value.isPrint = true;
    // const printSettings = {
    //   companyId: this.filteredsalesInvoiceListParams.companyId,
    //   orderId: value.salesorderId,
    //   printType: 0,
    //   isitemNumberFlag: false,
    //   isbrandFlag: false,
    //   isitemTypeFlag: false,
    // };
    // this.service.saleInvoicePrint(printSettings).subscribe((response: any) => {
    //   const blob = response.body || response;
    //   const contentDisposition = response.headers?.get('Content-Disposition') || '';
    //   let fileName = value.salesorderInvoiceNumber
    //     ? `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`
    //     : `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`;
    //   const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
    //   if (fileNameMatch && fileNameMatch[1]) {
    //     fileName = fileNameMatch[1];
    //   }
    //   const url = window.URL.createObjectURL(blob);
    //   const pdfWindow = window.open(url, '_blank');
    //   if (pdfWindow) {
    //     value.isPrint = false;
    //     pdfWindow.onload = () => {
    //       pdfWindow.print();
    //     };
    //   }
    //   const link = document.createElement('a');
    //   link.href = url;
    //   link.download = fileName;
    //   link.style.display = 'none';
    //   document.body.appendChild(link);
    //   link.click();
    //   document.body.removeChild(link);
    //   window.URL.revokeObjectURL(url);
    // });
  }
    downloadView(value: any): void {
    value.isDownload = true
    const printSettings = {
      companyId: this.companyId,
      orderId: value.salesorderId,
      printType: 1,
      isitemNumberFlag: false,
      isbrandFlag: false,
      isitemTypeFlag: false,
    };
    this.preservice.saleInvoicePrint(printSettings).subscribe((blob) => {
      value.isDownload = false
      const fileName = `INV-${value.salesorderInvoiceNumber.toUpperCase()}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
