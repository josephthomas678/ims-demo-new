import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-cust-top-tiles',
  templateUrl: './cust-top-tiles.component.html',
  styleUrls: ['./cust-top-tiles.component.css']
})
export class CustTopTilesComponent {
  @Input() customerSales: any;
  @Input() selectedPeriod: any;
  @Input() loadFlags: any;


}
