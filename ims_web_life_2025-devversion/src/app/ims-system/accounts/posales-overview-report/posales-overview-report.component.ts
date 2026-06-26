import { Component } from '@angular/core';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-posales-overview-report',
  templateUrl: './posales-overview-report.component.html',
  styleUrls: ['./posales-overview-report.component.css']
})
export class PosalesOverviewReportComponent {

  userRoleLevel: number = 1;
  selectedCompanyId: number = 0;
    cumulativeData: any[] = [];
    monthlyTotal: any;
    monthlyData:any;
    summary:any;
    isLoading: boolean = true;
        totalValues: any = {
      'grandTotalSales': 0.0,
      'grandTotalPending': 0.0,
    }
        filterParams: any = {
      companyId: '',
      branchId: '',
      transactionType: '',
      transactionViewType: '0',
      zerOutstanding: false
    };
    cumulativeSums: any;
    constructor(
      private service: PostAuthService,
      public appService: AppService) {
      const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
      this.userRoleLevel = userRole.roleLevelFlag;
      this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      this.filterParams.companyId = this.selectedCompanyId;
    }


      ngOnInit(): void {
        this.getFilteredTransactionReport();

  }

    getFilteredTransactionReport() {
      this.isLoading = true;
      
      this.service.getCompanyPurchaseSalesSummaryLast12Months(this.filterParams).subscribe((rData: any) => {
        if (rData.status !== "Success") {
          this.appService.createToast('Customer Details Not Found', 'error');
          this.isLoading = false;
          return;
        }
        this.monthlyData = rData.data.monthlyData;
        this.summary = rData.data.summary;
        // this.monthlyData = rData.data.monthlyData.filter((m: { monthKey: string; }) => m.monthKey !== 'CUMULATIVE').map((m: { monthKey: any; }) => m.monthKey);

// purchaseQty = monthlyData.map(m => m.purchaseQty);
// soldQty = monthlyData.map(m => m.soldQty);

        this.isLoading = false;
      });
    }

}
