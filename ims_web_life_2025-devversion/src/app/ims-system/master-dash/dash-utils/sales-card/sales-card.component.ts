import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sales-card',
  templateUrl: './sales-card.component.html',
  styleUrls: ['./sales-card.component.css']
})
export class SalesCardComponent {
  @Input() companyStock: any;
  @Input() selectedBranchDetails: any;
  @Input() dashDataSet1: any;
  @Input() loadFlags: any;

  constructor() {

  }
}
