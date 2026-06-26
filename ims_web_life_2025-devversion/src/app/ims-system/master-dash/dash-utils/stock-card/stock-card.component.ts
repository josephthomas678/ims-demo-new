import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-stock-card',
  templateUrl: './stock-card.component.html',
  styleUrls: ['./stock-card.component.css']
})

export class StockCardComponent {

  @Input() companyStock: any;
  @Input() selectedBranchDetails:any;
  @Input() loadFlags: any;

  constructor() {
  }

  ngOnInit(): void {
  }
}
