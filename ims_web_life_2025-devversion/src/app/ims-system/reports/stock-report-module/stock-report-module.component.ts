import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Store } from '@ngrx/store';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { ItemMasterService } from 'src/app/service/item-master.service';

@Component({
  selector: 'app-stock-report-module',
  templateUrl: './stock-report-module.component.html',
  styleUrls: ['./stock-report-module.component.css']
})
export class StockReportModuleComponent implements OnInit {

  companyList: any;
  companyId: any;
  branchList: any;
  branchId: any;
  userRoleLevel: number = 1;
  maxDate!: string;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  itemsLoad: boolean = false;
  stockList: any[] = [];
  pageSize = 50;
  currentPage = 0;
  totalPages = 0;
  searchStockItem: string = '';
  searchStockItemName: string = '';
  filteredStockList: any[] = [];
  ExcelfilteredStockList: any[] = [];
  binlocationList: any = [];
  isAllExcelDownload: boolean = false;
  brandList: any[] = [];
  vehbrandList: any[] = [];
  brandId: string = '0';
  typeId: string = '0';
  unitId: string = '0';
  codeId: string = '0';
  searchTerm: { [key: string]: string } = {};
  attributeForm: FormGroup | undefined;
  searchResults: { [key: string]: any[] } = {};
  lockedList: any[] = [];
userIsExport = 0;
  filteredParams = {
    'page': 0,
    'size': 50,
    'companyId': '',
    'branchId': '',
    'brandId': '',
    'vehbrandId': '',
    'typeId': '',  
    'includeZeroStock': false,
    'binloc':null
  }

