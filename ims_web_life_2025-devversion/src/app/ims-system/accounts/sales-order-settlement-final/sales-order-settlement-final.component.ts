import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-sales-order-settlement-final',
  templateUrl: './sales-order-settlement-final.component.html',
  styleUrls: ['./sales-order-settlement-final.component.css']
})
export class SalesOrderSettlementFinalComponent implements OnInit {

  invoiceList = [
    { invoiceNo: 'INV001', invoiceType: 'Type A', invoiceDate: new Date(), refDoc: 'DOC001', saleAmount: 1000, vat: 50, nowPaying: 1050, totalAmount: 1050, balance: 1050, selected: false },
    { invoiceNo: 'INV002', invoiceType: 'Type A', invoiceDate: new Date(), refDoc: 'DOC001', saleAmount: 1000, vat: 50, nowPaying: 1050, totalAmount: 1050, balance: 1050, selected: false },
    { invoiceNo: 'INV003', invoiceType: 'Type A', invoiceDate: new Date(), refDoc: 'DOC001', saleAmount: 1000, vat: 50, nowPaying: 1050, totalAmount: 1050, balance: 1050, selected: false },
    { invoiceNo: 'INV004', invoiceType: 'Type A', invoiceDate: new Date(), refDoc: 'DOC001', saleAmount: 1000, vat: 50, nowPaying: 1050, totalAmount: 1050, balance: 1050, selected: false },
  ];

  constructor() {

  }

  ngOnInit(): void {
  }

  selectedInvoices: any[] = [];

  makeSettlement(invoice: any) {
    if (!this.selectedInvoices.includes(invoice)) {
      this.selectedInvoices.push(invoice);
    }
  }

  toggleAllCheckboxes(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.invoiceList.forEach(item => item.selected = isChecked);
  }

  getTotal(columnName: string): number {
    return 0;
  }

  onSubmit() { }

  onDiscard() { }

}
