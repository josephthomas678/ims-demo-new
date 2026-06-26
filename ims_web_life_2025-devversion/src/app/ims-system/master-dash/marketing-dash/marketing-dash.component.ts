import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { addMonths, endOfMonth, endOfQuarter, endOfWeek, endOfYear, format, getDaysInMonth, isAfter, startOfMonth, startOfQuarter, startOfWeek, startOfYear, subDays, subMonths, subQuarters, subWeeks, subYears } from 'date-fns';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-marketing-dash',
  templateUrl: './marketing-dash.component.html',
  styleUrls: ['./marketing-dash.component.css']
})
export class MarketingDashComponent implements OnInit {

  @Input() companyList: any;
  isLoading: boolean = true;
  selectedPeriod: string = 'day';
  selectedCompanyId: number = 0;
  selectedBranchId: number = 0;
  userId: any;
  selectedBranch: any;
  userRole: any;
  store: any;
  selectedBranchDetails: any = null;
  allowedBranches: any[] = [];
  branchList: any[] = [];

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
  }

  dashDataSet1: any = {
    cashInvoiceCount: 0,
    cashSales: 0,
    monthlySales: [],
    salesManWiseSales: [],
    topCustomerSales: [],
    totalCashSalesPending: 0,
    totalCashSalesPendingAmount: 0,
    totalDraftOrdersCount: 0,
    totalNewCustomerSales: 0,
    totalNewCustomerSalesRevnue: 0
  }

  loadFlags: any = {
    salesData: true,
    stockData: true,
    oldSalesData: true,
    pendingCollection: true,
    salesAnalysis: true,
    salesGraph: true,
    purchaseData: true
  }

  periodLabels: { [key: string]: string } = {
    day: 'Day',
    week: 'Week',
    month: 'Month',
    monthToDate: 'Month To Date',
    quadrant: 'Quadrant',
    quadrantToDate: 'Quadrant To Date',
    year: 'Year',
    yearToDate: 'Year To Date'
  };

  constructor(
    private authService: PostAuthService,
    public storeData: Store<any>,
    private cdr: ChangeDetectorRef
  ) {

  }

  ngOnInit(): void {
    this.userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    if (this.userRole.roleLevelFlag == 5) {
      this.allowedBranches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      if (this.allowedBranches.length > 0) {
        this.selectedBranch = this.allowedBranches[0].userBranchMasterId.branchName;
        this.selectedBranchId = this.allowedBranches[0].userBranchMasterId.branchId;
        this.selectedCompanyId = this.allowedBranches[0].userBranchMasterId.branchCompanyId;
        this.selectedBranchDetails = this.allowedBranches[0].userBranchMasterId;
        localStorage.setItem("selectedBranchId", btoa(btoa(btoa(this.selectedBranchId.toString()))));
        localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(this.selectedCompanyId.toString()))));
        this.companyStock.stockCompany = this.allowedBranches[0].userBranchMasterId.branchCompany;
        this.getCompanyBranchStockReport();
      }
    } else if (this.userRole.roleLevelFlag == 4) {
      this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
      let company = this.companyList.filter((item: { companyId: number; }) => item.companyId == this.selectedCompanyId);
      this.companyStock.stockCompany = company[0];
      this.onCompanyChange( company[0]);
    }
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
          if (hasChangeTheme) {
          } else {
          }
        }
      });
  }

  setPeriod(period: string) {
    this.selectedPeriod = period;
    this.getCompanyBranchStockReport();
  }

  getCompanyBranchStockReport() {
    this.resetData();
    const today = new Date();
    let startDate: string;
    let endDate: string;
    let oldStartDate: string;
    let oldEndDate: string;
    const formatDate = (date: Date): string =>
      date.toISOString().split('T')[0];
    if (this.selectedPeriod === 'day') {
      // Current
      startDate = format(today, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      // Previous day
      const yesterday = subDays(today, 1);
      oldStartDate = format(yesterday, 'yyyy-MM-dd');
      oldEndDate = format(yesterday, 'yyyy-MM-dd');
    } else if (this.selectedPeriod === 'week') {
      // Current week
      const startOfWeekDate = startOfWeek(today, { weekStartsOn: 0 });
      startDate = format(startOfWeekDate, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      // Previous week
      const prevWeekStart = startOfWeek(subWeeks(today, 1), { weekStartsOn: 0 });
      const prevWeekEnd = endOfWeek(subWeeks(today, 1), { weekStartsOn: 0 });
      oldStartDate = format(prevWeekStart, 'yyyy-MM-dd');
      oldEndDate = format(prevWeekEnd, 'yyyy-MM-dd');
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
    } else if (this.selectedPeriod === 'monthToDate') {
      // Current month-to-date
      const startOfMonthDate = startOfMonth(today);
      startDate = format(startOfMonthDate, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      // Previous month-to-date
      const prevMonthStart = startOfMonth(subMonths(today, 1));
      const prevMonthSameDay = subMonths(today, 1);
      const prevMonthEnd = isAfter(prevMonthSameDay, endOfMonth(prevMonthSameDay))
        ? endOfMonth(prevMonthSameDay)
        : prevMonthSameDay;
      oldStartDate = format(prevMonthStart, 'yyyy-MM-dd');
      oldEndDate = format(prevMonthEnd, 'yyyy-MM-dd');
    } else if (this.selectedPeriod === 'quadrant') {
      // Current quadrant
      const currentQuarterStart = startOfQuarter(today);
      startDate = format(currentQuarterStart, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      const prevQuarterStart = startOfQuarter(subQuarters(today, 1));
      const prevQuarterEnd = endOfQuarter(subQuarters(today, 1));
      oldStartDate = format(prevQuarterStart, 'yyyy-MM-dd');
      oldEndDate = format(prevQuarterEnd, 'yyyy-MM-dd');
    } else if (this.selectedPeriod === 'quadrantToDate') {
      // Current quadrant
      const currentQuarterStart = startOfQuarter(today);
      startDate = format(currentQuarterStart, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      // Previous quadrant (to-date)
      const prevQuarterStart = startOfQuarter(subQuarters(today, 1));
      const prevQuarterLastMonth = addMonths(prevQuarterStart, 2);
      let prevQuarterEnd = new Date(
        prevQuarterLastMonth.getFullYear(),
        prevQuarterLastMonth.getMonth(),
        Math.min(today.getDate(), getDaysInMonth(prevQuarterLastMonth))
      );
      oldStartDate = format(prevQuarterStart, 'yyyy-MM-dd');
      oldEndDate = format(prevQuarterEnd, 'yyyy-MM-dd');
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
    } else if (this.selectedPeriod === 'yearToDate') {
      // Current year-to-date
      const startOfYearDate = startOfYear(today);
      startDate = format(startOfYearDate, 'yyyy-MM-dd');
      endDate = format(today, 'yyyy-MM-dd');
      // Previous year-to-date
      const prevYearStart = startOfYear(subYears(today, 1));
      let prevYearSameDay = subYears(today, 1);
      const prevYearEnd = isAfter(prevYearSameDay, endOfYear(prevYearSameDay))
        ? endOfYear(prevYearSameDay)
        : prevYearSameDay;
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
      companyId: this.selectedCompanyId,
      branchId: this.selectedBranchId,
      startDate: startDate,
      endDate: endDate,
      period: this.selectedPeriod
    };
    this.authService.getDashboardSalesData(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyStock.todaysGp = rData.data.todaysGp;
        this.companyStock.todaysOrders = rData.data.todaysOrders;
        this.companyStock.todaysSales = rData.data.todaysSales;
        this.loadFlags.salesData = false;
        this.isLoading = false;
      } else {
        this.isLoading = false;
      }
    });
    let prevfilterParams = {
      companyId: this.selectedCompanyId,
      branchId: this.selectedBranchId,
      startDate: oldStartDate,
      endDate: oldEndDate,
      period: this.selectedPeriod
    };
    this.authService.getDashboardSalesData(prevfilterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyStock.lastSales = rData.data.todaysSales;
        this.companyStock.lastGp = rData.data.todaysGp;
        this.companyStock.lastOrders = rData.data.todaysOrders;
        this.loadFlags.oldSalesData = false;
      } else {
        this.isLoading = false;
      }
    });
    this.authService.getDashSalesGraphData(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.dashDataSet1.monthlySales = rData.data.monthlySales;
      }
    });
    this.authService.getDashTopCustomers(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.dashDataSet1.topCustomerSales = rData.data.topCustomerSales;
      }
    });
  }

  getDashboardDataSet1(data: any) {
    this.authService.getDashboardDataSet1(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.dashDataSet1 = rData.data;
      } else {
        this.isLoading = false;
      }
    });
  }

  resetData() {
    this.dashDataSet1 = {
      cashInvoiceCount: 0,
      cashSales: 0,
      monthlySales: [],
      salesManWiseSales: [],
      topCustomerSales: [],
      totalCashSalesPending: 0,
      totalCashSalesPendingAmount: 0,
      totalDraftOrdersCount: 0,
      totalNewCustomerSales: 0,
      totalNewCustomerSalesRevnue: 0
    }
    this.companyStock = {
      ...this.companyStock,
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