  constructor(
    public storeData: Store<any>,
    private service: PostAuthService,
    public fb: FormBuilder,
    public itemasterService: ItemMasterService,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
     this.userIsExport = Number(localStorage.getItem('userIsExport')) ||0;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.filteredParams.companyId = this.selectedCompanyId;
      this.filteredParams.branchId = this.selectedBranchId;
      this.onCompanyChange(this.selectedCompanyId, true);
      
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
      // this.onCompanyChange(this.selectedCompanyId);
      this.onCompanyChange(this.selectedCompanyId, true);
       
    } else {
      this.getAllCompanyList();
    }
  }

  ngOnInit(): void {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    // this.getAllCompanyList();
    this.getAllBrandList();
    this.getLockedatributeList(this.selectedCompanyId);
  }
  getAllBrandList() {
    this.service.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data.filter(
          (brand: any) => Number(brand.brandCompany.companyId) === Number(this.selectedCompanyId)
        );
      }
    });
      this.service.getAllVehicleBrands().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.vehbrandList = rData.data;
        console.log(this.vehbrandList);
        
      }
    });
  }
  onBrandSelectionChange($event: any) {
    if ($event) this.brandId = $event;
    else this.brandId = '0';
  }

  getLockedatributeList(companyId: any) {
    this.itemasterService.getLockedatributeList({ companyId: companyId }).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.lockedList = rdata.data;
        this.createAttributeForm(rdata.data);
        this.initializeSearchResults(rdata.data);
      }
      console.log(this.lockedList);
      
    });
  }
  onbranchChange($event: any) {
    console.log("---filteredParams.branchId-------",this.filteredParams.branchId)
    const selectedBranch = this.branchList.find((branch: { branchId: any; }) => branch.branchId == $event);
    const config = selectedBranch.binLocations[0];
    const start = parseInt(config.branchBinconfigStartNumber, 10);
    const end = parseInt(config.branchBinconfigEndNumber, 10);
    const prefix = config.branchBinconfigIsleName;
    const result = [];
    for (let i = start; i <= end; i++) {
      result.push({'bin':`${prefix}${i}`,'rack':i});
    }
    this.binlocationList = result;
    console.log("-------this.binlocationList-----",this.binlocationList);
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

    onCustomFieldValueChange(attributeId: any, value: any, index: number) {
  if (this.lockedList[index].attributeName === "Item Type") {
    this.filteredParams.typeId = value ? value : 0;
  }
}

onBinselectionChange(){

}
  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredParams.companyId = this.selectedCompanyId;
          this.filteredParams.branchId = this.selectedBranchId;
          this.onCompanyChange(this.selectedCompanyId, true);
        } else {
          this.selectedCompanyId = this.companyList[0].companyId;
          this.filteredParams.companyId = this.companyList[0].companyId;
          this.onCompanyChange(this.selectedCompanyId, true);
        }
      }
    });
  }

  onCompanyChange(companyID: any, loadStockList: boolean = false) {
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = [
          { branchId: 0, branchName: 'All Branches' },
          ...rData.data
        ];
        if (this.userRoleLevel == 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
          this.filteredParams.branchId = this.selectedBranchId;
          this.onbranchChange(this.selectedBranchId);
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
          this.filteredParams.branchId = this.branchList[0].branchId;
          this.onbranchChange(this.selectedBranchId);
        }
        if (loadStockList) {
          this.getAllStockLogList();
        }
      }
    });
  }

  searchStockLogList(search = false) {
    this.itemsLoad = true;
    if (search) {
      this.getAllStockLogList()
    }
  }

  onPageSizeChange() {
    this.currentPage = 0;
    this.getAllStockLogList();
  }

  getAllStockLogList() {
    this.itemsLoad = true;
    this.filteredParams.page = this.currentPage;
    this.filteredParams.size = this.pageSize;
    this.service.getAllStockLog(this.filteredParams).subscribe({
      next: (rData: any) => {
        if (rData.status == "Success") {
          this.stockList = rData.data.content;
          this.filteredStockList = [...this.stockList];
          this.totalPages = rData.data.totalPages;
          this.currentPage = rData.data.number;
        }
        this.itemsLoad = false;
      },
      error: (err) => {
        console.error("Error fetching stock log:", err);
        this.itemsLoad = false;
      }
    });
  }

  filterStockItems() {
    const searchTerm = this.searchStockItem.toLowerCase();
    const nameTerm = this.searchStockItemName?.toLowerCase() || '';
    this.filteredStockList = this.stockList.filter(item =>
      (item.itemasterNumber?.toLowerCase().includes(searchTerm))
      &&
    (item.itemasterName?.toLowerCase().includes(nameTerm))
    );
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.getAllStockLogList();
    }
  }

  exportToExcel() {
    this.isAllExcelDownload = true
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Stock Report');
    const excelFilteredParams = {
      'page': 0,
      'size': 14200,
      'companyId': this.filteredParams.companyId,
      'branchId': this.filteredParams.branchId,
      'includeZeroStock': this.filteredParams.includeZeroStock,
      'brandId': this.filteredParams.brandId,
      'typeId': this.filteredParams.typeId,
      'vehbrandId':this.filteredParams.vehbrandId,
      'binloc':this.filteredParams.binloc
    }
    this.service.getAllStockLogToExcel(excelFilteredParams).subscribe({
      next: (rData: any) => {
        if (rData.status == "Success") {
          this.isAllExcelDownload = false;
          this.ExcelfilteredStockList = rData.data;
          worksheet.columns = [
            { header: 'Part Number', key: 'partNumber', width: 20, alignment: { horizontal: 'left' } },
            { header: 'Part Name', key: 'partName', width: 20, alignment: { horizontal: 'left' } },
            { header: 'Brand', key: 'brandName', width: 20, alignment: { horizontal: 'left' } },
            { header: 'Type', key: 'typeName', width: 10, alignment: { horizontal: 'left' } },
            { header: 'Unit', key: 'unit', width: 15, alignment: { horizontal: 'left' } },
            { header: 'Vehicle Make', key: 'vehBrandName', width: 20, alignment: { horizontal: 'left' } },
            { header: 'Stock', key: 'stock', width: 10, alignment: { horizontal: 'right' } },
            { header: 'Stock Value', key: 'stockValue', width: 15, alignment: { horizontal: 'right' } },
            { header: 'Total PO', key: 'totalPO', width: 10, alignment: { horizontal: 'right' } },
            { header: 'Total PO Rtn', key: 'totalPORtn', width: 10, alignment: { horizontal: 'right' } },
            { header: 'Total SO', key: 'totalSO', width: 10, alignment: { horizontal: 'right' } },
            { header: 'Total SO Rtn', key: 'totalSORtn', width: 10, alignment: { horizontal: 'right' } },
            { header: 'Last PO Date', key: 'lastPODate', width: 20, alignment: { horizontal: 'right' } },
            { header: 'Last SO Date', key: 'lastSODate', width: 20, alignment: { horizontal: 'right' } },
          ];
          const headerRow = worksheet.getRow(1);
          headerRow.eachCell((cell) => {
            cell.font = { bold: true };
          });
          this.ExcelfilteredStockList.forEach(row => {
            const formattedcostsheetApprovedDate = row.costsheetApprovedDate
              ? new Date(row.costsheetApprovedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              : '';
            const formattedsalesorderApprovedeDate = row.salesorderApprovedeDate
              ? new Date(row.salesorderApprovedeDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
              : '';
            const newRow = worksheet.addRow({
              ...row,
              partNumber: row.itemasterNumber,
              partName: row.itemasterName,
              brandName: row.brandName,
              typeName: row.typeName,
              unit: row.itemasterUnitId?.unitName,
              stock: row.itemStockQuantity,
              stockValue: row.itemasterStockValue,
              totalPO: row.totalPurchasedQuantity,
              totalPORtn: row.totalPurchaseReturnQuantity,
              totalSO: row.totalSoldQuantity,
              totalSORtn: row.totalSoldReturnQuantity,
              lastPODate: formattedcostsheetApprovedDate,
              lastSODate: formattedsalesorderApprovedeDate
            });
          });
          workbook.xlsx.writeBuffer().then((data) => {
            this.isAllExcelDownload = false;
            const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, 'stock_report_list.xlsx');
          });
        }
        this.itemsLoad = false;
      },
      error: (err) => {
        this.itemsLoad = false;
      }
    });

  }
}
