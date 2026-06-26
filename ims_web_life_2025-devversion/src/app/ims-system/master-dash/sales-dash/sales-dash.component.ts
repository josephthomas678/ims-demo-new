import { animate, style, transition, trigger } from '@angular/animations';
import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { ModalComponent } from 'angular-custom-modal';
import { addMonths, endOfMonth, endOfQuarter, endOfWeek, endOfYear, format, getDaysInMonth, isAfter, startOfMonth, startOfQuarter, startOfWeek, startOfYear, subDays, subMonths, subQuarters, subWeeks, subYears } from 'date-fns';
import { CookieService } from 'ngx-cookie-service';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-dash',
  templateUrl: './sales-dash.component.html',
  styleUrls: ['./sales-dash.component.css'],
  animations: [
    trigger('toggleAnimation', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('100ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))]),
      transition(':leave', [animate('75ms', style({ opacity: 0, transform: 'scale(0.95)' }))]),
    ]),
  ],
})

export class SalesDashComponent implements OnInit {

  @ViewChild('walletModal') walletModal!: ModalComponent;
  @Input() companyList: any;
  allowedBranches: any[] = [];
  selectedCompanyId: number = 0;
  selectedBranchId: number = 0;
  branchPaymentPendingLimit: number = 0;
  selectedPeriod: string = 'day';
  dashDataSet2: any = null;
  selectedBranchDetails: any = null;
  store: any;
  revenueChart: any;
  currentEmployee: any;
  selectedBranch: any;
  userRole: any;
  userId: any;
  totalCashPendingFlag: boolean = false;
  isLoading: boolean = true;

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
  constructor(
    private authService: PostAuthService,
    public storeData: Store<any>,
    private cdr: ChangeDetectorRef,
    private cookieService: CookieService,
    private appSetting: AppService,
    public router: Router
  ) {
    this.userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    if (this.userRole.roleLevelFlag == 5) {
      this.allowedBranches = JSON.parse(atob(atob(localStorage.getItem("userBranches") || '')));
      if (this.allowedBranches.length > 0) {
        this.selectedBranch = this.allowedBranches[0].userBranchMasterId.branchName;
        this.selectedBranchId = this.allowedBranches[0].userBranchMasterId.branchId;
        this.selectedCompanyId = this.allowedBranches[0].userBranchMasterId.branchCompanyId;
        this.selectedBranchDetails = this.allowedBranches[0].userBranchMasterId;
        this.branchPaymentPendingLimit = this.allowedBranches[0].userBranchMasterId.branchMaxCashPendingLimit;
        localStorage.setItem("selectedBranchId", btoa(btoa(btoa(this.selectedBranchId.toString()))));
        localStorage.setItem("selectedCompanyId", btoa(btoa(btoa(this.selectedCompanyId.toString()))));
        this.getCompanyBranchStockReport();
      }
    } else {
      this.selectedCompanyId = 1;
    }
  }

  ngOnInit(): void {
    this.initStore();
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
      period: this.selectedPeriod,
      staffId: this.userRole.roleLevelFlag == 5? this.userId : null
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
      period: this.selectedPeriod,
      staffId: this.userRole.roleLevelFlag == 5? this.userId : null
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
    this.getDashboardDataSet2(filterParams);
  }

  getDashboardDataSet1(data: any) {
    this.authService.getDashboardDataSet1(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.dashDataSet1 = rData.data;
        this.getDashboardDataSet2(data);
      } else {
        this.isLoading = false;
      }
    });
  }
    staffLogout() {
        localStorage.clear();
        sessionStorage.clear();
        this.cookieService.delete('AUTH_TOKEN', '/');
        this.appSetting.createToast('warning', 'Logged out successfully');
        this.router.navigate(['']).then(() => {
            window.location.reload();
        });
    }
  getDashboardDataSet2(data: any) {
    this.authService.getCashSalesAndDraftSales(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.dashDataSet2 = rData.data;
        console.log("--------totalBufferDraftOrdersCount-----------",rData.data.totalBufferDraftOrdersCount);
        console.log("--------totalMaxBufferDraftOrdersCount-----------",rData.data.totalMaxBufferDraftOrdersCount);
        if(rData.data.totalBufferDraftOrdersCount>0&&rData.data.totalMaxBufferDraftOrdersCount>0){
                      Swal.fire({
              title: 'Pending Draft Sales Orders',
              html: `
                <p style="text-align:left; font-size:14px;">
                  There are <strong>${rData.data.totalMaxBufferDraftOrdersCount}</strong>
                  sales orders in <strong>Draft</strong> status for more than
                  <strong>14 days</strong>.
                </p>
                <p style="text-align:left; margin-top:10px; font-size:14px;">
                  Please Contact Administrator
                </p>
              `,
              icon: 'warning',

              /* 🔒 HARD RESTRICTIONS */
              allowOutsideClick: false,
              allowEscapeKey: false,
              allowEnterKey: false,

              showCancelButton: true,
              confirmButtonText: 'Logout Anyway',
              cancelButtonText: 'Go to Draft Orders',

              reverseButtons: true,
              focusCancel: true,

              customClass: {
                popup: 'swal-wide'
              }
            }).then((result) => {

              if (result.isConfirmed) {
                // 🔴 Logout logic ONLY from here
                this.staffLogout();
              } else {
                // 👉 Redirect user to draft orders page
                // this.router.navigate(['/sales/orders/draft']);
                this.staffLogout();
              }

            });
        }else if (rData.data.totalBufferDraftOrdersCount > 0) {

              Swal.fire({
                title: 'Pending Draft Sales Orders',
                html: `
                  <p style="text-align:left; font-size:14px;">
                    There are <strong>${rData.data.totalBufferDraftOrdersCount}</strong>
                    sales orders currently in <strong>Draft</strong> status for more than
                    <strong>7 days</strong>.
                  </p>
                  <p style="text-align:left; margin-top:10px; font-size:14px;">
                    Please review them before proceeding. Do you want to continue anyway?
                  </p>
                `,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Continue',
                cancelButtonText: 'Review Drafts',
                reverseButtons: true,
                focusCancel: true,
                customClass: {
                  popup: 'swal-wide'
                }
              }).then((result) => {
                if (result.isConfirmed) {
                  // proceed with action
                } else {
                  // redirect to draft list / stop process
                }
              });

            }

        this.loadFlags.pendingCollection = false;
        this.dashTotalPending(data);
      }
    });
  }

  dashTotalPending(data: any) {
    data.staffId = null;
    this.authService.getCashSalesAndDraftSales(data).subscribe((rData: any) => {
      if (rData.status == "Success") {
        if (this.branchPaymentPendingLimit < rData.data.totalCashSalesPendingAmount) {
          this.totalCashPendingFlag = true;
        } else {
          this.totalCashPendingFlag = false;
        }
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
