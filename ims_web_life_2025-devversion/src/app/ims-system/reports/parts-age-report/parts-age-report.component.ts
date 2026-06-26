import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ModalComponent } from 'angular-custom-modal';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-parts-age-report',
  templateUrl: './parts-age-report.component.html',
  styleUrls: ['./parts-age-report.component.css']
})
export class PartsAgeReportComponent implements OnInit {

  @ViewChild('showQuantityStockModal') showQuantityStockModal !: ModalComponent;
  companyList: any;
  companyId: any;
  branchList: any;
  branchId: any;
  userRoleLevel: number = 1;
  maxDate!: string;
  selectedCompanyId: string = '0';
  selectedBranchId: string = '0';
  itemsLoad: boolean = false;
  partageLoad: boolean = false;
  partsAgeList: any[] = [];
  FilterpartsList: any[] = [];
  periodItemList: any[] = [];
  grandtotalItem = 0;
  grandtotalItemWithQuantity = 0;
  grandtotalzeroToThreeQty = 0;
  grandtotalfourToSixQty = 0;
  grandtotalsevenToNineQty = 0;
  grandtotaltenToTwelveQty = 0;
  grandtotalgreaterthanTwelveQty = 0;
  grandtotaltotalPartsAgeQty = 0;
  grandtotalzeroToThreeVal = 0;
  grandtotalfourToSixVal = 0;
  grandtotalsevenToNineVal = 0;
  grandtotaltenToTwelveVal = 0;
  grandtotalgreaterthanTwelveVal = 0;
  grandtotaltotalPartsAgeVal = 0;

  filteredParams = {
    'companyId': '',
  }

  periodcols: any[] = [
    { field: 'partNumber', title: 'Part Number' },
    { field: 'brandName', title: 'Brand' },
    { field: 'partName', title: 'Part Name' },
    { field: 'lastMoved', title: 'Last Moved' },
    { field: 'currentStock', title: 'Current Stock' },
    { field: 'totalValue', title: 'Total Value' },
  ];

