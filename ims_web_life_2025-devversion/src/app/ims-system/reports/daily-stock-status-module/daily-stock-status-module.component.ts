import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AppService } from 'src/app/service/app.service';

@Component({
  selector: 'app-daily-stock-status-module',
  templateUrl: './daily-stock-status-module.component.html',
  styleUrls: ['./daily-stock-status-module.component.css']
})
export class DailyStockStatusModuleComponent implements OnInit {

  companyList: any;
  companyId: any;
  branchList: any;
  branchId: any;
  defaultFilterDate: any;
  rangeCalendar: FlatpickrOptions;
  defaultDate: any = '';
  rangeCalendarform!: FormGroup;
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  itemsLoad: boolean = false;
  openingStock = 0.00;
  totalPurchase = 0.00;
  totalSales = 0.00;
  closingStock = 0.00;
  stockLogList: any;

  filteredParams = {
    'companyId': '',
    'branchId': '',
    'startDate': '',
    'endDate': '',
  }

  constructor(
    public storeData: Store<any>,
    private service: PostAuthService,
    public fb: FormBuilder,
    private appService: AppService,
  ) {
    const today = new Date();
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    const todayFormatted = formatDate(today);
    this.defaultDate = [todayFormatted, todayFormatted];
    this.defaultFilterDate = `${todayFormatted} to ${todayFormatted}`;
    this.rangeCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
      maxDate: new Date()
    };
    this.rangeCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.DateFilter(`${todayFormatted} to ${todayFormatted}`, true);
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredParams.companyId = this.selectedCompanyId;
      this.filteredParams.branchId = this.selectedBranchId;
      this.onCompanyChange(this.selectedCompanyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.filteredParams.companyId = this.selectedCompanyId;
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      // this.getSupplierOutstandingList();
    }
  }

  ngOnInit(): void {
    // this.getAllCompanyList();
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDateStr, endDateStr] = value.split('to').map((date: string) => date.trim());
    if (startDateStr && endDateStr) {
      let startDate = new Date(startDateStr);
      startDate.setDate(startDate.getDate() - 1);
      const adjustedStartDate = startDate.toISOString().split('T')[0];
      this.filteredParams['startDate'] = adjustedStartDate;
      this.filteredParams['endDate'] = endDateStr;
    } else if (startDateStr) {
      let startDate = new Date(startDateStr);
      startDate.setDate(startDate.getDate() - 1);
      const adjustedStartDate = startDate.toISOString().split('T')[0];
      this.filteredParams['startDate'] = adjustedStartDate;
      this.filteredParams['endDate'] = startDateStr;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredParams.companyId = this.selectedCompanyId;
          this.filteredParams.branchId = this.selectedBranchId;
        } else {
          this.selectedCompanyId = this.companyList[0].companyId;
          this.filteredParams.companyId = this.companyList[0].companyId;
          // this.onCompanyChange(this.selectedCompanyId);
        }
      }
    });
  }

  onCompanyChange(companyID: any) {
    this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel === 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredParams.branchId = this.selectedBranchId;
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredParams.branchId = this.branchList[0].branchId;
        }
      }
    });
  }

  searchStockLogList(search = false) {
    this.itemsLoad = true;
    if (search) {
      this.dailyStockLogList()
    }
  }

  dailyStockLogList() {
    this.service.getDailyStockLogList(this.filteredParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        let startDate = this.filteredParams.startDate;
        const endDate = this.filteredParams.endDate;
        const isSingleDateSearch = startDate === endDate;
        let actualStartDate = new Date(startDate);
        actualStartDate.setDate(actualStartDate.getDate() + 1);
        const actualStartDateStr = actualStartDate.toISOString().split('T')[0];
        const pastDate = new Date(actualStartDate);
        pastDate.setDate(pastDate.getDate() - 1);
        const pastDateStr = pastDate.toISOString().split('T')[0];
        const pastEntry = rData.data.find((entry: any) => {
          const logDate = new Date(entry.stockLogDate).toISOString().split('T')[0];
          return logDate === pastDateStr;
        });
        this.openingStock = pastEntry && parseFloat(pastEntry.stockLogClosingStock) !== 0
          ? pastEntry.stockLogClosingStock
          : "-";
        let filtered = [];
        if (isSingleDateSearch) {
          filtered = rData.data.filter((element: any) => {
            const logDate = new Date(element.stockLogDate).toISOString().split('T')[0];
            return logDate === actualStartDateStr;
          });
        } else {
          filtered = rData.data.filter((element: any) => {
            const logDate = new Date(element.stockLogDate).toISOString().split('T')[0];
            return logDate >= actualStartDateStr && logDate <= endDate;
          });
        }
        if (filtered.length === 0) {
          this.appService.createToast("No data found for the selected date range.", "error");
        }
        const logMap = new Map(rData.data.map((log: { stockLogDate: any; }) => [log.stockLogDate, log]));
        this.stockLogList = filtered.map((log: { stockLogDate: string | number | Date; }) => {
          const onStockDate = "2025-05-12";
          const currentDate = new Date(log.stockLogDate);
          const prevDate = new Date(currentDate);
          prevDate.setDate(prevDate.getDate() - 1);
          const prevDateStr = prevDate.toISOString().split('T')[0];
          let prevLog: any;
          prevLog = logMap.get(prevDateStr);
          return {
            ...log,
            openingEntry: log.stockLogDate === onStockDate || !prevLog ? "-" : prevLog.stockLogClosingStock,
            openingLineItemQuantity: log.stockLogDate === onStockDate || !prevLog ? "-" : prevLog.stockLogClosingStockLineItemQuantity,
            openingTotalQuantity: log.stockLogDate === onStockDate || !prevLog ? "-" : prevLog.stockLogClosingTotalQuantity
          };
        });
        this.totalSales = this.stockLogList.reduce((sum: number, item: any) => {
          return sum + (parseFloat(item.stockLogTotalSales) || 0);
        }, 0);
        this.totalPurchase = this.stockLogList.reduce((sum: number, item: any) => {
          return sum + (parseFloat(item.stockLogTotalPurchase) || 0);
        }, 0);
        const lastEntry = this.stockLogList[this.stockLogList.length - 1];
        this.closingStock = lastEntry ? lastEntry.stockLogClosingStock : "-";
        this.itemsLoad = false;
      } else {
        this.itemsLoad = false;
      }
    });
  }
}