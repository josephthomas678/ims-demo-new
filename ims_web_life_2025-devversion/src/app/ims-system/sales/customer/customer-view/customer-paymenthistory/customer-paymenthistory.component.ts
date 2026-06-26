import { Component, Input, OnChanges, OnInit, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-paymenthistory',
  templateUrl: './customer-paymenthistory.component.html',
  styleUrls: ['./customer-paymenthistory.component.css']
})
export class CustomerPaymenthistoryComponent implements OnInit, OnChanges {

  @Input() settlementList: any[] = [];
  @Input() salesPaymentTotal: number = 0;
  @Input() salesPaymentPage: number = 1;
  @Input() salesPaymentSize: number = 20;
  @Input() isLoading: boolean = false;

  @Output() onPaymentChange = new EventEmitter<{
    page: number;
    size: number;
  }>();
    
  searchUser: string = '';
  customerPaymentHistory: any[] = [];

  cols: any[] = [
    { field: 'companyName', title: 'Company Name' },
    { field: 'settleRangeDate', title: 'Settled Range' },
    { field: 'purchasesettlementDate', title: 'Settled Date' },
    { field: 'settlePaid', title: 'Paid Amount' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    private router: Router,
    private postAuthservice: PostAuthService,) {
  }

   ngOnInit(): void {
    if (this.settlementList.length > 0) {
      console.log("this.settlementList=======>" + this.settlementList)
      this.mapSettlementList();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['settlementList'] && this.settlementList?.length > 0) {
      this.mapSettlementList();
    }
  }

  mapSettlementList(): void {
    this.customerPaymentHistory = this.settlementList.map((sosettlement: any) => {
      return {
        ...sosettlement,
        companyName: sosettlement.salesettlementCompany
          ? this.capitalize(sosettlement.salesettlementCompany.companyName)
          : '-',
        settleRangeDate: (sosettlement.salesettlementStartDate && sosettlement.salesettlementEndDate)
          ? `${this.formatDate(sosettlement.salesettlementStartDate)} - ${this.formatDate(sosettlement.salesettlementEndDate)}`
          : '-',
        purchasesettlementDate: sosettlement.salesettlementDate
          ? this.formatDate(sosettlement.salesettlementDate)
          : '-',
        settlePaid: sosettlement.salesettlementPaidAmount?.toFixed(2) ?? '0.00',
      };
    });
  }


  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  capitalize(text: string) {
    return text
      .replace('_', ' ')
      .replace('-', ' ')
      .toLowerCase()
      .split(' ')
      .map((s: string) => s.charAt(0).toUpperCase() + s.substring(1))
      .join(' ');
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  viewSalesOrderSettlement(Id: any) {
    const encryptedSalesSettlementId = CryptoJS.AES.encrypt(String(Id.salesettlementId), environment.secret_key).toString();
    this.router.navigate(['/access-module/accounts/sales-settlement-view'], { queryParams: { salesettlementId: encryptedSalesSettlementId } });
  }

  printreceipt(value: any): void {
    value.isPrint = true
    this.postAuthservice.soSettlementReceiptPrint({ 'salesettlementId': value.salesettlementId }).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        value.isPrint = false
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
    });
  };

  onPageChange(event: any): void {
    this.onPaymentChange.emit({
    page: event.current_page,
    size: event.pagesize
  });
  }
}