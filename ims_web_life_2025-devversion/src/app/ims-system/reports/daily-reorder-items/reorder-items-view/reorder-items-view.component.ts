import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-reorder-items-view',
  templateUrl: './reorder-items-view.component.html',
  styleUrls: ['./reorder-items-view.component.css']
})
export class ReorderItemsViewComponent {

items: any[] = [];
totalitemsQuantity:any;
totalPurchasedValue:any;
vendors:any[] = [];
showSummary = false;
vendorSummary: any[] = [];
selectedCompanyId:any;
issubmit = false;
supplierList: any[] = [];
selectedSuppliers: any[] = [];
      constructor(private service: PostAuthService,public appService: AppService,private router: Router) {

        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.items = JSON.parse(atob(atob(localStorage.getItem("selectedItems") || ''))).map((item: { vendors: any; }) => ({
    ...item,
    selectedSuppliers: [],   // ✅ separate per row
    vendors: (item.vendors || []).map((v: any) => ({
      ...v,
      selected: false
    }))
  }));
        
        this.getDatasForPurchase(this.selectedCompanyId);
        const itemIds = this.items.map(
          (item: any) => item.salesReorderItemaster.itemasterId
        );
        const uniqueItemIds = [...new Set(itemIds)];
        this.getSuggestedSuppliers(uniqueItemIds);
      }
  onSupplierChange($event: any,index:any) {
    if($event){
    let newSup ={supplierId:$event[0].supplierId,supplierCompanyName:$event[0].supplierCompanyName,supplierName:$event[0].supplierName,selected:true}
    this.items[index].vendors.push(newSup);
    }
  }
    getDatasForPurchase(companyId: any) {
        this.service.getDatasForPurchase({ company_id: companyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.supplierList = rData.data.splrDetails;
                
            }
        });
    }

toggleVendor(index: number, event: Event) {
  event.stopPropagation(); // 🔥 IMPORTANT

  this.items.forEach((item, i) => {
    item.showVendors = i === index ? !item.showVendors : false;
  });
}
filterVendors(data:any){

}
getSuggestedSuppliers(itemIds:any){

        this.service.getsupplierSuggetionByitemId({"itemIds":itemIds}).subscribe((rData: any) => {
        if (rData.status == "Success") {
          
          const supplierMap = rData.data.reduce((map: any, s: any) => {
            (map[s.itemId] = map[s.itemId] || []).push(s);
            return map;
          }, {});
          this.items = this.items.map((item: any) => ({
            ...item,
            vendors: supplierMap[item.salesReorderItemaster?.itemasterId] || []
          }));
          this.totalitemsQuantity = this.items.reduce((sum, item) => sum + (item.qty || 0), 0);

          this.totalPurchasedValue = this.items.reduce((sum, item) => {
                const qty = Number(item.qty || 0);
                const unitCost = Number(item.vendors?.[0]?.unitCost || 0);

                return sum + (qty * unitCost);
              }, 0);
              this.items = this.items.map(item => {
                  item.vendors = item.vendors?.map((vendor: { rank: number; }) => ({
                    ...vendor,
                    selected: vendor.rank === 1   // ✅ Auto-select rank 1
                  }));
                  return item;
                });
              
        }
      });
}
getSelectedVendors(item: any) {
  
  return item.vendors?.filter((v: any) => v.selected);
}

removeVendor(item: any, vendor: any, event: any) {
  event.stopPropagation(); // prevent dropdown open
  vendor.selected = false;
}
@HostListener('document:click')
clickOutside() {
  this.items.forEach(item => item.showVendors = false);
}
closeVendorDropdown(item: any, event: Event) {
  event.stopPropagation();
  item.showVendors = false;
}

viewSelectedSummary(){

  
    this.vendorSummary =this.prepareVendorSummary(this.items); // group data
    console.log("------------------vendorSummary---------",this.vendorSummary);
  this.showSummary = true;
}

prepareVendorSummary(items: any[]) {
  const vendorMap: any = {};

  items.forEach(item => {

    if (!item?.vendors) return;

    item.vendors.forEach((vendor: any) => {

      if (!vendor.selected) return;

      const vendorId = vendor.supplierId;

      if (!vendorMap[vendorId]) {
        vendorMap[vendorId] = {
          supplierId: vendor.supplierId,
          supplierName: vendor.supplierName,
          totalValue: 0,
          companyId:this.selectedCompanyId,
          items: []
        };
      }

      const itemTotal = item.qty * vendor.avgUnitCost;

      vendorMap[vendorId].items.push({
        itemId:item.salesReorderItemaster?.itemasterId,
        name: item.salesReorderItemaster?.itemasterName,
        partnumber: item.salesReorderItemaster?.itemasterNumber,
        brand:item.salesReorderItemaster?.brandName,
        type:item.salesReorderItemaster?.typeName,
        qty: item.qty,
        price: vendor.avgUnitCost
      });

      // accumulate total
      vendorMap[vendorId].totalValue += itemTotal;

    });

  });

  return Object.values(vendorMap);
}

closeSummary() {
  this.showSummary = false;
}

getGrandTotal() {
  return this.vendorSummary.reduce(
    (sum, v) => sum + v.totalValue, 0
  );
}

confirmandsend(){
  // console.log("-----vendorSummary---------",this.vendorSummary);
  this.issubmit = true;
    this.service.saveRfQuotation(this.vendorSummary).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.appService.createToast(`Quotation sent to selected vendors`, 'success');
          this.issubmit = false;
          this.router.navigate(['/access-module/report/reorder-quotation-list']);

}
    });
}
}
