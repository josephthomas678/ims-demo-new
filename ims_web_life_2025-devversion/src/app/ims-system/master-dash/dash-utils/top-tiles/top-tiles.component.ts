import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-top-tiles',
  templateUrl: './top-tiles.component.html',
  styleUrls: ['./top-tiles.component.css']
})
export class TopTilesComponent implements OnInit {

  @Input() companyStock: any;
  @Input() selectedPeriod: any;
  @Input() loadFlags: any;
  userDepartment: number;
  
  constructor(
  ) {
    this.userDepartment = parseInt(atob(atob(atob(localStorage.getItem('userDepartment') || '{}'))));
  }

  ngOnInit(): void {
  }
}
