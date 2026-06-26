import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import * as saveAs from 'file-saver';

@Component({
  selector: 'app-credit-outstanding',
  templateUrl: './credit-outstanding.component.html',
  styleUrls: ['./credit-outstanding.component.css']
})
export class CreditOutstandingComponent {

  defaultDate: any
  creditoutCalendarform!: FormGroup;
  creditoutCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  companyList: any;
  itemsLoad: boolean = true;
  custoutstandingList: any[] = [];
  og_custoutstandingList: any[] = [];
  totalOutstanding = 0;
  isPrint: boolean = false;
  selectedCompanyId: string = '0';
  pageSize = 10;
  currentPage = 0;
  totalPages = 0;

  creditoutParams = {
    companyId: 1,
    StartDate: '',
    EndDate: '',
    filterType: '1',
    page: 0,
    size: 10
  };

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.creditoutCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.creditoutParams.companyId = Number(this.selectedCompanyId);
      this.getAllcustomerOutstandingList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId,
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.creditoutParams.companyId = Number(this.selectedCompanyId);
      this.getAllcustomerOutstandingList();
    } else {
      this.getAllcustomerOutstandingList();
    }
    this.creditoutCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
  }

  ngOnInit() {
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.creditoutParams['StartDate'] = startDate;
      this.creditoutParams['EndDate'] = endDate;
    } else if (startDate) {
      this.creditoutParams['StartDate'] = startDate;
      this.creditoutParams['EndDate'] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.creditoutParams.companyId = rData.data[0].companyId;
      }
    });
  }

  onPageSizeChange() {
    this.currentPage = 0;
    this.getAllcustomerOutstandingList();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.getAllcustomerOutstandingList();
    }
  }

  getAllcustomerOutstandingList() {
    this.creditoutParams.page = this.currentPage;
    this.creditoutParams.size = this.pageSize;
    this.service.getCustomerCreditOutstanding(this.creditoutParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.custoutstandingList = rData.data.content;
        this.og_custoutstandingList = rData.data.content;
        this.totalOutstanding = 0;
        rData.data.content.map((eachData: any) => {
          this.totalOutstanding += eachData.totaloutStanding;
        });
        this.totalPages = rData.data.totalPages;
        this.currentPage = rData.data.number;
        this.itemsLoad = false;
        this.FilterList(1);
      }
    });
  }

  printView(): void {
    this.isPrint = true;
    const requestBody = {
      companyId: this.creditoutParams.companyId,
      StartDate: this.creditoutParams['StartDate'],
      EndDate: this.creditoutParams['EndDate'],
    };
    this.service.creditOutstandingPrint(requestBody).subscribe((response: any) => {
      this.isPrint = false;
      const blob = response.body || response;
      const startDate = this.formatDate(this.creditoutParams['StartDate']);
      const endDate = this.formatDate(this.creditoutParams['EndDate']);
      const fileName = `Credit-Outstanding-${startDate}-${endDate}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isPrint = false;
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
      }
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  };

  exportToExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Credit Outstanding');
    const startDate = this.creditoutParams['StartDate'];
    const endDate = this.creditoutParams['EndDate'];
    const formattedStartDate = startDate
      ? new Date(startDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    const formattedEndDate = endDate
      ? new Date(endDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : '';
    worksheet.getCell('B1').value = 'Start Date';
    worksheet.getCell('C1').value = formattedStartDate;
    worksheet.getCell('B2').value = 'End Date';
    worksheet.getCell('C2').value = formattedEndDate;
    worksheet.getCell('B1').alignment = { horizontal: 'right' };
    worksheet.getCell('B2').alignment = { horizontal: 'right' };
    worksheet.getCell('C1').alignment = { horizontal: 'right' };
    worksheet.getCell('C2').alignment = { horizontal: 'right' };
    worksheet.getRow(3).values = ['CUSTOMER CODE', 'CUSTOMER NAME', 'TOTAL OUTSTANDING'];
    worksheet.columns = [
      { key: 'customerCode', width: 35 },
      { key: 'customerName', width: 45 },
      { key: 'totalOutstanding', width: 35 },
    ];
    const headerRow = worksheet.getRow(3);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.alignment = { horizontal: 'center' };
    });
    let totalOutstanding = 0;
    let currentRowIndex = 4;
    this.custoutstandingList.forEach(row => {
      const newRow = worksheet.getRow(currentRowIndex++);
      newRow.values = [row.customerId, row.customerName, row.totaloutStanding];
      newRow.eachCell(cell => {
        cell.alignment = { horizontal: 'center' };
      });
      totalOutstanding += Number(row.totaloutStanding || 0);
    });
    const totalRow = worksheet.getRow(currentRowIndex);
    worksheet.mergeCells(`A${currentRowIndex}:B${currentRowIndex}`);
    totalRow.getCell(1).value = 'TOTAL';
    totalRow.getCell(1).alignment = { horizontal: 'right' };
    totalRow.getCell(1).font = { bold: true };
    totalRow.getCell(3).value = totalOutstanding.toFixed(2);
    totalRow.getCell(3).alignment = { horizontal: 'center' };
    totalRow.getCell(3).font = { bold: true };
    totalRow.commit();
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob, 'credit_outstanding_report.xlsx');
    });
  }

  FilterList(event: any) {
    if (!this.og_custoutstandingList.length) {
      this.og_custoutstandingList = [...this.custoutstandingList];
    }
    if (event === '1') {
      this.custoutstandingList = this.og_custoutstandingList.filter(item => item.totaloutStanding != 0);
    } else if (event === '0') {
      this.custoutstandingList = [...this.og_custoutstandingList];
    }
  }
}
