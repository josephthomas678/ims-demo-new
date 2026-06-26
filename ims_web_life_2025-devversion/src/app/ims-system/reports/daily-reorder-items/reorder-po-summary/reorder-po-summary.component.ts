import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-reorder-po-summary',
  templateUrl: './reorder-po-summary.component.html',
  styleUrls: ['./reorder-po-summary.component.css']
})
export class ReorderPoSummaryComponent {
poData:any;
selectedCompanyId:any;
vendorSummary:any
issubmit:any;
supplierList:any[]=[];
  constructor(public itemasterService: ItemMasterService,private service: PostAuthService,public appService: AppService,private router: Router){
    this.poData = JSON.parse(atob(atob(localStorage.getItem("poSummary") || '')));
    console.log("---------grouped poSummary-----",this.poData);
    
    this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
    this.getsupplierData(this.selectedCompanyId);
  }
  ngOnInit() {

  }
  getsupplierData(companyId:any){
    this.service.supplier_listbycompanyId({companyId:companyId}).subscribe(res => {
    if (res.status === 'Success') {
      this.supplierList= res.data;
    }
  });
  }
getVendorTotal(vendor: any): number {
  return vendor.purchaseItems.reduce((sum: number, item: any) => {
    return sum + item.totalCost;
  }, 0);
}

getGrandTotal(): number {
  return this.poData.reduce((sum: number, vendor: any) => {
    return sum + this.getVendorTotal(vendor);
  }, 0);
}
getSupplierName(id: number): string {

  const supplier = this.supplierList.find(s => s.supplierId === id);
  return supplier ? supplier.supplierDisplayName : 'Supplier ' + id;
  // return "null";
}
updateItemTotal(pi: any) {
  const qty = Number(pi.purchaseitemQuantity) || 0;
  const price = Number(pi.purchaseitemUnitcost) || 0;

  pi.totalCost = qty * price;
}
closeSummary(){

}
confirmandsend(){
  this.service.createRFQOrder(this.poData).subscribe(res => {
    if (res.status === 'Success') {
          this.appService.createToast(`Purchase Orders Created For selected vendors`, 'success');
          this.issubmit = false;
          this.router.navigate(['/access-module/purchase/purchase-list']);
    }
  });
}
}
