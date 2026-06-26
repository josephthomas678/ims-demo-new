import { Component, Input, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-customer-advance-history',
  templateUrl: './customer-advance-history.component.html',
  styleUrls: ['./customer-advance-history.component.css']
})
export class CustomerAdvanceHistoryComponent {
  @Input() advanceHistory: any[] = [];
  @Input() customerId: any;
  @Input() isLoading: boolean = false;
  @Input() advanceLogPage: number = 1;
  @Input() advanceLogSize: number = 20;
  @Input() advanceLogTotal: number = 0;

    constructor() {
    }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['customerAdvanceHistory']) {
      console.log("CHILD RECEIVED DATA:", this.advanceHistory);
    }
  }
  onPageChange(e: any) {
    this.advanceLogPage = e.page;
  }

  getModuleName(moduleId: number): string {
  switch (moduleId) {
    case 0: return 'Quotation';
    case 1: return 'Sales Order';
    case 2: return 'Settlement';
    case 3: return 'Sales Return';
    case 4: return 'Advance';
    default: return 'Unknown';
  }
}
}
