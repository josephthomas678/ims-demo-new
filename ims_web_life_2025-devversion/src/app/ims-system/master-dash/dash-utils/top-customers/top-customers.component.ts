import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-top-customers',
  templateUrl: './top-customers.component.html',
  styleUrls: ['./top-customers.component.css']
})
export class TopCustomersComponent implements OnInit {
  @Input() companyStock: any;
  @Input() selectedBranchDetails: any;
  @Input() dashDataSet1: any;

  constructor() {
  }

  ngOnInit(): void {
  }
}
