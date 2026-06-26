import { Component } from '@angular/core';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import * as saveAs from 'file-saver';
@Component({
  selector: 'app-purchase-transactions',
  templateUrl: './purchase-transactions.component.html',
  styleUrls: ['./purchase-transactions.component.css']
})
export class PurchaseTransactionsComponent {

   companyList: any;
    branchList: any;
    isLoading: boolean = true;
    cumulativeData: any[] = [];
    monthlyTotal: any;
    cumulativeSums: any;
    lastMonth: string = "";
    userRoleLevel: number = 1;
    selectedCompanyId: number = 0;
    selectedBranchId: string = '0';
  
    filterParams: any = {
      companyId: '',
      branchId: '',
      transactionType: '',
      transactionViewType: '0',
      zerOutstanding: false
    };
  
    totalValues: any = {
      'grandTotalSales': 0.0,
      'grandTotalPending': 0.0,
    }
  
    constructor(
      private service: PostAuthService,
      public appService: AppService) {
      const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
      this.userRoleLevel = userRole.roleLevelFlag;
    }
  
    ngOnInit(): void {
      this.service.get_organization_details().subscribe((rData) => {
        if (rData.status != "success") {
          this.companyList = rData.data.organisationCompanys;
          if (this.userRoleLevel == 5) {
            this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filterParams.companyId = this.selectedCompanyId;
            this.filterParams.branchId = this.selectedBranchId;
            let company = this.companyList.filter((item: { companyId: number; }) => item.companyId == Number(this.selectedCompanyId));
            this.onCompanyChange(company[0]);
            const result = this.getPreviousYearMonthLastDate();
            this.lastMonth = `Till ${result.month}`;
          } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.selectedCompanyId = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
            this.filterParams.companyId = this.selectedCompanyId;
            let company = this.companyList.filter((item: { companyId: number; }) => item.companyId == Number(this.selectedCompanyId));
            if (company) {
              this.onCompanyChange(company[0]);
            }
            const result = this.getPreviousYearMonthLastDate();
            this.lastMonth = `Till ${result.month}`;
          } else {
            this.filterParams.companyId = this.companyList[0].companyId;
            this.onCompanyChange(this.companyList[0]);
            const result = this.getPreviousYearMonthLastDate();
            this.lastMonth = `Till ${result.month}`;
          }
        } else {
          this.isLoading = false;
        }
      });
    }
  
    onCompanyChange(data: any) {
      this.branchList = [
        { branchId: 0, branchName: 'All Branches' },
        ...data.companyBranches
      ];
      if (this.userRoleLevel == 5) {
        let branch = this.branchList.filter((item: { branchId: number; }) => item.branchId == Number(this.selectedBranchId));
        this.onBranchChange(branch);
      } else {
        this.filterParams.branchId = 0;
        this.onBranchChange(this.branchList[0]);
      }
    }
  
    onBranchChange(data: any) {
      this.getFilteredTransactionReport();
    }
  
    getFilteredTransactionReport() {
      this.isLoading = true;
      
      this.service.getPurchaseFilteredTransactionReport(this.filterParams).subscribe((rData: any) => {
        if (rData.status !== "Success") {
          this.appService.createToast('Customer Details Not Found', 'error');
          this.isLoading = false;
          return;
        }
        this.cumulativeData = rData.data.customerSummary || [];
        this.totalValues.grandTotalSales = 0.0;
        this.totalValues.grandTotalPending = 0.0;
        const companyData = rData.data.companySalesData;
        const companyDataKeys = Object.keys(companyData)
          .filter(key => key !== 'oldPurchase')
          .sort().reverse();
        const lastIndex = companyDataKeys.length - 1;
        const getMonthValue = (index: number): number =>
          companyDataKeys[lastIndex - index] ? Number(companyData[companyDataKeys[lastIndex - index]]) || 0 : 0;
        this.monthlyTotal = {
          "oldTotal": companyData.oldPurchase,
          "zeroMonth": getMonthValue(0),
          "oneMonth": getMonthValue(1),
          "twoMonth": getMonthValue(2),
          "threeMonth": getMonthValue(3),
          "fourMonth": getMonthValue(4),
          "fiveMonth": getMonthValue(5),
          "sixMonth": getMonthValue(6),
          "sevenMonth": getMonthValue(7),
          "eightMonth": getMonthValue(8),
          "nineMonth": getMonthValue(9),
          "tenMonth": getMonthValue(10),
          "elevenMonth": getMonthValue(11),
          "twelveMonth": getMonthValue(12),
        };
        this.cumulativeSums = {
          "zeroMonth": 0,
          "oneMonth": 0,
          "twoMonth": 0,
          "threeMonth": 0,
          "fourMonth": 0,
          "fiveMonth": 0,
          "sixMonth": 0,
          "sevenMonth": 0,
          "eightMonth": 0,
          "nineMonth": 0,
          "tenMonth": 0,
          "elevenMonth": 0,
          "twelveMonth": 0,
          "oldTotal": 0
        };
        this.cumulativeData.forEach(element => {
          const salesDataKeys = Object.keys(element.salesData)
            .filter(key => key !== "oldTotal").sort();
          const lastIndex = salesDataKeys.length - 1;
          const getMonthValue = (index: number): number =>
            salesDataKeys[lastIndex - index] ? Number(element.salesData[salesDataKeys[lastIndex - index]]) || 0 : 0;
          this.cumulativeSums.oldTotal += element.salesData.oldTotal;
          this.cumulativeSums.zeroMonth += getMonthValue(0);
          this.cumulativeSums.oneMonth += getMonthValue(1);
          this.cumulativeSums.twoMonth += getMonthValue(2);
          this.cumulativeSums.threeMonth += getMonthValue(3);
          this.cumulativeSums.fourMonth += getMonthValue(4);
          this.cumulativeSums.fiveMonth += getMonthValue(5);
          this.cumulativeSums.sixMonth += getMonthValue(6);
          this.cumulativeSums.sevenMonth += getMonthValue(7);
          this.cumulativeSums.eightMonth += getMonthValue(8);
          this.cumulativeSums.nineMonth += getMonthValue(9);
          this.cumulativeSums.tenMonth += getMonthValue(10);
          this.cumulativeSums.elevenMonth += getMonthValue(11);
          this.cumulativeSums.twelveMonth += getMonthValue(12);
          element.totalPending = Object.values(element.salesData).reduce((sum: number, value: unknown) => sum + (Number(value) || 0), 0);
          this.totalValues.grandTotalPending += element.totalPending;
          const lastIndex2 = salesDataKeys.length - 1;
          const getMonthValue2 = (index: number): number =>
            salesDataKeys[lastIndex2 - index] ? Number(element.salesData[salesDataKeys[lastIndex2 - index]]) || 0 : 0;
          element.zeroMonth = getMonthValue2(0);
          element.oneMonth = getMonthValue2(1);
          element.twoMonth = getMonthValue2(2);
          element.threeMonth = getMonthValue2(3);
          element.fourMonth = getMonthValue2(4);
          element.fiveMonth = getMonthValue2(5);
          element.sixMonth = getMonthValue2(6);
          element.sevenMonth = getMonthValue2(7);
          element.eightMonth = getMonthValue2(8);
          element.nineMonth = getMonthValue2(9);
          element.tenMonth = getMonthValue2(10);
          element.elevenMonth = getMonthValue2(11);
          element.twelveMonth = getMonthValue2(12);
        });
        this.cumulativeData.sort((a, b) => a.customerName.localeCompare(b.customerName));
        if (!this.filterParams.zerOutstanding) {
          this.cumulativeData = this.cumulativeData.filter(customer =>
            customer.totalPending != 0
          );
          
        }
        this.isLoading = false;
      });
    }
  
    getPreviousYearMonthLastDate(): { month: string; lastDate: number } {
      const currentDate = new Date();
      const previousYearMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 13, 1);
      const month = previousYearMonth.toLocaleString('default', { month: 'short' });
      const year = previousYearMonth.getFullYear().toString().slice(-2);
      const lastDate = new Date(previousYearMonth.getFullYear(), previousYearMonth.getMonth() + 1, 0).getDate();
      return { month: `${month} ${year}`, lastDate };
    }
  
    copyToClipboard(customerName: string) {
      navigator.clipboard.writeText(customerName).then(() => {
        this.appService.createToast('Copied to clipboard', 'success');
      }).catch(err => {
        this.appService.createToast('Cant copy', 'error');
      });
    }
  
    exportToExcel() {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Cumulative Summary');
      const transactionViewType = this.filterParams.transactionViewType;
      const zerOutstanding = this.filterParams.zerOutstanding;
      let filteredData = [...this.cumulativeData];
      if (!zerOutstanding) {
        filteredData = filteredData.filter(customer => customer.totalPending > 0);
      }
      const today = new Date();
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();
      const months: string[] = [];
      let tempDate = new Date(currentYear, currentMonth - 13, 1);
      while (months.length < 14) {
        let monthYear = tempDate.toLocaleString('default', { month: 'short' }) + " " + tempDate.getFullYear().toString().slice(-2);
        if (months.length === 0) {
          monthYear = "Till " + monthYear;
        }
        months.push(monthYear);
        tempDate.setMonth(tempDate.getMonth() + 1);
      }
      const headerRow = worksheet.addRow(['Customer Name', ...months, 'TOTAL']);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      });
      let totalSalesOverall = 0;
      let totalOutstanding = 0;
      const allTotalSales: number[] = [];
      filteredData.forEach(element => {
        const rowData = [element.customerName];
        let totalSales = 0;
        months.forEach((month, index) => {
          let sales = 0;
          if (index === 0) {
            sales = element.salesData.oldTotal || 0;
          } else {
            const salesDataKeys = Object.keys(element.salesData).filter(key => key !== 'oldTotal').sort();
            if (salesDataKeys[index - 1]) {
              sales = element.salesData[salesDataKeys[index - 1]] || 0;
            }
          }
          totalSales += sales;
          rowData.push(sales.toFixed(2));
        });
        rowData.push(totalSales.toFixed(2));
        allTotalSales.push(totalSales);
        totalSalesOverall += totalSales;
        totalOutstanding += element.totalPending || 0;
        const row = worksheet.addRow(rowData);
        row.getCell(1).alignment = { wrapText: true, vertical: 'middle' };
        row.eachCell((cell, colNumber) => {
          if (colNumber !== 1) {
            cell.alignment = { horizontal: 'center' };
          }
        });
      });
      if (transactionViewType == 1) {
        const eachMonthTotalRow = ['Outstanding'];
        const monthTotals: number[] = [];
        months.forEach((month, index) => {
          let sum = 0;
          this.cumulativeData.forEach(element => {
            if (index === 0) {
              sum += element.salesData.oldTotal || 0;
            } else {
              const salesDataKeys = Object.keys(element.salesData).filter(key => key !== 'oldTotal').sort();
              if (salesDataKeys[index - 1]) {
                sum += element.salesData[salesDataKeys[index - 1]] || 0;
              }
            }
          });
          eachMonthTotalRow.push(sum.toFixed(2));
          monthTotals.push(sum);
        });
        const totalSalesFrom15 = allTotalSales.reduce((a, b) => a + b, 0);
        eachMonthTotalRow.push(totalSalesFrom15.toFixed(2));
        const eachMonthTotalRowInstance = worksheet.addRow(eachMonthTotalRow);
        eachMonthTotalRowInstance.getCell(1).font = { bold: true };
        eachMonthTotalRowInstance.eachCell((cell, colNumber) => {
          if (colNumber !== 1) {
            cell.font = { bold: true };
            cell.alignment = { horizontal: 'center' };
          }
        });
        const totalOutstandingRow = ['Total Outstanding'];
        let cumulativeSum = 0;
        let outstandingTotals: number[] = [];
        months.forEach((month, index) => {
          let sum = 0;
          this.cumulativeData.forEach(element => {
            if (index === 0) {
              sum += element.salesData.oldTotal || 0;
            } else {
              const salesDataKeys = Object.keys(element.salesData).filter(key => key !== 'oldTotal').sort();
              if (salesDataKeys[index - 1]) {
                sum += element.salesData[salesDataKeys[index - 1]] || 0;
              }
            }
          });
          cumulativeSum += sum;
          totalOutstandingRow.push(cumulativeSum.toFixed(2));
          outstandingTotals.push(cumulativeSum);
        });
        totalOutstandingRow.push(totalSalesFrom15.toFixed(2));
        const totalOutstandingRowInstance = worksheet.addRow(totalOutstandingRow);
        totalOutstandingRowInstance.getCell(1).font = { bold: true };
        totalOutstandingRowInstance.eachCell((cell, colNumber) => {
          if (colNumber !== 1) {
            cell.font = { bold: true };
            cell.alignment = { horizontal: 'center' };
          }
        });
      }
      const monthlyTotalRow = ['Total Sales ',
        this.monthlyTotal.oldTotal.toFixed(2),
        this.monthlyTotal.zeroMonth.toFixed(2),
        this.monthlyTotal.oneMonth.toFixed(2),
        this.monthlyTotal.twoMonth.toFixed(2),
        this.monthlyTotal.threeMonth.toFixed(2),
        this.monthlyTotal.fourMonth.toFixed(2),
        this.monthlyTotal.fiveMonth.toFixed(2),
        this.monthlyTotal.sixMonth.toFixed(2),
        this.monthlyTotal.sevenMonth.toFixed(2),
        this.monthlyTotal.eightMonth.toFixed(2),
        this.monthlyTotal.nineMonth.toFixed(2),
        this.monthlyTotal.tenMonth.toFixed(2),
        this.monthlyTotal.elevenMonth.toFixed(2),
        this.monthlyTotal.twelveMonth.toFixed(2),
        totalSalesOverall.toFixed(2)
      ];
      const monthlyTotalRowInstance = worksheet.addRow(monthlyTotalRow);
      monthlyTotalRowInstance.getCell(1).font = { bold: true };
      monthlyTotalRowInstance.eachCell((cell, colNumber) => {
        if (colNumber !== 1) {
          cell.font = { bold: true };
          cell.alignment = { horizontal: 'center' };
        }
      });
      if (transactionViewType == 1) {
        const collectionPercentRow = ['Collection %'];
        collectionPercentRow.push(
          this.monthlyTotal.oldTotal === 0 ? '' : (((this.monthlyTotal.oldTotal - this.cumulativeSums.oldTotal) / this.monthlyTotal.oldTotal) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.zeroMonth === 0 ? '' : (((this.monthlyTotal.zeroMonth - this.cumulativeSums.twelveMonth) / this.monthlyTotal.zeroMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.oneMonth === 0 ? '' : (((this.monthlyTotal.oneMonth - this.cumulativeSums.elevenMonth) / this.monthlyTotal.oneMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.twoMonth === 0 ? '' : (((this.monthlyTotal.twoMonth - this.cumulativeSums.tenMonth) / this.monthlyTotal.twoMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.threeMonth === 0 ? '' : (((this.monthlyTotal.threeMonth - this.cumulativeSums.nineMonth) / this.monthlyTotal.threeMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.fourMonth === 0 ? '' : (((this.monthlyTotal.fourMonth - this.cumulativeSums.nineMonth) / this.monthlyTotal.fourMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.fiveMonth === 0 ? '' : (((this.monthlyTotal.fiveMonth - this.cumulativeSums.sevenMonth) / this.monthlyTotal.fiveMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.sixMonth === 0 ? '' : (((this.monthlyTotal.sixMonth - this.cumulativeSums.sixMonth) / this.monthlyTotal.sixMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.sevenMonth === 0 ? '' : (((this.monthlyTotal.sevenMonth - this.cumulativeSums.fiveMonth) / this.monthlyTotal.sevenMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.eightMonth === 0 ? '' : (((this.monthlyTotal.eightMonth - this.cumulativeSums.fourMonth) / this.monthlyTotal.eightMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.nineMonth === 0 ? '' : (((this.monthlyTotal.nineMonth - this.cumulativeSums.threeMonth) / this.monthlyTotal.nineMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.tenMonth === 0 ? '' : (((this.monthlyTotal.tenMonth - this.cumulativeSums.twoMonth) / this.monthlyTotal.tenMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.elevenMonth === 0 ? '' : (((this.monthlyTotal.elevenMonth - this.cumulativeSums.oneMonth) / this.monthlyTotal.elevenMonth) * 100).toFixed(2) + '%'
        );
        collectionPercentRow.push(
          this.monthlyTotal.twelveMonth === 0 ? '' : (((this.monthlyTotal.twelveMonth - this.cumulativeSums.zeroMonth) / this.monthlyTotal.twelveMonth) * 100).toFixed(2) + '%'
        );
        const collectionPercentRowInstance = worksheet.addRow(collectionPercentRow);
        collectionPercentRowInstance.getCell(1).font = { bold: true };
        collectionPercentRowInstance.eachCell((cell, colNumber) => {
          if (colNumber !== 1) {
            cell.font = { bold: true };
            cell.alignment = { horizontal: 'center' };
          }
        });
      }
      worksheet.getColumn(1).width = 30;
      worksheet.getColumn(1).alignment = { wrapText: true };
      worksheet.columns.forEach((column, index) => {
        if (index !== 0) column.width = 15;
      });
      worksheet.eachRow((row, rowNumber) => {
        row.eachCell((cell, colNumber) => {
          if (rowNumber > 2 && colNumber !== 1) {
            cell.alignment = { horizontal: 'center' };
          }
        });
      });
      workbook.xlsx.writeBuffer().then((data) => {
        const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, 'sale_analytics_report.xlsx');
      });
    }

}
