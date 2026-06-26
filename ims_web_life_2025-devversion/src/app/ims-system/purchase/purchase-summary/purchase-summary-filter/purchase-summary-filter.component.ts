import { Component, Output,EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-purchase-summary-filter',
  templateUrl: './purchase-summary-filter.component.html',
  styleUrls: ['./purchase-summary-filter.component.css']
})
export class PurchaseSummaryFilterComponent {
  @Output() handleFilterPurchaseSummary = new EventEmitter<any>();

    searchLoad:boolean=false;
    isSalesInvoiceChecked: boolean = true;
    isReturnInvoiceChecked: boolean = false;
    showFilter = false;


    constructor() {}

    validateCheckbox(changedCheckbox: string) {
      if (!this.isSalesInvoiceChecked && !this.isReturnInvoiceChecked) {
        if (changedCheckbox === 'sales') {
          this.isReturnInvoiceChecked = true;
        } else {
          this.isSalesInvoiceChecked = true;
        }
      }
    }
  
    exportToTally(){
    this.searchLoad=true;
    this.handleFilterPurchaseSummary.emit({
      'isSalesInvoiceChecked':this.isSalesInvoiceChecked,
      'isReturnInvoiceChecked':this.isReturnInvoiceChecked
    });
    
  }



}
