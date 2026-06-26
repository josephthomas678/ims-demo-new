import { Component, Input, ViewChild } from '@angular/core';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-salesdraft-card',
  templateUrl: './salesdraft-card.component.html',
  styleUrls: ['./salesdraft-card.component.css']
})
export class SalesdraftCardComponent {
  @Input() dashDataSet2: any;
  @Input() selectedBranchDetails: any;
  @Input() selectedCompany: any;
  @Input() source: any;
  @Input() loadFlags: any;

  filterData = {
    'companyId': '',
    'startDate': '',
    'endDate': '',
    'salesManId': '',
    'salesorderStatus': '',
    'branchId': '',
  }

  itemsLoad: boolean = true;
  @ViewChild('draftItems') draftItems!: ModalComponent;
  draftSales: any[] = [];

  constructor(private service: PostAuthService, public appService: AppService,) {

  }


  ngOnInit(): void {
  }

  viewPendingInvoices() {
    this.itemsLoad = true
    this.draftItems.open();
    this.filterData.companyId = this.selectedCompany;
    this.filterData.branchId = this.selectedBranchDetails != null ? this.selectedBranchDetails.branchId : 0;
    this.filterData.salesorderStatus = '0';
    this.filterData.salesManId = this.source == 0 ? null : this.source;
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    this.filterData.endDate = yesterday.toISOString().split('T')[0];
    this.filterData.startDate = "2000-01-01";
    this.service.getSaleOrderList(this.filterData).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.draftSales = rData.data;
        this.itemsLoad = false;
      }else{
        this.itemsLoad = false;
      }
    });
  }
}