  constructor(
    public storeData: Store<any>,
    private service: PostAuthService,
    public fb: FormBuilder,
  ) {
    const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
      this.filteredParams.companyId = this.selectedCompanyId;
    }
  }

  ngOnInit(): void {
    const today = new Date();
    this.maxDate = today.toISOString().split('T')[0];
    this.getAllCompanyList();
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
          this.filteredParams.companyId = this.selectedCompanyId;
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
        this.branchList = rData.data;
        if (this.userRoleLevel == 5) {
          this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
        } else {
          this.selectedBranchId = this.branchList[0].branchId;
        }
        if (loadStockList) {
          this.getAllPartsAgeListDummy();
        }
      }
    });
  }

  searchStockLogList(search = false) {
    this.itemsLoad = true;
    if (search) {
      this.getAllPartsAgeListDummy();
    }
  }

  getAllPartsAgeListDummy() {
    this.itemsLoad = true;
    this.service.getAllPartAgeListDummy(this.filteredParams).subscribe((rData: any) => {
      if (rData.status === "Success") {
        this.FilterpartsList = rData.data.map((branch: any) => {
          let totalPartsAgeQty = (branch.zeroToThreeMonthQty || 0) + (branch.fourToSixMonthQty || 0) + (branch.sevenToNineMonthQty || 0) +
            (branch.tenToTwelveMonthQty || 0) + (branch.greaterThanTwelveMonthQty || 0);
          let totalPartsAgeVal = (branch.zeroToThreeMonthValue || 0) + (branch.fourToSixMonthValue || 0) + (branch.sevenToNineMonthValue || 0) +
            (branch.tenToTwelveMonthValue || 0) + (branch.greaterThanTwelveMonthValue || 0);
          return {
            ...branch,
            totalPartsAgeQty: totalPartsAgeQty,
            totalPartsAgeVal: totalPartsAgeVal
          };
        });
        this.FilterpartsList.forEach(item => {
          this.grandtotalItem += item.totalItem || 0;
          this.grandtotalItemWithQuantity += item.totalItemWithQty || 0;
          this.grandtotalzeroToThreeQty += item.zeroToThreeMonthQty || 0;
          this.grandtotalfourToSixQty += item.fourToSixMonthQty || 0;
          this.grandtotalsevenToNineQty += item.sevenToNineMonthQty || 0;
          this.grandtotaltenToTwelveQty += item.tenToTwelveMonthQty || 0;
          this.grandtotalgreaterthanTwelveQty += item.greaterThanTwelveMonthQty || 0;
          this.grandtotaltotalPartsAgeQty += item.totalPartsAgeQty || 0;
          this.grandtotalzeroToThreeVal += item.zeroToThreeMonthValue || 0;
          this.grandtotalfourToSixVal += item.fourToSixMonthValue || 0;
          this.grandtotalsevenToNineVal += item.sevenToNineMonthValue || 0;
          this.grandtotaltenToTwelveVal += item.tenToTwelveMonthValue || 0;
          this.grandtotalgreaterthanTwelveVal += item.greaterThanTwelveMonthValue || 0;
          this.grandtotaltotalPartsAgeVal += item.totalPartsAgeVal || 0;
        });
      }
      this.itemsLoad = false;
    });
  }

  QuantityStockModalFor3Month(value: any) {
    this.partageLoad = true;
    this.service.getUnsoldItemsDetails3MonthsByBranch({ "branchId": value }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.periodItemList = rData.data.map((row: any) => ({
          partNumber: this.toUpperCase(row.itemasterNumber),
          partName: this.toUpperCase(row.itemasterName),
          brandName: this.toUpperCase(row.brandName),
          lastMoved: row.salesorderApprovedeDate != null ? this.formatDate(row.salesorderApprovedeDate) : "-",
          currentStock: row.itemasterStockValue.toFixed(2),
          totalValue: row.itemasterStockValue.toFixed(2)
        }));
      }
      this.partageLoad = false;
    });
    this.showQuantityStockModal.open();
  }

  QuantityStockModalFor6Month(value: any) {
    this.partageLoad = true;
    this.service.getUnsoldItemsDetails6MonthsByBranch({ "branchId": value }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.periodItemList = rData.data.map((row: any) => ({
          partNumber: this.toUpperCase(row.itemasterNumber),
          partName: this.toUpperCase(row.itemasterName),
          brandName: this.toUpperCase(row.brandName),
          lastMoved: row.salesorderApprovedeDate != null ? this.formatDate(row.salesorderApprovedeDate) : "-",
          currentStock: row.itemasterStockValue.toFixed(2),
          totalValue: row.itemasterStockValue.toFixed(2)
        }));
      }
      this.partageLoad = false;
    });
    this.showQuantityStockModal.open();
  }

  QuantityStockModalFor9Month(value: any) {
    this.partageLoad = true;
    this.service.getUnsoldItemsDetails9MonthsByBranch({ "branchId": value }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.periodItemList = rData.data.map((row: any) => ({
          partNumber: this.toUpperCase(row.itemasterNumber),
          partName: this.toUpperCase(row.itemasterName),
          brandName: this.toUpperCase(row.brandName),
          lastMoved: row.salesorderApprovedeDate != null ? this.formatDate(row.salesorderApprovedeDate) : "-",
          currentStock: row.itemasterStockValue.toFixed(2),
          totalValue: row.itemasterStockValue.toFixed(2)
        }));
      }
      this.partageLoad = false;
    });
    this.showQuantityStockModal.open();
  }

  QuantityStockModalFor12Month(value: any) {
    this.partageLoad = true;
    this.service.getUnsoldItemsDetails12MonthsByBranch({ "branchId": value }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.periodItemList = rData.data.map((row: any) => ({
          partNumber: this.toUpperCase(row.itemasterNumber),
          partName: this.toUpperCase(row.itemasterName),
          brandName: this.toUpperCase(row.brandName),
          lastMoved: row.salesorderApprovedeDate != null ? this.formatDate(row.salesorderApprovedeDate) : "-",
          currentStock: row.itemasterStockValue.toFixed(2),
          totalValue: row.itemasterStockValue.toFixed(2)
        }));
      }
      this.partageLoad = false;
    });
    this.showQuantityStockModal.open();
  }

  QuantityStockModalForGT12Month(value: any) {
    this.partageLoad = true;
    this.service.getUnsoldItemsDetailsGT12MonthsByBranch({ "branchId": value }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.periodItemList = rData.data.map((row: any) => ({
          partNumber: this.toUpperCase(row.itemasterNumber),
          partName: this.toUpperCase(row.itemasterName),
          brandName: this.toUpperCase(row.brandName),
          lastMoved: row.salesorderApprovedeDate != null ? this.formatDate(row.salesorderApprovedeDate) : "-",
          currentStock: row.itemasterStockValue.toFixed(2),
          totalValue: row.itemasterStockValue.toFixed(2)
        }));
      }
      this.partageLoad = false;
    });
    this.showQuantityStockModal.open();
  }
}
