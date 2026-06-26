import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as CryptoJS from 'crypto-js';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-item-bin-allocation',
  templateUrl: './item-bin-allocation.component.html',
  styleUrls: ['./item-bin-allocation.component.css']
})

export class ItemBinAllocationComponent implements OnInit {

  companyId: string = '0';
  branchId: string = '0';
  companyList: any[] = [];
  branchList: any[] = [];
  userList: any[] = [];
  itemList: any[] = [];
  aisleList: any[] = [];
  filteredBinList: any = [];
  itemsLoad: boolean = true;
  searchTerm: string = '';
  userRoleLevel: number = 1;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  isAllPrintDownload: boolean = false;
  isAllExcelDownload: boolean = false;

  filteredpurchaseListParams = {
    'page': 1,
    'size': 20
  }

  constructor(
    private appService: AppService,
    private router: Router,
    private authService: PostAuthService,
    public itemasterService: ItemMasterService,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
      this.companyId = this.selectedCompanyId;
      this.branchId = this.selectedBranchId;
      this.onCompanyChange(this.companyId);
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId.toString(),
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.onCompanyChange(this.selectedCompanyId);
    } else {
      this.getAllCompanyList();
    }
  }

  ngOnInit(): void {
    this.getAllUserList();
  }

  private getAllUserList(): void {
    this.authService.get_user_list().subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.userList = rData.data;
      }
    });
  }

  private getAllCompanyList(): void {
    this.authService.getCompanyList().subscribe((rData: any) => {
      if (rData.status === 'Success' && rData.data.length) {
        this.companyList = rData.data;
        this.companyId = this.companyList[0].companyId;
        this.onCompanyChange(this.companyId);
      }
    });
  }

  onCompanyChange(companyId: string): void {
    if (!companyId) return;
    this.authService.getBranchListByCompany({ companyId }).subscribe((rData) => {
      if (rData.status === 'Success' && rData.data.length) {
        this.branchList = rData.data;
        // this.branchList = [
        //   { branchId: 0, branchName: 'All Branches' },
        //   ...rData.data
        // ];
        if (this.userRoleLevel == 5) {
          this.onBranchChange(this.branchId);
        } else {
          this.branchId = this.branchList[0].branchId;
          this.onBranchChange(this.branchId);
        }
      }
    });
  }

  onBranchChange(branchId: any): void {
    if (branchId === null || branchId === undefined) return;
    this.itemsLoad = true;
    this.branchId = branchId;
    const branch = this.branchList.find(branch => branch.branchId == branchId);
    if (branch && Array.isArray(branch.binLocations)) {
      this.aisleList = branch.binLocations.map((item: any) => ({
        ...item,
        filteredBinList: Array.from({
          length: Number(item.branchBinconfigEndNumber) - Number(item.branchBinconfigStartNumber) + 1
        }, (_, i) => Number(item.branchBinconfigStartNumber) + i)
      }));
    } else {
      this.aisleList = [];
    }
    this.searchItemsBin();
  }

  searchItemsBin() {
    this.itemsLoad = true;
    let data = {
      branchId: this.branchId,
      searchTerm: this.searchTerm
    }
    this.authService.getCostsheetListBybranchIdForBin(data).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.itemsLoad = false;
        this.itemList = rData.data.map((item: any) => ({
          ...item,
          iteminventoryRack: item.iteminventoryRack === 'NIL' ? null : item.iteminventoryRack,
          iteminventoryIsle: item.iteminventoryRack === 'NIL' ? null : item.iteminventoryIsle,
          iteminventoryIsleId: item.iteminventoryRack === 'NIL' || !item.iteminventoryIsle ? null : item.iteminventoryIsle.branchBinconfigId
        }));
      } else {
        this.itemsLoad = false;
        this.appService.createToast('No items found', 'warning');
      }
      this.itemsLoad = false;
    });
  }

  navigateToItemMaster(value: string): void {
    const encryptedParams = CryptoJS.AES.encrypt(value, environment.secret_key).toString();
    this.router.navigate(['/access-module/inventory/item-master-list/item-master-new'], { queryParams: { param: encryptedParams } });
  }

  setIsle(index: number, value: any): void {
    const aisle = this.aisleList.find(aisle => aisle.branchBinconfigId === value);
    if (aisle) {
      this.filteredBinList[index] = aisle.filteredBinList;
      this.itemList[index]['iteminventoryIsle'] = aisle;
    }
  }

  saveCostsheetItemBinLoc() {
    const binItems = this.itemList.filter(item => item.iteminventoryRack && item.iteminventoryRack !== 'NIL' && item.iteminventoryIsle);
    if (binItems.length === 0) {
      this.appService.createToast('Please allocate a bin for at least one item', 'warning');
      return;
    }
    Swal.fire({
      icon: 'warning',
      title: 'Allocate specified items to their respective bins?',
      text: 'Do you want to proceed?',
      showCancelButton: true,
      confirmButtonText: 'ALLOCATE',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: { popup: 'sweet-alert-popup' },
    }).then((result) => {
      if (result.value) {
        this.updateBinLocation(binItems);
      }
    });
  }

  updateBinLocation(binItems: any) {
    this.authService.saveCostsheetItemBinLoc(binItems).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.itemList = [];
        this.searchTerm = '';
        this.onBranchChange(this.branchId);
        this.appService.createToast('Bin allocated successfully', 'success');
      } else {
        this.appService.createToast("Couldn't assign Bin", 'warning');
      }
    });
  }

  // searchSpares(): void {
  //   if (this.searchTerm != '' && this.searchTerm != null) {
  //     this.searchItemsBin();
  //   }
  // }

  exportToExcel() {
    this.isAllExcelDownload = true
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Bin Allocation');
    worksheet.columns = [
      { header: 'Item Number/ Item Code', key: 'itemNumber', width: 25 },
      { header: 'Item Name', key: 'itemName', width: 35 },
      { header: 'Brand', key: 'itemBrand', width: 25 },
      { header: 'Unit', key: 'itemUnit', width: 25 },
      { header: 'Attributes', key: 'itemAttribute', width: 25 },
      { header: 'Quantity', key: 'itemQuantity', width: 25 },
      { header: 'Aisle', key: 'aisle', width: 25 },
      { header: 'Bin Number', key: 'binNumber', width: 25 },
    ];
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
    });
    this.itemList.forEach(row => {
      const newRow = worksheet.addRow({
        ...row,
        itemNumber: row.itemMaster.itemasterNumber,
        itemName: row.itemMaster.itemasterName,
        itemBrand: row.itemMaster.itemasterBrandId.brandName,
        itemUnit: row.itemMaster.itemasterUnitId.unitName,
        itemAttribute: row.itemMaster.itemAttribute[0].itemattributeValueId.attributevalueContent,
        itemQuantity: row.iteminventoryStockQuantity,
        aisle: row.iteminventoryIsle?.branchBinconfigIsleName,
        binNumber: ""
      });
      if (row.type) {
        newRow.getCell(3).font = { color: { argb: 'FF0000' }, bold: true };
      }
    });
    workbook.xlsx.writeBuffer().then((data) => {
      this.isAllExcelDownload = false;
      const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'bin_allocation.xlsx');
    });
  }

  printList(): void {
    this.isAllPrintDownload = true;
    const printSettings = {
      companyId: this.companyId,
      branchId: this.branchId,
      searchTerm: this.searchTerm
    };
    this.authService.binLocationPrint(printSettings).subscribe((response: any) => {
      this.isAllPrintDownload = false;
      const blob = response.body || response;
      const contentDisposition = response.headers?.get('Content-Disposition') || '';
      let fileName = `BIN-${'100'}.pdf`
      const fileNameMatch = contentDisposition.match(/filename="(.+)"/);
      if (fileNameMatch && fileNameMatch[1]) {
        fileName = fileNameMatch[1];
      }
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        this.isAllPrintDownload = false;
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
}