import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-sales-summary-filter',
  templateUrl: './sales-summary-filter.component.html',
  styleUrls: ['./sales-summary-filter.component.css']
})
export class SalesSummaryFilterComponent {
  
  @Output() handleFilterSalesSummary = new EventEmitter<any>();
  searchLoad: boolean = false;
  isSalesInvoiceChecked: boolean = true;
  isReturnInvoiceChecked: boolean = false;
  showFilter = false;

  constructor() { }

  validateCheckbox(changedCheckbox: string) {
    if (!this.isSalesInvoiceChecked && !this.isReturnInvoiceChecked) {
      if (changedCheckbox === 'sales') {
        this.isReturnInvoiceChecked = true;
      } else {
        this.isSalesInvoiceChecked = true;
      }
    }
  }

  exportToTally() {
    this.searchLoad = true;
    this.handleFilterSalesSummary.emit({
      'isSalesInvoiceChecked': this.isSalesInvoiceChecked,
      'isReturnInvoiceChecked': this.isReturnInvoiceChecked
    });
  }
}
