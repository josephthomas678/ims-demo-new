import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Store } from '@ngrx/store';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
    selector: 'app-fast-moving-parts-reports',
    templateUrl: './fast-moving-parts-reports.component.html',
    styleUrls: ['./fast-moving-parts-reports.component.css'],
})
export class FastMovingPartsReportsComponent implements OnInit {
    public search = '';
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
    filteredStockList: any[] = [];
    currentDataPage: number = 1;
    currentDataPerPage: number = 20;
    totalRows: number = 0;

    filteredParams = {
        page: 0,
        size: 10,
        companyId: '',
        branchId: '',
    };

    cols = [
        { field: 'partNumber', title: 'Part Number', isUnique: true },
        { field: 'partName', title: 'Part Name' },
        { field: 'brand', title: 'Brand' },
        { field: 'type', title: 'Type' },
        { field: 'unit', title: 'Unit' },
        { field: 'totalTransaction', title: 'Total Transaction', headerClass: "right-data" },
        { field: 'qtySold', title: 'Qty Sold', headerClass: "right-data" },
        { field: 'totalStock', title: 'Total Stock', headerClass: "right-data" },
    ];

    constructor(public storeData: Store<any>, private service: PostAuthService, public fb: FormBuilder) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filteredParams.companyId = this.selectedCompanyId;
            this.filteredParams.branchId = this.selectedBranchId;
        }else if(this.userRoleLevel == 1 || this.userRoleLevel == 4){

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
        // this.getAllCompanyList();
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
        this.service.getBranchListByCompany({ companyId: companyID }).subscribe((rData) => {
            if (rData.status == 'Success') {
                this.branchList = [{ branchId: 0, branchName: 'All Branches' }, ...rData.data];
                if (this.userRoleLevel == 5) {
                    this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
                    this.filteredParams.branchId = this.selectedBranchId;
                } else {
                    this.selectedBranchId = this.branchList[0].branchId;
                    this.filteredParams.branchId = this.branchList[0].branchId;
                }
                if (loadStockList) {
                    this.getAllFastMovingPartsList();
                }
            }
        });
    }

    searchfastMovingPartsList(search = false) {
        this.itemsLoad = true;
        if (search) {
            this.getAllFastMovingPartsList();
        }
    }

    changeServer(data: any) {
        this.currentDataPage = data.current_page;
        this.currentDataPerPage = data.pagesize;
        this.getAllFastMovingPartsList();
    }

    getAllFastMovingPartsList() {
        this.itemsLoad = true;
        this.filteredParams.page = this.currentPage;
        this.filteredParams.size = this.pageSize;
        this.service.getAllFastMovingPartsListLog(this.filteredParams).subscribe({
            next: (rData: any) => {
                if (rData.status == 'Success') {
                    this.stockList = rData.data.content;
                    this.filteredStockList = this.stockList.map((stock: any) => {
                        return {
                            ...stock,
                            partNumber: stock.itemasterNumber,
                            partName: stock.itemasterName,
                            brand: stock.brandName,
                            type: stock.typeName,
                            unit: stock.itemasterUnitId?.unitName ?? '',
                            totalTransaction: stock.totalTransactions,
                            qtySold: stock.totalSoldQuantity,
                            totalStock: stock.itemStockQuantity
                        };
                    });
                    this.totalRows = rData.data.totalElements;
                    this.totalPages = rData.data.totalPages;
                    this.currentPage = rData.data.number;
                }
                this.itemsLoad = false;
            },
            error: (err) => {
                console.error('Error fetching stock log:', err);
                this.itemsLoad = false;
            },
        });
    }

}
