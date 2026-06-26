import { Component, Input, OnInit } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addMonths, endOfMonth, endOfQuarter, endOfWeek, endOfYear, format, getDaysInMonth, isAfter, startOfMonth, startOfQuarter, startOfWeek, startOfYear, subDays, subMonths, subQuarters, subWeeks, subYears } from 'date-fns';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { forkJoin } from 'rxjs';

interface CompanyStock {
  stockCompany: any | null;
  stockBranches: any[];
  stockLineItems: number;
  stockLineItemsWithQuantity: number;
  stockQuantity: number;
  stockValue: number;
  todaysSales: number;
  todaysGp: number;
  todaysOrders: number;
  lastSales: number;
  lastGp: number;
  lastOrders: number;
  todaysPurchase: number;
  lastPurchase: number;
}

interface DashDataSet1 {
  cashInvoiceCount: number;
  cashSales: number;
  monthlySales: any[];
  salesManWiseSales: any[];
  topCustomerSales: any[];
  totalCashSalesPending: number;
  totalCashSalesPendingAmount: number;
  totalDraftOrdersCount: number;
  totalNewCustomerSales: number;
  totalNewCustomerSalesRevnue: number;
}

interface LoadFlags {
  salesData: boolean;
  stockData: boolean;
  oldSalesData: boolean;
  pendingCollection: boolean;
  salesAnalysis: boolean;
  salesGraph: boolean;
  purchaseData: boolean;
}

@Component({
  selector: 'app-admin-dash',
  templateUrl: './admin-dash.component.html',
  animations: [
    trigger('toggleAnimation', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
      transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
    ]),
  ],
  styleUrls: ['./admin-dash.component.css']
})
export class AdminDashComponent implements OnInit {
  @Input() companyList: any[] = [];
  selectedPeriod: string = 'day';
  branchList: any[] = [];
  selectedBranchDetails: any = null;
  store: any;
  defaultDate: string = '';
  dashDataSet2: any;
  isLoading: boolean = false;
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  selectedCompany: number = 0;
  selectedBranch: number = 0;
  skeletonItems: number[] = [1, 2, 3, 4, 5, 6];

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

