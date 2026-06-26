import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-data-report',
  templateUrl: './sales-data-report.component.html',
  styleUrls: ['./sales-data-report.component.css']
})
export class SalesDataReportComponent implements OnInit {

  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  brandId: string = '0';
  typeId: string = '0';
  unitId: string = '0';
  branchId: any;
  codeId: string = '0';
  totalSalesAmount = 0;
  totalSoldQuantity = 0;
  totalGP = 0;
  companyId: any;
  defaultDate: any
  companyList: any[] = [];
  branchList: any[] = [];
  salesMarginData: any = [];
  itemList: any[] = [];
  lockedList: any[] = [];
  brandList: any[] = [];
  itemsLoad: boolean = true;
  isAllExcelDownload: boolean = false;
  SaleDataCalendarform!: FormGroup;
  SaleDataCalendar: FlatpickrOptions;
  attributeForm: FormGroup | undefined;
  searchTerm: { [key: string]: string } = {};
  searchResults: { [key: string]: any[] } = {};
  sortField: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  userIsExport = 0;
  filteredSalesDataParams = {
    companyId: '',
    branchId: '',
    saleDataMode: 1,
    startDate: '',
    endDate: '',
    itemNumber: '',
    brand: null,
    type: null,
  };

  constructor(
    public fb: FormBuilder,
    public appService: AppService,
    private router: Router,
    public itemasterService: ItemMasterService,
    private service: PostAuthService,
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
    this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`;
    this.SaleDataCalendarform = this.fb.group({
      date3: [this.defaultDate],
    });
    this.SaleDataCalendar = {
      defaultDate: this.defaultDate,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(this.defaultDate, true);
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredSalesDataParams.companyId = this.selectedCompanyId;
      this.filteredSalesDataParams.branchId = this.selectedBranchId;
      this.companyId = this.selectedCompanyId;
      this.getLockedatributeList(this.companyId);
      this.onCompanyChange(this.companyId);
      this.searchSpares();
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
      this.filteredSalesDataParams.companyId = this.selectedCompanyId;
      this.companyId = this.selectedCompanyId;
      this.getLockedatributeList(this.companyId);
      this.onCompanyChange(this.companyId);
      this.searchSpares();
    } else {
      this.getAllCompanyList();
    }
  }

  ngOnInit(): void {
    this.getAllBrandList();
  }

  onCustomFieldValueChange(attributeId: any, value: any, index: number) {
    if (this.lockedList[index].attributeName == "Brand") {
      this.brandId = value ? value : 0;
    } else if (this.lockedList[index].attributeName == "Item Type") {
      this.typeId = value ? value : 0;
    } else if (this.lockedList[index].attributeName == "Unit") {
      this.unitId = value ? value : 0;
    } else {
      this.codeId = value ? value : 0;
    }
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredSalesDataParams['startDate'] = startDate;
      this.filteredSalesDataParams['endDate'] = endDate;
    } else if (startDate) {
      this.filteredSalesDataParams['startDate'] = startDate;
      this.filteredSalesDataParams['endDate'] = startDate;
    }
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredSalesDataParams.companyId = this.selectedCompanyId;
          this.filteredSalesDataParams.branchId = this.selectedBranchId;
          this.onCompanyChange(this.selectedCompanyId);
          this.getLockedatributeList(this.selectedCompanyId);
        } else {
          this.selectedCompanyId = this.companyList[0].companyId;
          this.filteredSalesDataParams.companyId = this.companyList[0].companyId;
          this.onCompanyChange(this.selectedCompanyId);
          this.getLockedatributeList(this.selectedCompanyId);
        }
        this.searchSpares();
      }
    });
  }

  onCompanyChange($event: any, search = false) {
    if ($event) {
      this.companyId = $event;
      this.service.sales_margin_list_by_companyId({ "companyId": this.companyId }).subscribe((rData: any) => {
        if (rData.status == "Success") {
          if (rData.data.length == 0) {
            Swal.fire({
              icon: 'warning',
              title: 'Margins are not yet created?',
              text: "This action will redirect the margin settings page. Do you want to proceed?",
              showCancelButton: true,
              confirmButtonText: 'OK',
              cancelButtonText: 'CANCEL',
              reverseButtons: true,
              padding: '2em',
              allowOutsideClick: false,
              customClass: {
                popup: 'sweet-alert-popup',
              },
            }).then((result) => {
              if (result.value) {
                this.router.navigate(['/access-module/settings/general-settings'], {
                });
              }
            });
          }
          this.salesMarginData = rData.data !== null ? rData.data : [];
          this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
            if (rData.status == "Success") {
              this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
              if (this.userRoleLevel == 5) {
                this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
                this.filteredSalesDataParams.branchId = this.selectedBranchId;
              } else {
                this.selectedBranchId = this.branchList[0].branchId;
                this.filteredSalesDataParams.branchId = this.branchList[0].branchId;
              }
            }
          });
        }
      });
    } else {
      this.companyId = '0';
      this.branchId = '0';
    }
  }

  getAllBrandList() {
    this.service.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data;
      }
    });
  }

  onBrandSelectionChange($event: any) {
    if ($event) this.brandId = $event;
    else this.brandId = '0';
    this.filteredSalesDataParams.brand = $event;
  }

  getLockedatributeList(companyId: any) {
    this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.lockedList = rdata.data;
        this.createAttributeForm(rdata.data);
        this.initializeSearchResults(rdata.data);
      }
    });
  }

  createAttributeForm(attributes: any[]) {
    const group: any = {};
    attributes.forEach(attribute => {
      group[attribute.attributeName] = new FormControl('');
    });
    this.attributeForm = new FormGroup(group);
  }

  initializeSearchResults(attributes: any[]) {
    attributes.forEach(attribute => {
      this.searchResults[attribute.attributeName] = attribute.attributeValueItems || [];
      this.searchTerm[attribute.attributeName] = '';
    });
  }

  searchSpares() {
    this.getAllPartsListByRange();
  }

  getAllPartsListByRange() {
    this.itemsLoad = true;
    this.service.getAllPartsListByRange(this.filteredSalesDataParams).subscribe((rData: any) => {
      if (rData.status === "Success") {
        this.itemsLoad = false;
        this.itemList = rData.data;
        this.calculateTotals();
      } else {
        this.itemsLoad = false;
      }
    });
  }

  get filteredItems() {
    if (!this.filteredSalesDataParams.itemNumber) return this.itemList;
    const search = this.filteredSalesDataParams.itemNumber.toLowerCase();
    return this.itemList.filter(item =>
      item.itemasterNumber?.toLowerCase().includes(search)
    );
  }

  get totalSalesNetAmount(): number {
    return this.itemList.reduce((sum, item) => sum + (item.totalSalesAmount || 0), 0);
  }

  get totalGPAmount(): number {
    return this.itemList.reduce((sum, item) => sum + (item.totalGP || 0), 0);
  }

  calculateTotals() {
    this.totalSalesAmount = this.itemList.reduce((acc, curr) => acc + (curr.totalSalesAmount || 0), 0);
    this.totalSoldQuantity = this.itemList.reduce((acc, curr) => acc + (curr.totalSoldQuantity || 0), 0);
    this.totalGP = this.itemList.reduce((acc, curr) => acc + (curr.totalGP || 0), 0);
  }

  sortData(field: string) {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.itemList.sort((a: any, b: any) => {
      let valueA: any;
      let valueB: any;
      switch (field) {
        case 'totalSalesPercentage':
          valueA = this.totalSalesAmount ? (a.totalSalesAmount / this.totalSalesAmount) * 100 : 0;
          valueB = this.totalSalesAmount ? (b.totalSalesAmount / this.totalSalesAmount) * 100 : 0;
          break;
        case 'totalGPPercentage':
          valueA = a.totalSalesAmount ? (a.totalGP / a.totalSalesAmount) * 100 : 0;
          valueB = b.totalSalesAmount ? (b.totalGP / b.totalSalesAmount) * 100 : 0;
          break;
        case 'unitName':
          valueA = a.itemasterUnitId?.unitName ?? '';
          valueB = b.itemasterUnitId?.unitName ?? '';
          break;
        case 'supplierNames':
          valueA = a.supplierNames ?? '';
          valueB = b.supplierNames ?? '';
          break;
        case 'itemasterName':
          valueA = a.itemasterName ?? '';
          valueB = b.itemasterName ?? '';
          break;
        default:
          valueA = a[field] ?? '';
          valueB = b[field] ?? '';
          break;
      }
      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return this.sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
      } else {
        return this.sortDirection === 'asc'
          ? valueA.toString().localeCompare(valueB.toString())
          : valueB.toString().localeCompare(valueA.toString());
      }
    });
  }

exportToExcel() {
    this.isAllExcelDownload = true;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sale Data Summary');
    let numericColumns: number[] = [];
    if (this.filteredSalesDataParams.saleDataMode == 1) {
      worksheet.columns = [
        { header: 'SI No', key: 'siNo', width: 20 },
        { header: 'Item Number/Item Code', key: 'itemasterNumber', width: 25 },
        { header: 'Item Name', key: 'itemasterName', width: 25 },
        { header: 'Brand', key: 'brandName', width: 30 },
        { header: 'Type', key: 'typeName', width: 30 },
        { header: 'Vendor', key: 'vendorName', width: 30 },
        { header: 'Unit', key: 'unitName', width: 30 },
        { header: 'Qty Sold', key: 'qtySold', width: 15 },
        { header: 'Avg Price', key: 'avgPrice', width: 15 },
        { header: 'Total Sale', key: 'totalSale', width: 15 },
        { header: 'Total GP', key: 'totalGP', width: 15 },
      ];
      numericColumns = [7, 8, 9, 10];
    } else if (this.filteredSalesDataParams.saleDataMode == 2) {
      worksheet.columns = [
        { header: 'SI No', key: 'siNo', width: 20 },
        { header: 'Brand', key: 'brandName', width: 30 },
        { header: 'Total Sale', key: 'totalSale', width: 15 },
        { header: 'Total GP', key: 'totalGP', width: 15 },
        { header: 'GP %', key: 'gpPercentage', width: 15 },
        { header: 'Sale %', key: 'salePercentage', width: 15 },
      ];
      numericColumns = [3, 4, 5, 6];
    } else if (this.filteredSalesDataParams.saleDataMode == 3) {
      worksheet.columns = [
        { header: 'SI No', key: 'siNo', width: 20 },
        { header: 'Type', key: 'typeName', width: 20 },
        { header: 'Total Sale', key: 'totalQtySale', width: 15 },
        { header: 'Sale %', key: 'salePercentage', width: 15 },
      ];
      numericColumns = [3, 4];
    } else if (this.filteredSalesDataParams.saleDataMode == 4) {
      worksheet.columns = [
        { header: 'SI No', key: 'siNo', width: 20 },
        { header: 'Brand', key: 'brandName', width: 20 },
        { header: 'Type', key: 'typeName', width: 20 },
        { header: 'Total Sale', key: 'totalSale', width: 15 },
        { header: 'Total GP', key: 'totalGP', width: 15 },
        { header: 'GP %', key: 'gpPercentage', width: 15 },
        { header: 'Sale %', key: 'salePercentage', width: 15 },
      ];
      numericColumns = [4, 5, 6, 7];
    } else if (this.filteredSalesDataParams.saleDataMode == 5) {
      worksheet.columns = [
        { header: 'SI No', key: 'siNo', width: 20 },
        { header: 'Item Number/Item Code', key: 'itemasterNumber', width: 25 },
        { header: 'Item Name', key: 'itemasterName', width: 25 },
        { header: 'Brand', key: 'brandName', width: 30 },
        { header: 'Type', key: 'typeName', width: 30 },
        { header: 'Vehicle Make', key: 'vehBrandName', width: 30 },
        { header: 'Unit', key: 'unitName', width: 30 },
        { header: 'Qty Sold', key: 'qtySold', width: 15 },
        { header: 'Avg Price', key: 'avgPrice', width: 15 },
        { header: 'Total Sale', key: 'totalSale', width: 15 },
        { header: 'Total GP', key: 'totalGP', width: 15 },
      ];
      numericColumns = [7, 8, 9, 10];
    }
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell, colIndex) => {
      cell.font = { bold: true };
      if (numericColumns.includes(colIndex)) {
        cell.alignment = { horizontal: 'right' };
      }
    });
    const totalQtySold = this.itemList.reduce((sum, row) => sum + (row.totalSoldQuantity || 0), 0);
    const totalQtySale = this.itemList.reduce((sum, row) => sum + (row.totalSoldQuantity || 0), 0);
    const totalSalesAmount = this.itemList.reduce((sum, row) => sum + (row.totalSalesAmount || 0), 0);
    const totalGPAmount = this.itemList.reduce((sum, row) => sum + (row.totalGP || 0), 0);
    this.itemList.forEach((row, index) => {
      const salePercentage =
        totalQtySold > 0 ? ((row.totalSoldQuantity / totalQtySold) * 100).toFixed(2) : '';
      const gpPercentage =
        row.totalSalesAmount > 0 ? ((row.totalGP / row.totalSalesAmount) * 100).toFixed(2) : '';
      worksheet.addRow({
        ...row,
        siNo: index + 1,
        itemasterNumber:
          [1, 5].includes(this.filteredSalesDataParams.saleDataMode)
            ? row.itemasterNumber : "",
        itemasterName:
          [1, 5].includes(this.filteredSalesDataParams.saleDataMode)
            ? row.itemasterName : "",
        brandName: this.filteredSalesDataParams.saleDataMode != 3 ? row.brandName : "",
        typeName: this.filteredSalesDataParams.saleDataMode != 2 ? row.typeName : "",
        unitName: this.filteredSalesDataParams.saleDataMode == 1 ? row.itemasterUnitId.unitName : "",
        vendorName: row.supplierNames,
        qtySold: (row.totalSoldQuantity || 0).toFixed(2),
        avgPrice: row.itemasterAverageprice,
        totalSale: (row.totalSalesAmount || 0).toFixed(2),
        totalQtySale: (row.totalSoldQuantity || 0).toFixed(2),
        totalGP: (row.totalGP || 0).toFixed(2),
        salePercentage,
        gpPercentage,
      });
    });
    let totalRow: any = { siNo: '', itemasterNumber: 'Total' };
    if (this.filteredSalesDataParams.saleDataMode == 1) {
      totalRow.totalSale = totalSalesAmount.toFixed(2);
      totalRow.totalGP = totalGPAmount.toFixed(2);
    } else if (this.filteredSalesDataParams.saleDataMode == 2) {
      totalRow.totalSale = totalSalesAmount.toFixed(2);
      totalRow.totalGP = totalGPAmount.toFixed(2);
    } else if (this.filteredSalesDataParams.saleDataMode == 3) {
      totalRow.typeName = 'Total';
      totalRow.totalQtySale = totalQtySale.toFixed(2);
    } else if (this.filteredSalesDataParams.saleDataMode == 4) {
      totalRow.totalSale = totalSalesAmount.toFixed(2);
      totalRow.totalGP = totalGPAmount.toFixed(2);
    }
    worksheet.addRow(totalRow);
    const lastRow = worksheet.lastRow;
    if (lastRow) {
      lastRow.eachCell((cell, colIndex) => {
        cell.font = { bold: true };
        if (numericColumns.includes(colIndex)) {
          cell.alignment = { horizontal: 'right' };
        }
      });
    }
    workbook.xlsx.writeBuffer().then((data) => {
      this.isAllExcelDownload = false;
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, 'sale_data_report.xlsx');
    });
  }
}
