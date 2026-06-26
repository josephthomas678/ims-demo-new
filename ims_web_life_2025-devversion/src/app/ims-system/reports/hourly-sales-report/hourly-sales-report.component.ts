import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { formatDate } from '@fullcalendar/core';
import { th } from 'date-fns/locale';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-hourly-sales-report',
  templateUrl: './hourly-sales-report.component.html',
  styleUrls: ['./hourly-sales-report.component.css']
})
export class HourlySalesReportComponent implements OnInit {

  filterParams: any = { startDate: null, endDate: null, companyId: null, branchId: null, userId: null, interval: '2', type: '1' };
  branchList: any;
  salesmanList: any[] = [];
  hSCalendarForm!: FormGroup;
  hSCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  isLoading: boolean = false;
  timeSlots: any[] = [
    '12-2 AM', '2-4 AM', '4-6 AM', '6-8 AM', '8-10 AM', '10-12 PM',
    '12-2 PM', '2-4 PM', '4-6 PM', '6-8 PM', '8-10 PM', '10-12 AM'
  ];
  hourlySalesData: any[] = [];
  totalSummary = { totalInvoiceCount: 0, totalAmount: 0 };
  timeSlotSummary: any[] = [];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService
  ) {
    const today = new Date();
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    const defaultDate = `${formatDate(today)} to ${formatDate(today)}`;
    this.hSCalendarForm = this.fb.group({
      date3: [defaultDate],
    });
    this.hSCalendar = {
      defaultDate: defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
      maxDate: new Date(),
    };
    this.DateFilter(defaultDate, true);

    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.filterParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filterParams.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.onCompanyChange(this.filterParams.companyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.filterParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filterParams.branchId = '0';
      this.onCompanyChange(this.filterParams.companyId);
    }
  }
  ngOnInit(): void {
    this.getDatasForPurchase();
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filterParams['startDate'] = startDate;
      this.filterParams['endDate'] = endDate;
    } else if (startDate) {
      this.filterParams['startDate'] = startDate;
      this.filterParams['endDate'] = startDate;
    }
  }

  onCompanyChange(companyID: any) {
    this.filterParams.branchId = '0';
    this.branchList = [];
    this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
      if (rData.status == 'Success' && rData.data?.length > 0) {
        this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
        if (this.userRoleLevel === 5) {
          this.filterParams.branchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
        } else {
          this.filterParams.branchId = this.branchList[0].branchId;
        }
        this.getHourlySalesData();
      } else {
        this.branchList = [];
      }
    });
  }


  getDatasForPurchase() {
    this.service.getDatasForPurchase({ company_id: -1 }).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.salesmanList = rData.data.userList;
      }
    });
  }

  getHourlySalesData() {
    this.isLoading = true;
    this.hourlySalesData = [];
    this.totalSummary = { totalInvoiceCount: 0, totalAmount: 0 };
    this.timeSlotSummary = [];
    this.service.getHourlyCompanySalesData(this.filterParams).subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.hourlySalesData = rData.data.map((user: any) => {
          // calculate totals per user
          const totalInvoiceCount = user.timeSlots.reduce((sum: number, slot: any) => sum + slot.invoiceCount, 0);
          const totalAmount = user.timeSlots.reduce((sum: number, slot: any) => sum + slot.totalAmount, 0);

          return {
            ...user,
            totalInvoiceCount,
            totalAmount
          };
        });

        // calculate grand total across all users
        this.totalSummary = this.hourlySalesData.reduce(
          (acc: any, user: any) => {
            acc.totalInvoiceCount += user.totalInvoiceCount;
            acc.totalAmount += user.totalAmount;
            return acc;
          },
          { totalInvoiceCount: 0, totalAmount: 0 }
        );
        const timeSlotMap: any = {};

        this.hourlySalesData.forEach((user: any) => {
          user.timeSlots.forEach((slot: any) => {
            if (!timeSlotMap[slot.timeSlot]) {
              timeSlotMap[slot.timeSlot] = {
                timeSlot: slot.timeSlot,
                invoiceCount: 0,
                totalAmount: 0
              };
            }
            timeSlotMap[slot.timeSlot].invoiceCount += slot.invoiceCount;
            timeSlotMap[slot.timeSlot].totalAmount += slot.totalAmount;
          });
        });

        // convert map back to array (sorted by time slot order)
        this.timeSlotSummary = Object.values(timeSlotMap);
        this.isLoading = false;
      } else {
        this.hourlySalesData = [];
        this.totalSummary = { totalInvoiceCount: 0, totalAmount: 0 };
        this.timeSlotSummary = [];
        this.isLoading = false;
      }
    });
  }

  changeInterval() {
    if (this.filterParams.interval === '1') {
      this.timeSlots = [
        '12-1 AM', '1-2 AM', '2-3 AM', '3-4 AM', '4-5 AM', '5-6 AM', '6-7 AM', '7-8 AM', '8-9 AM', '9-10 AM', '10-11 AM', '11-12 PM',
        '12-1 PM', '1-2 PM', '2-3 PM', '3-4 PM', '4-5 PM', '5-6 PM', '6-7 PM', '7-8 PM', '8-9 PM', '9-10 PM', '10-11 PM', '11-12 AM'
      ];
    } else if (this.filterParams.interval === '2') {
      this.timeSlots = [
        '12-2 AM', '2-4 AM', '4-6 AM', '6-8 AM', '8-10 AM', '10-12 PM',
        '12-2 PM', '2-4 PM', '4-6 PM', '6-8 PM', '8-10 PM', '10-12 AM'
      ];
    }
    this.getHourlySalesData();
  }
}
