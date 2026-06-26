import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
@Component({
  selector: 'app-stock-check-module',
  templateUrl: './stock-check-module.component.html',
  styleUrls: ['./stock-check-module.component.css']
})
export class StockCheckModuleComponent implements OnInit {

  genStockCountSheetsParams!: FormGroup;
  activeTab = 1;
  tempactiveTab = 1;
  branchId: any = '0';
  userRoleLevel: number = 1;
  generateStockDetails: any = '';
  selectedCompanyId: string = '0';
  search: string = '';
  companyId: any;
  countTwoId: number = 0;
  isSubmitForm = false;
  isSubmit = false;
  isLoading: boolean = true;
  companyList: any[] = [];
  branchList: any = [];
  binlocationListFrom: any = [];
  binlocationListTo: any = [];
  isButtonDisabled = true;
  stockcheckId: any;
  itemsLoad: boolean = false;
  selectedBranchId: string = '0';
  isEnabled=false;
  constructor(private router: Router,
    private fb: FormBuilder,
    private authService: PostAuthService,
    public appService: AppService,
    private route: ActivatedRoute
  ) {
    this.genStockCountSheetsParams = this.fb.group({
      stockcheckId: [''],
      companyId: ['', [Validators.required]],
      stockcheckCompany: [Object],
      branchId: ['', [Validators.required]],
      stockcheckBranch: [Object],
      stockcheckBinfrom: ['', [Validators.required]],
      stockcheckBinto: ['', [Validators.required]],
      stockcheckCostFilter: ['', [Validators.required]],
      totalstockValue: [''],
      totalstockLineItemsWithQuantity: [''],
      totalstockQuantity: [''],
      selectedstockValue: [''],
      selectedstockLineItemsWithQuantity: [''],
      selectedstockQuantity: [''],
      filterstockValue: [''],
      filterstockLineItemsWithQuantity: [''],
      filterstockQuantity: [''],
      stockcheckStockQuantity: [''],
      stockcheckValue: [''],
      stockcheckQuantityFilter: [''],
      stockValueperc: [''],
      lineItemsPerc: [''],
      quantityPerc: [''],
      rackFrom: [''],
      rackTo: [''],
      stockcheckStockLineitems: [''],
      stockcheckFilterQuantity: [''],
      stockcheckFilterValue: [''],
      stockcheckFilterLineitems: [''],
      stockcheckStatus: [0],
    });
    this.route.queryParams.subscribe(params => {
      const bytes1 = CryptoJS.AES.decrypt(decodeURIComponent(params['stockcheckId']), environment.secret_key);
      const bytes2 = CryptoJS.AES.decrypt(decodeURIComponent(params['activeTab']), environment.secret_key);
      this.stockcheckId = bytes1.toString(CryptoJS.enc.Utf8);
      this.tempactiveTab = Number(bytes2.toString(CryptoJS.enc.Utf8));
      if (this.stockcheckId != 0) this.getstockcheckMasterDetailsbyId(this.stockcheckId);
    });
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));

        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem('userCompanies') || '')));
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName,
                };
            });
            this.onCompanyChange(this.selectedCompanyId);
            this.genStockCountSheetsParams.patchValue({
                companyId: this.selectedCompanyId.toString(),
            });

        }
  }

  ngOnInit(): void {
  }

  getstockcheckMasterDetailsbyId(stockcheckId: any) {
    this.authService.getstockcheckMasterDetailsbyId({ "stockcheckId": stockcheckId }).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.genStockCountSheetsParams.patchValue({
          stockcheckId: rData.data.stockcheckId,
          stockcheckCompany: rData.data.stockcheckCompany,
          stockcheckBranch: rData.data.stockcheckBranch,
          stockcheckCostFilter: rData.data.stockcheckCostFilter,
          filterstockValue: (rData.data.stockcheckFilterValue).toFixed(2),
          filterstockLineItemsWithQuantity: rData.data.stockcheckFilterLineitems,
          filterstockQuantity: rData.data.stockcheckFilterQuantity,
          stockcheckStockQuantity: rData.data.stockQuantity,
          stockcheckValue: rData.data.stockcheckValue,
          selectedstockValue: rData.data.stockcheckFilterValue,
          selectedstockLineItemsWithQuantity: rData.data.stockcheckFilterLineitems,
          selectedstockQuantity: rData.data.stockcheckFilterQuantity,
          stockcheckStatus: rData.data.stockcheckStatus,
          stockcheckBinfrom: rData.data.stockcheckBinfrom,
          stockcheckBinto: rData.data.stockcheckBinto,
          // stockValueperc: ((parseFloat(rData.data.stockValue)/parseFloat(this.genStockCountSheetsParams.value.totalstockValue))*100).toFixed(2),
          // lineItemsPerc: ((parseFloat(rData.data.stockLineItemsWithQuantity)/parseFloat(this.genStockCountSheetsParams.value.totalstockLineItemsWithQuantity))*100).toFixed(2),
          // quantityPerc: ((parseFloat(rData.data.stockQuantity)/parseFloat(this.genStockCountSheetsParams.value.totalstockQuantity))*100).toFixed(2),
        });
        this.generateStockDetails = this.genStockCountSheetsParams;
        this.activeTab = this.tempactiveTab;
      } else {
        this.isLoading = false;
      }
    });
  }

  getAllCompanyList() {
    this.authService.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.companyList = rData.data;
        this.companyId = rData.data[0].companyId;
        this.onCompanyChange(this.companyId);
      }
    });
  }

  onCompanyChange($event: any, search = false) {
    if ($event) {
      const selectedCompany = this.companyList.find((com: { companyId: any; }) => com.companyId == $event);
      this.genStockCountSheetsParams.patchValue({ stockcheckCompany: selectedCompany });
      this.authService.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
        if (rData.status == "Success") {
          this.branchList = rData.data;
          if (!search) {
            this.branchId = this.branchList.length > 0 ? this.branchList[0]['branchId'] : '0';
          }
        }
      });
    } else {
      this.companyId = '0';
      this.branchId = '0';
    }
  }

  changeTab(tabNumber: number) {
    this.activeTab = tabNumber;
  }

  countOneSave(event: any) {
    this.changeTab(event.tab);
  }

  countTwoSave(event: any) {
    this.countTwoId = event.countTwoId;
    this.activeTab = event.tab;
  }

  countThreeSave(event: any) {
    this.countTwoId = event.countTwoId;
    this.activeTab = event.tab;
  }

  checkDetails() {
    const today = new Date();
    let startDate: string;
    let endDate: string;
    const formatDate = (date: Date): string =>
      date.toISOString().split('T')[0];
    startDate = formatDate(today);
    endDate = formatDate(today);
    let filterParams = {
      companyId: this.genStockCountSheetsParams.value.companyId,
      branchId: this.genStockCountSheetsParams.value.branchId,
      startDate: startDate,
      endDate: endDate,
      period: 'day'
    };
    this.getselectedBinStockReport(filterParams);
  }

  onReset() {
    this.genStockCountSheetsParams.reset();
  }

  genStockCountSheets() {
    this.isSubmitForm = true;
    if (this.genStockCountSheetsParams.valid) {
      this.itemsLoad = true;
      this.authService.savestockCheckData(this.genStockCountSheetsParams.value).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.genStockCountSheetsParams.patchValue({
            stockcheckId: rData.data.stockcheckId
          });
          this.appService.createToast('Stock check initialised successfully', 'success');
          this.generateStockDetails = this.genStockCountSheetsParams
          // this.activeTab = this.activeTab + 1;
          const encryptedscId = CryptoJS.AES.encrypt(String(rData.data.stockcheckId), environment.secret_key).toString();
          const activeTab = CryptoJS.AES.encrypt(String(2), environment.secret_key).toString();
          this.router.navigate(['/access-module/inventory/stock-check-module'], { queryParams: { stockcheckId: encryptedscId, activeTab: activeTab } });
        } else {
          this.isLoading = false;
          this.isSubmitForm = false;
        }
      });
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
      this.isSubmit = false;
    }
  }

  onbranchChange($event: any) {
    const selectedBranch = this.branchList.find((branch: { branchId: any; }) => branch.branchId == $event);
    this.genStockCountSheetsParams.patchValue({ branchId: $event, stockcheckBranch: selectedBranch });
    const config = selectedBranch.binLocations[0];
    const start = parseInt(config.branchBinconfigStartNumber, 10);
    const end = parseInt(config.branchBinconfigEndNumber, 10);
    const prefix = config.branchBinconfigIsleName;
    const result = [];
    for (let i = start; i <= end; i++) {
      result.push(`${prefix}${i}`);
    }
    this.binlocationListFrom = result;
  }

  onBinfromChange() {
    this.binlocationListTo = this.binlocationListFrom;
  }

  getCompanyBranchStockReport() {
    this.isLoading = true;
    const today = new Date();
    let startDate: string;
    let endDate: string;
    const formatDate = (date: Date): string =>
      date.toISOString().split('T')[0];
    startDate = formatDate(today);
    endDate = formatDate(today);
    let filterParams = {
      companyId: this.genStockCountSheetsParams.value.companyId,
      branchId: this.genStockCountSheetsParams.value.branchId,
      startDate: startDate,
      endDate: endDate,
      period: 'day'
    };
    this.authService.getOrganizationStockReport(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.genStockCountSheetsParams.patchValue({
          totalstockValue: (rData.data.stockValue).toFixed(2),
          totalstockLineItemsWithQuantity: (rData.data.stockLineItemsWithQuantity).toFixed(2),
          totalstockQuantity: (rData.data.stockQuantity).toFixed(2)
        });
      } else {
        this.isLoading = false;
      }
    });
  }

  getselectedBinStockReport(filterParams: any) {
    filterParams.binfrom = this.genStockCountSheetsParams.value.stockcheckBinfrom.replace(/^\D+/, '');
    filterParams.binto = this.genStockCountSheetsParams.value.stockcheckBinto.replace(/^\D+/, '');
    this.isButtonDisabled = true;
    this.authService.getselectedBinStockReport(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.genStockCountSheetsParams.patchValue({
          selectedstockValue: (rData.data.stockValue).toFixed(2),
          selectedstockLineItemsWithQuantity: (rData.data.stockLineItemsWithQuantity).toFixed(2),
          selectedstockQuantity: (rData.data.stockQuantity).toFixed(2),
          stockcheckStockQuantity: (rData.data.stockQuantity).toFixed(2),
          stockcheckValue: (rData.data.stockValue).toFixed(2),
          rackFrom: filterParams.binfrom,
          rackTo: filterParams.binto,
          stockcheckStockLineitems: (rData.data.stockLineItemsWithQuantity).toFixed(2),
        });
        this.isButtonDisabled = false;
        this.getselectedBinStockReportWithFilter(filterParams);
      } else {
        this.isLoading = false;
      }
    });
  }

  getselectedBinStockReportWithFilter(filterParams: any) {
    filterParams.itemCost = this.genStockCountSheetsParams.value.stockcheckCostFilter;
    this.authService.getselectedBinStockReportWithFilter(filterParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.genStockCountSheetsParams.patchValue({
          filterstockValue: (rData.data.stockValue).toFixed(2),
          filterstockLineItemsWithQuantity: (rData.data.stockLineItemsWithQuantity).toFixed(2),
          filterstockQuantity: (rData.data.stockQuantity).toFixed(2),
          stockcheckStockQuantity: (rData.data.stockQuantity).toFixed(2),
          stockcheckValue: (rData.data.stockValue).toFixed(2),
          stockValueperc: ((parseFloat(rData.data.stockValue) / parseFloat(this.genStockCountSheetsParams.value.totalstockValue)) * 100).toFixed(2),
          lineItemsPerc: ((parseFloat(rData.data.stockLineItemsWithQuantity) / parseFloat(this.genStockCountSheetsParams.value.totalstockLineItemsWithQuantity)) * 100).toFixed(2),
          quantityPerc: ((parseFloat(rData.data.stockQuantity) / parseFloat(this.genStockCountSheetsParams.value.totalstockQuantity)) * 100).toFixed(2),
          stockcheckFilterQuantity: (rData.data.stockQuantity).toFixed(2),
          stockcheckFilterValue: (rData.data.stockValue).toFixed(2),
          stockcheckFilterLineitems: (rData.data.stockLineItemsWithQuantity).toFixed(2),
        });
      } else {
        this.isLoading = false;
      }
    });
  }
}