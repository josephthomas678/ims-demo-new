import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-costsheetapproval-list',
  templateUrl: './costsheetapproval-list.component.html',
  styleUrls: ['./costsheetapproval-list.component.css']
})
export class CostsheetapprovalListComponent {
  approvalList: any[] = [];
  filteredapprovalListParams={
    'companyId':null,
    'branchId':null,
    'purchaseorderStatus':null,
    'supplierName':'',
    'purchaseorderStartDate':'',
    'purchaseorderEndDate':'',
    'costsheetStatus':null
  }
  constructor(private router: Router, private service: PostAuthService) {

  }

  ngOnInit(): void {
    this.getAllApprovalList();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  capitalize(userName: string): string {
    return userName.charAt(0).toUpperCase() + userName.slice(1);
  }

  getAllApprovalList() {
    this.service.getAllcostsheetApprovalList(this.filteredapprovalListParams).subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.approvalList = rData.data.map((purchase: any) => {
          return {
            ...purchase,
            supplierDisplayName: this.capitalize(purchase.approvalapproval_puchaseId.purchaseorderSupplier.supplierDisplayName),
            purchaseorderNumber: this.toUpperCase(purchase.approvalapproval_puchaseId.purchaseorderNumber),
            purchaseorderDate: this.formatDate(purchase.approvalapproval_puchaseId.purchaseorderDate),
            purchaseorderTotal: purchase.approvalapproval_puchaseId.purchaseorderTotal,
            purchaseorderStatus: purchase.approvalapproval_puchaseId.purchaseorderStatus,
            billStatus: purchase.purchaseorderStatus == '0' ? "Created" : "Billed",
            approvalStatus: purchase.approvalpoStatus,
          };
        });
      }
    });
  }

  navigateToPurchaseOrderApproval(value: any) {
    this.router.navigate(['/access-module/purchase/approvalPO-details'], { queryParams: { param: btoa(btoa(value)) } });
  }

}