  companyStock: CompanyStock = {
    stockCompany: null,
    stockBranches: [],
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

  dashDataSet1: DashDataSet1 = {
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
  };

  loadFlags: LoadFlags = {
    salesData: true,
    stockData: true,
    oldSalesData: true,
    pendingCollection: true,
    salesAnalysis: true,
    salesGraph: true,
    purchaseData: true
  };

  constructor(
    private authService: PostAuthService,
    private storeData: Store<any>,
    private fb: FormBuilder
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.salesorderCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesorderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
  }

  ngOnInit(): void {
    this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
    const company = this.companyList.find(item => item.companyId === this.selectedCompany);
    if (company) {
      this.companyStock.stockCompany = company;
      this.onCompanyChange(company);
    }
    this.selectedBranch = 0;
    this.initStore();
  }

  onCompanyChange(data: any): void {
    this.branchList = [
      { branchId: 0, branchName: 'All Branches' },
      ...data.companyBranches
    ];
    this.selectedBranch = 0;
    this.getCompanyBranchStockReport();
  }

  onBranchChange(data: any): void {
    this.selectedBranchDetails = this.selectedBranch === 0 ? null : data;
    this.getCompanyBranchStockReport();
  }

  setPeriod(period: string): void {
    this.selectedPeriod = period;
    this.getCompanyBranchStockReport();
  }

  get showGraph(): boolean {
    return !(this.selectedPeriod === 'quadrant' || this.selectedPeriod === 'quadrantToDate');
  }

  private getCompanyBranchStockReport(): void {
    this.resetData();
    const today = new Date();
    let startDate: string;
    let endDate: string;
    let oldStartDate: string;
    let oldEndDate: string;
    const formatDateFn = (date: Date): string => format(date, 'yyyy-MM-dd');

    if (this.selectedPeriod === 'day') {
      startDate = formatDateFn(today);
      endDate = formatDateFn(today);
      const yesterday = subDays(today, 1);
      oldStartDate = formatDateFn(yesterday);
      oldEndDate = formatDateFn(yesterday);
    } else if (this.selectedPeriod === 'week') {
      const startOfWeekDate = startOfWeek(today, { weekStartsOn: 0 });
      startDate = formatDateFn(startOfWeekDate);
      endDate = formatDateFn(today);
      const prevWeekStart = startOfWeek(subWeeks(today, 1), { weekStartsOn: 0 });
      const prevWeekEnd = endOfWeek(subWeeks(today, 1), { weekStartsOn: 0 });
      oldStartDate = formatDateFn(prevWeekStart);
      oldEndDate = formatDateFn(prevWeekEnd);
    } else if (this.selectedPeriod === 'month' || this.selectedPeriod === 'monthToDate') {
      const startOfMonthDate = startOfMonth(today);
      startDate = formatDateFn(startOfMonthDate);
      endDate = formatDateFn(today);
      const prevMonthStart = startOfMonth(subMonths(today, 1));
      let prevMonthEnd: Date;
      if (this.selectedPeriod === 'monthToDate') {
        const prevMonthSameDay = subMonths(today, 1);
        prevMonthEnd = isAfter(prevMonthSameDay, endOfMonth(prevMonthSameDay)) ? endOfMonth(prevMonthSameDay) : prevMonthSameDay;
      } else {
        prevMonthEnd = endOfMonth(subMonths(today, 1));
      }
      oldStartDate = formatDateFn(prevMonthStart);
      oldEndDate = formatDateFn(prevMonthEnd);
    } else if (this.selectedPeriod === 'quadrant' || this.selectedPeriod === 'quadrantToDate') {
      const currentQuarterStart = startOfQuarter(today);
      startDate = formatDateFn(currentQuarterStart);
      endDate = formatDateFn(today);
      const prevQuarterStart = startOfQuarter(subQuarters(today, 1));
      let prevQuarterEnd: Date;
      if (this.selectedPeriod === 'quadrantToDate') {
        const prevQuarterLastMonth = addMonths(prevQuarterStart, 2);
        prevQuarterEnd = new Date(
          prevQuarterLastMonth.getFullYear(),
          prevQuarterLastMonth.getMonth(),
          Math.min(today.getDate(), getDaysInMonth(prevQuarterLastMonth))
        );
      } else {
        prevQuarterEnd = endOfQuarter(subQuarters(today, 1));
      }
      oldStartDate = formatDateFn(prevQuarterStart);
      oldEndDate = formatDateFn(prevQuarterEnd);
    } else if (this.selectedPeriod === 'year' || this.selectedPeriod === 'yearToDate') {
      const startOfYearDate = startOfYear(today);
      startDate = formatDateFn(startOfYearDate);
      endDate = formatDateFn(today);
      const prevYearStart = startOfYear(subYears(today, 1));
      let prevYearEnd: Date;
      if (this.selectedPeriod === 'yearToDate') {
        const prevYearSameDay = subYears(today, 1);
        prevYearEnd = isAfter(prevYearSameDay, endOfYear(prevYearSameDay)) ? endOfYear(prevYearSameDay) : prevYearSameDay;
      } else {
        prevYearEnd = endOfYear(subYears(today, 1));
      }
      oldStartDate = formatDateFn(prevYearStart);
      oldEndDate = formatDateFn(prevYearEnd);
    } else {
      startDate = formatDateFn(today);
      endDate = formatDateFn(today);
      const yesterday = subDays(today, 1);
      oldStartDate = formatDateFn(yesterday);
      oldEndDate = formatDateFn(yesterday);
    }

    let backendPeriod = this.selectedPeriod;
    if (this.selectedPeriod === 'monthToDate') backendPeriod = 'month';
    if (this.selectedPeriod === 'quadrantToDate') backendPeriod = 'quadrant';
    if (this.selectedPeriod === 'yearToDate') backendPeriod = 'year';

    const filterParams = {
      companyId: this.selectedCompany,
      branchId: this.selectedBranch,
      startDate,
      endDate,
      period: backendPeriod
    };

    const prevFilterParams = {
      companyId: this.selectedCompany,
      branchId: this.selectedBranch,
      startDate: oldStartDate,
      endDate: oldEndDate,
      period: backendPeriod
    };

    forkJoin({
      salesData: this.authService.getDashboardSalesData(filterParams),
      oldSalesData: this.authService.getDashboardSalesData(prevFilterParams)
    }).subscribe(({ salesData, oldSalesData }) => {
      if (salesData.status === 'Success') {
        this.companyStock.todaysGp = salesData.data.todaysGp;
        this.companyStock.todaysOrders = salesData.data.todaysOrders;
        this.companyStock.todaysSales = salesData.data.todaysSales;
        this.loadFlags.salesData = false;
      }

      if (oldSalesData.status === 'Success') {
        this.companyStock.lastSales = oldSalesData.data.todaysSales;
        this.companyStock.lastGp = oldSalesData.data.todaysGp;
        this.companyStock.lastOrders = oldSalesData.data.todaysOrders;
        this.loadFlags.oldSalesData = false;
      }

      // ✅ Page can show now
      this.isLoading = false;

      // ✅ Fire background API calls (non-blocking)
      this.loadDashboardBackgroundData(filterParams, prevFilterParams);
    }, error => {
      this.isLoading = false;
    });
  }
  private loadDashboardBackgroundData(filterParams: any, prevFilterParams: any): void {
    // Stock Data
    this.authService.getDashboardStockData(filterParams).subscribe(stockData => {
      if (stockData.status === 'Success') {
        this.companyStock.stockLineItems = stockData.data.stockLineItems;
        this.companyStock.stockQuantity = stockData.data.stockQuantity;
        this.companyStock.stockValue = stockData.data.stockValue;
        this.companyStock.stockLineItemsWithQuantity = stockData.data.stockLineItemsWithQuantity; 
        this.loadFlags.stockData = false;
      }
    });

    // Cash and Draft Data
    this.authService.getCashSalesAndDraftSales(filterParams).subscribe(data => {
      if (data.status === 'Success') {
        this.dashDataSet2 = data.data;
        this.loadFlags.pendingCollection = false;
      }
    });

    // Sales Analysis
    this.authService.getDashboardSalesAnalysis(filterParams).subscribe(analysis => {
      if (analysis.status === 'Success') {
        this.dashDataSet1.totalNewCustomerSales = analysis.data.totalNewCustomerSales;
        this.dashDataSet1.totalNewCustomerSalesRevnue = analysis.data.totalNewCustomerSalesRevnue;
        this.dashDataSet1.cashInvoiceCount = analysis.data.cashInvoiceCount;
        this.dashDataSet1.cashSales = analysis.data.cashSales;
        this.loadFlags.salesAnalysis = false;
      }
    });

    // Sales Graph
    this.authService.getDashSalesGraphData(filterParams).subscribe(graphData => {
      if (graphData.status === 'Success') {
        this.dashDataSet1.monthlySales = graphData.data.monthlySales;
      }
    });

    // Employee Sales
    this.authService.getDashEmployeeSaleData(filterParams).subscribe(empData => {
      if (empData.status === 'Success') {
        this.dashDataSet1.salesManWiseSales = empData.data.salesManWiseSales;
      }
    });

    // Top Customers
    this.authService.getDashTopCustomers(filterParams).subscribe(topCust => {
      if (topCust.status === 'Success') {
        this.dashDataSet1.topCustomerSales = topCust.data.topCustomerSales;
      }
    });

    // Purchase Data (Current)
    this.authService.getDashPurchaseInfo(filterParams).subscribe(purchaseData => {
      if (purchaseData.status === 'Success') {
        this.companyStock.todaysPurchase = purchaseData.data.todaysPurchase;
      }
      this.loadFlags.purchaseData = false;
    });

    // Purchase Data (Previous)
    this.authService.getDashPurchaseInfo(prevFilterParams).subscribe(oldPurchaseData => {
      if (oldPurchaseData.status === 'Success') {
        this.companyStock.lastPurchase = oldPurchaseData.data.todaysPurchase;
      }
    });
  }
  private async initStore(): Promise<void> {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        const hasChangeTheme = this.store?.theme !== d?.theme;
        const hasChangeLayout = this.store?.layout !== d?.layout;
        const hasChangeMenu = this.store?.menu !== d?.menu;
        const hasChangeSidebar = this.store?.sidebar !== d?.sidebar;
        this.store = d;
        if (hasChangeTheme || hasChangeLayout || hasChangeMenu || hasChangeSidebar) {
          // Handle changes if needed
        }
      });
  }

  private resetData(): void {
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
    };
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
    };
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }
}