import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-supplier-outstanding',
  templateUrl: './supplier-outstanding.component.html',
  styleUrls: ['./supplier-outstanding.component.css']
})

export class SupplierOutstandingComponent {

  defaultDate: any
  creditoutCalendarform!: FormGroup;
  creditoutCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  companyList: any;
  itemsLoad: boolean = true;
  debitoutstandingList: any[] = [];
  totalOutstanding = 0;
  isPrintLoading = false;
  selectedCompanyId: string = '0';
  pageSize = 10;
  currentPage = 0;
  totalPages = 0;
  userIsExport = 0;
  
  creditOutParams = {
    'companyId': 1,
    'StartDate': '',
    'EndDate': '',
    'page': 1,
    'size': 10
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
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.creditOutParams.companyId = Number(this.selectedCompanyId);
      this.getSupplierOutstandingList();
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId,
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.creditOutParams.companyId = Number(this.selectedCompanyId);
      this.getSupplierOutstandingList();
    } else {
      this.getSupplierOutstandingList();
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
    // this.getAllCompanyList();
    this.getSupplierOutstandingList();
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
      this.creditOutParams['StartDate'] = startDate;
      this.creditOutParams['EndDate'] = endDate;
    } else if (startDate) {
      this.creditOutParams['StartDate'] = startDate;
      this.creditOutParams['EndDate'] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.creditOutParams.companyId = rData.data[0].companyId;
      }
    });
  }

  onPageSizeChange() {
    this.currentPage = 0;
    this.getSupplierOutstandingList();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.getSupplierOutstandingList();
    }
  }

  getSupplierOutstandingList() {
    this.creditOutParams.page = this.currentPage;
    this.creditOutParams.size = this.pageSize;
    this.service.getSupplierCreditOutstanding(this.creditOutParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.debitoutstandingList = rData.data.content;
        this.totalOutstanding = 0;
        rData.data.content.map((eachData: any) => {
          this.totalOutstanding += eachData.totalOutstanding;
        });
        this.totalPages = rData.data.totalPages;
        this.currentPage = rData.data.number;
        this.itemsLoad = false;
      }
    });
  }

  printView(): void {
    this.isPrintLoading = true;
    const requestBody = {
      companyId: this.creditOutParams.companyId,
      StartDate: this.creditOutParams['StartDate'],
      EndDate: this.creditOutParams['EndDate'],
    };
    this.service.vendorOutstandingPrint(requestBody).subscribe((response: any) => {
      this.isPrintLoading = false;
      const blob = response.body || response;
      const startDate = this.formatDate(this.creditOutParams['StartDate']);
      const endDate = this.formatDate(this.creditOutParams['EndDate']);
      const fileName = `Vendor-Outstanding-${startDate}-${endDate}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isPrintLoading = false;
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
    const worksheet = workbook.addWorksheet('Purchase Order Settlement');
    worksheet.columns = [
      { header: 'Vendor Name', key: 'vendorName', width: 40 },
      { header: 'Total Outstanding', key: 'totalOutstanding', width: 20 },
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colIndex) => {
      cell.font = { bold: true };
      if (colIndex === 2) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    let totalOutstandingSum = 0;
    this.debitoutstandingList.forEach(row => {
      totalOutstandingSum += Number(row.totalOutstanding) || 0;
      worksheet.addRow({
        vendorName: row.supplierName,
        totalOutstanding: row.totalOutstanding,
      });
    });
    worksheet.addRow({});
    const footerRow = worksheet.addRow({
      vendorName: 'Total',
      totalOutstanding: totalOutstandingSum.toFixed(2),
    });
    footerRow.font = { bold: true };
    footerRow.getCell('B').alignment = { horizontal: 'right' };
    workbook.xlsx.writeBuffer().then((data) => {
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, 'vendor_outstanding.xlsx');
    });
  }
}
