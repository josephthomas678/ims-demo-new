import { Component, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { endOfMonth, endOfYear, format, startOfMonth, startOfYear, subDays, subMonths, subYears } from 'date-fns';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-purchase-dash',
  templateUrl: './purchase-dash.component.html',
  styleUrls: ['./purchase-dash.component.css']
})

export class PurchaseDashComponent {
  @Input() companyList: any;
  selectedPeriod: string = 'day';
  branchList: any[] = [];
  selectedCompany: number = 0;
  selectedBranch: number = 0;
  selectedBranchDetails: any = null;
  companyStock: any = {
    stockCompany: null,
    stockBranches: [] as any[],
    stockLineItems: 0,
    stockLineItemsWithQuantity: 0,
    stockQuantity: 0,
    stockValue: 0,
    todaysSales: 0,
    todaysGp: 0,
    todaysOrders: 0,
    lastSales: 0,
    lastGp: 0,
    lastOrders: 0,
    todaysPurchase: 0,
    lastPurchase: 0
  };
  loadFlags: any = {
    salesData: true,
    stockData: true,
    oldSalesData: true,
    pendingCollection: true,
    salesAnalysis: true,
    salesGraph: true,
    purchaseData: true
  };
  isLoading: boolean = true;
  store: any;
  userRoleLevel: number = 1;
  selectedBranchId: string = '0';
  constructor(
    private authService: PostAuthService,
    public storeData: Store<any>
  ) {
  }

  ngOnInit(): void {

    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      let company = this.companyList.filter((item: { companyId: number; }) => item.companyId == this.selectedCompany);
      this.companyList=this.companyList.filter((item: { companyId: number; }) => item.companyId == this.selectedCompany);
      this.onCompanyChange(company[0]);
      this.companyStock.stockCompany = company[0];
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      let company = this.companyList.filter((item: { companyId: number; }) => item.companyId == this.selectedCompany);
      this.onCompanyChange(company[0]);
    } else {
      this.selectedCompany = this.companyList[0].companyId;
      this.onCompanyChange(this.companyList[0]);
    }

    this.selectedBranch = 0;
    this.initStore();
  }

  onCompanyChange(data: any) {
    this.branchList = [
      { branchId: 0, branchName: 'All Branches' },
      ...data.companyBranches
    ];
    this.selectedBranch = 0;
    this.getCompanyBranchStockReport();
  }

  onBranchChange(data: any) {
    if (this.selectedBranch == 0) {
      this.selectedBranchDetails = null;
    } else {
      this.selectedBranchDetails = data;
    }
    this.getCompanyBranchStockReport();
  }

  async initStore() {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        const hasChangeTheme = this.store?.theme !== d?.theme;
        const hasChangeLayout = this.store?.layout !== d?.layout;
        const hasChangeMenu = this.store?.menu !== d?.menu;
        const hasChangeSidebar = this.store?.sidebar !== d?.sidebar;
        this.store = d;
        if (hasChangeTheme || hasChangeLayout || hasChangeMenu || hasChangeSidebar) {
        }
      });
  }

  getCompanyBranchStockReport() {
    this.resetData();
    const today = new Date();
    let startDate: string;
    let endDate: string;
    let oldStartDate: string;
    let oldEndDate: string;
    if (this.selectedPeriod === 'day') {
      // Current
      startDate = format(today, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');

      // Previous day
      const yesterday = subDays(today, 1);
      oldStartDate = format(yesterday, 'yyyy-MM-dd');
      oldEndDate = format(yesterday, 'yyyy-MM-dd');

    } else if (this.selectedPeriod === 'month') {
      // Current
      const startOfMonthDate = startOfMonth(today);
      startDate = format(startOfMonthDate, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');

      // Previous month
      const prevMonthStart = startOfMonth(subMonths(today, 1));
      const prevMonthEnd = endOfMonth(subMonths(today, 1));
      oldStartDate = format(prevMonthStart, 'yyyy-MM-dd');
      oldEndDate = format(prevMonthEnd, 'yyyy-MM-dd');

    } else if (this.selectedPeriod === 'year') {
      // Current
      const startOfYearDate = startOfYear(today);
      startDate = format(startOfYearDate, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');

      // Previous year
      const prevYearStart = startOfYear(subYears(today, 1));
      const prevYearEnd = endOfYear(subYears(today, 1));
      oldStartDate = format(prevYearStart, 'yyyy-MM-dd');
      oldEndDate = format(prevYearEnd, 'yyyy-MM-dd');

    } else {
      // Default (day case)
      startDate = format(today, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');

      const yesterday = subDays(today, 1);
      oldStartDate = format(yesterday, 'yyyy-MM-dd');
      oldEndDate = format(yesterday, 'yyyy-MM-dd');
    }

    let filterParams = {
      companyId: this.selectedCompany,
      branchId: this.selectedBranch,
      startDate: startDate,
      endDate: endDate,
      period: this.selectedPeriod
    };
    this.authService.getDashboardStockData(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyStock.stockLineItems = rData.data.stockLineItems;
        this.companyStock.stockLineItemsWithQuantity = rData.data.stockLineItemsWithQuantity;
        this.companyStock.stockQuantity = rData.data.stockQuantity;
        this.companyStock.stockValue = rData.data.stockValue;
        this.loadFlags.stockData = false;
      }
    });
  }

  resetData() {
    this.companyStock = {
      ...this.companyStock, // keep existing stockCompany & stockBranches
      stockLineItems: 0,
      stockLineItemsWithQuantity: 0,
      stockQuantity: 0,
      stockValue: 0,
      todaysSales: 0,
      todaysGp: 0,
      todaysOrders: 0,
      lastSales: 0,
      lastGp: 0,
      lastOrders: 0,
      todaysPurchase: 0,
      lastPurchase: 0
    };
    this.loadFlags = {
      salesData: true,
      stockData: true,
      oldSalesData: true,
      pendingCollection: true,
      salesAnalysis: true,
      salesGraph: true,
      purchaseData: true
    }
  }
}
