import { animate, style, transition, trigger } from '@angular/animations';
import { Component, Input } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Store } from '@ngrx/store';
import { addMonths, endOfMonth, endOfQuarter, endOfWeek, endOfYear, format, getDaysInMonth, isAfter, startOfMonth, startOfQuarter, startOfWeek, startOfYear, subDays, subMonths, subQuarters, subWeeks, subYears } from 'date-fns';
import { forkJoin } from 'rxjs';
import { CustomerPortalService } from 'src/app/service/customer-portal.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
interface customerSales {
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
  totalPaidAmount:number,
  totalPendingAmount:number,
  lastPendingAmount:number,
  lastPaidAmount:number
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
@Component({
  selector: 'app-customer-sales-dash',
  templateUrl: './customer-sales-dash.component.html',
    animations: [
      trigger('toggleAnimation', [
        transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
        transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
      ]),
    ],
  styleUrls: ['./customer-sales-dash.component.css']
})
export class CustomerSalesDashComponent {
 @Input() customerId: any;
 selectedPeriod: string = 'day';
 isLoading: boolean = true;
 userId: any;
 store: any;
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
    customerSales: customerSales = {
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
      lastPurchase: 0,
      totalPaidAmount:0,
      totalPendingAmount:0,
      lastPendingAmount:0,
      lastPaidAmount:0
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
skeletonItems: number[] = [1, 2, 3, 4, 5, 6];
     setPeriod(period: string): void {
    this.selectedPeriod = period;
    this.getCustomerSalesReport();
  }

    constructor(
      private service: CustomerPortalService,
      private storeData: Store<any>,
      private fb: FormBuilder
    ) {
        this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    }

    ngOnInit(): void {
      this.initStore();
    this.getCustomerSalesReport();
    
    }
      get showGraph(): boolean {
    return !(this.selectedPeriod === 'quadrant' || this.selectedPeriod === 'quadrantToDate');
  }
  private getCustomerSalesReport(): void {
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
      customerId:this.userId,
      startDate,
      endDate,
      period: backendPeriod
    };

    const prevFilterParams = {
      customerId:this.userId,
      startDate: oldStartDate,
      endDate: oldEndDate,
      period: backendPeriod
    };

    forkJoin([
      this.service.getDashboardSalesDataBycustomerId(filterParams),
      this.service.getDashboardSalesDataBycustomerId(prevFilterParams),
      // this.authService.getDashboardStockData(filterParams),
      // this.authService.getCashSalesAndDraftSales(filterParams),
      this.service.getCustomerDashboardSalesAnalysis(filterParams),
      // this.authService.getDashSalesGraphData(filterParams),
      // this.authService.getDashEmployeeSaleData(filterParams),
      // this.authService.getDashTopCustomers(filterParams),
      // this.authService.getDashPurchaseInfo(filterParams),
      // this.authService.getDashPurchaseInfo(prevFilterParams)
    ]).subscribe(([
      salesData,
      oldSalesData,
      salesAnalysis
    ]) => {
      // Process salesData
      if (salesData.status === 'Success') {
        this.customerSales.todaysOrders = salesData.data.todaysOrders;
        this.customerSales.todaysSales = salesData.data.todaysSales;
        this.customerSales.totalPendingAmount = salesData.data.totalPendingAmount;
        this.customerSales.totalPaidAmount = salesData.data.totalPaidAmount;
        
        this.loadFlags.salesData = false;
      }

      // Process oldSalesData
      if (oldSalesData.status === 'Success') {
        this.customerSales.lastSales = oldSalesData.data.todaysSales;
        this.customerSales.lastGp = oldSalesData.data.todaysGp;
        this.customerSales.lastOrders = oldSalesData.data.todaysOrders;
        this.customerSales.lastPendingAmount = oldSalesData.data.totalPendingAmount;
        this.customerSales.lastPaidAmount = oldSalesData.data.totalPaidAmount;
        this.loadFlags.oldSalesData = false;
      }
      // Process salesAnalysis
      if (salesAnalysis.status === 'Success') {
        this.dashDataSet1.totalNewCustomerSales = salesAnalysis.data.totalNewCustomerSales;
        // this.dashDataSet1.totalNewCustomerSalesRevnue = salesAnalysis.data.totalNewCustomerSalesRevnue;
        this.dashDataSet1.cashInvoiceCount = salesAnalysis.data.cashInvoiceCount;
        this.dashDataSet1.cashSales = salesAnalysis.data.cashSales;
        this.loadFlags.salesAnalysis = false;
      }
      this.loadFlags.purchaseData = false;
      this.isLoading = false;
    }, error => {
      this.isLoading = false;
    });
  }

    private resetData(): void {

    this.customerSales = {
      ...this.customerSales,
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
}
