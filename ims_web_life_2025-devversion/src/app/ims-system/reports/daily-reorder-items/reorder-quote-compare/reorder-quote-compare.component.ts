import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
@Component({
  selector: 'app-reorder-quote-compare',
  templateUrl: './reorder-quote-compare.component.html',
  styleUrls: ['./reorder-quote-compare.component.css']
})
export class ReorderQuoteCompareComponent {

  vendors:any[] = [];
alternateList:any[]=[];
selectedAlternates: any[] = [];
selectedItemId:any;
selectedVendorId:any;
selectedItemIndex:any;
selectedQuoteIndex:any;
currentQuote: any = null;
items:any[] = [];
selectedAlt: any = null;
rfqData = {
  "rfQuotationNumber":"RFQ-001",
  "rfQuotationDate":"",
  "rfQuotationDeadLineDate":"",
  "companyId":1
}
selectedCount = 0;
totalAmount = 0;
rfqId:any;
groupedAlternates:any;
@ViewChild('alternateModal') alternateModal !: ModalComponent;
    constructor(
      private route: ActivatedRoute,
    private service: PostAuthService,private router: Router,public appService: AppService) {

          this.route.queryParams.subscribe(params => {
            const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['rfqId']), environment.secret_key);
             this.rfqId = bytes.toString(CryptoJS.enc.Utf8);
          });

        this.getQuotationDetails(this.rfqId);
    }


    getQuotationDetails(rfqId:any){

          this.service.viewRfQuotationByRfqId({ "rfqId": rfqId }).subscribe((res: any) => {
            if (res.status == 'Success') {
              this.vendors = [];
              this.rfqData.companyId = res.data.companyId;
              this.rfqData.rfQuotationNumber = res.data.rfQuotationNumber;
              this.rfqData.rfQuotationDate = res.data.rfQuotationDate;
              const date = new Date(res.data.rfQuotationDate);
              date.setDate(date.getDate() + 7);

              this.rfqData.rfQuotationDeadLineDate = date.toISOString();;
              const vendorMap = new Map();

              res.data.rfQuotationItems.forEach((item: { rfQuotationItems: any[]; }) => {
                item.rfQuotationItems.forEach(q => {

                  const supplier = q.rfSupplierItems?.rfqSupplierMasterId;
                  
                  if (supplier && !vendorMap.has(supplier.supplierId)) {
                    vendorMap.set(supplier.supplierId, {
                      id: supplier.supplierId,
                      name: supplier.supplierDisplayName,
                      short: supplier.supplierDisplayName?.substring(0, 2).toUpperCase(),
                      total: 0,
                      days: '—'
                    });
                  }

                });
              });

              this.vendors = Array.from(vendorMap.values());

              this.items = res.data.rfQuotationItems.map((item: { rfQuotationItems: any[]; rfqItemId: any; rfqItemasterId: {
                itemasterId: any; itemasterName: any; itemasterNumber: any; brandName:any;typeName:any; 
}; rfqItemReqQuantity: any; }) => {

                const quotesMap = new Map();

                // Map supplier quotes
                item.rfQuotationItems.forEach(q => {
                  const supplierId = q.rfSupplierItems?.rfqSupplierId;
                  if (supplierId) {
                    quotesMap.set(supplierId, {
                      vendorId: supplierId,
                      unit: q.rfqSupplierItemQuotedUnitcost ?? null,
                      total: q.rfqSupplierItemQuotedTotalCost ?? null,
                      availableQty:q.rfqSupplierItemAvailQuantity,
                      days: q.rfqSupplierDelDays ?? null,
                      alternates:q.alternates!=null?q.alternates:[],
                      isAlternate:q.alternates!=null?true:false
                    });
                  }
                });

                // Ensure ALL vendors exist (even if no quote)
                const quotes = this.vendors.map(v => {
                  return quotesMap.get(v.id) || {
                    vendorId: v.id,
                    unit: '-',
                    total: '-',
                    days: '—'
                  };
                });
                
                return {
                  id: item.rfqItemId,
                  purchaseorderitemId: item.rfqItemasterId,
                  purchaseitemUnitcost:0,
                  name: item.rfqItemasterId?.itemasterName,
                  brand:item.rfqItemasterId?.brandName,
                  type:item.rfqItemasterId?.typeName,
                  part: item.rfqItemasterId?.itemasterNumber,
                  purchaseitemQuantity: item.rfqItemReqQuantity,
                  quotes: quotes
                };
              });
             console.log("----iyems---",this.items)
            }
          });

}

isBestPrice(item: any, price: number | string | null) {

  // ❌ Ignore invalid values
  if (price === null || price === undefined || price === '-' || price === '') {
    return false;
  }

  const numericPrice = Number(price);

  if (isNaN(numericPrice)) return false;

  // ✅ Extract valid numeric prices
  const prices = item.quotes
    .map((q: any) => Number(q.unit))
    .filter((p: number) => !isNaN(p));

  if (!prices.length) return false;

  const minPrice = Math.min(...prices);

  return numericPrice === minPrice;
}

isSelected(item: any, vendorId: number) {
  return Number(item.selectedVendor) === Number(vendorId);
}

selectVendor(item: any, quote: any) {
  console.log("--------------item-----------",item);
  item.selectedVendor = quote.vendorId;
  item.purchaseitemUnitcost = quote.unit;
}

groupItemsByVendor() {

  const vendorMap = new Map<number, any>();

  this.items.forEach(item => {

    const vendorId = item.selectedVendor;

    if (!vendorId) return; // skip if not selected

    // find selected quote
    const selectedQuote = item.quotes.find(
      (q: any) => q.vendorId === vendorId
    );

    console.log("-----vendorrr--r--r-r-----",item);
    if (!vendorMap.has(vendorId)) {
      vendorMap.set(vendorId, {
        vendorId: vendorId,
        items: []
      });
    }
console.log("----------quoted-----",selectedQuote);
    vendorMap.get(vendorId).items.push({
      itemId: item.purchaseorderitemId,
      name: item.name,
      part: item.part,
      qty: item.purchaseitemQuantity,
      unit: selectedQuote?.unit,
      total: selectedQuote?.total,
      days: selectedQuote?.days
    });

  });

  return Array.from(vendorMap.values());
}
createPOPayload() {
  const grouped = this.groupItemsByVendor();
  console.log("--------rfq-------",this.rfqData);
  console.log("--------grouped-------",grouped);
  return grouped.map(vendor => ({
    supplierId: vendor.vendorId,
    companyId:this.rfqData.companyId,
    purchaseItems: vendor.items.map((i: { itemId: any; qty: any; unit: any; total: any; }) => ({
      purchaseorderitemId: i.itemId,
      purchaseitemQuantity: i.qty,
      purchaseitemUnitcost: i.unit,
      totalCost: i.total
    }))
  }));
}
generatePO(){
    const payload = this.createPOPayload();

  console.log("---------items--------",payload);
   localStorage.removeItem("selectedPO");
   localStorage.removeItem("groupedAlternates");
   localStorage.setItem("poSummary", btoa(btoa(JSON.stringify(payload))));
   this.router.navigate(['/access-module/report/view-reorder-po-summary']);
  // this.service.createRFQOrder(payload).subscribe(res => {
  //   if (res.status === 'Success') {
  //         this.appService.createToast(`Purchase Orders Created For selected vendors`, 'success');
  //         // this.issubmit = false;
  //         this.router.navigate(['/access-module/purchase/purchase-list']);
  //   }
  // });
}
showalternates(data:any,item:any,vendorId:any,itemIndex:number,quoteIndex:any){
  console.log("----------item--------",item);
  this.selectedItemId = item?.purchaseorderitemId;
  this.selectedVendorId = vendorId;
  this.selectedItemIndex = itemIndex;
  this.selectedQuoteIndex = quoteIndex;
  this.alternateList = data;
  this.alternateModal.open();
}
showSelectedalternates(alternates: any[], quote: any) {
  this.alternateList = alternates;
  // this.currentQuote = quote;

  // preload already selected
  // this.selectedAlternates = quote.selectedAlternates
  //   ? [...quote.selectedAlternates]
  //   : [];

  this.alternateModal.open();
}
selectAlternate(alt: any) {
  this.selectedAlt = alt;
}
applyAlternates() {

 
  if(this.selectedAlternates.length>0){
  this.items[this.selectedItemIndex].selectedVendor = this.selectedVendorId;
    this.items[this.selectedItemIndex].quotes[this.selectedQuoteIndex].selectedVendor = this.selectedVendorId;
  }else{
      this.items[this.selectedItemIndex].selectedVendor = null;
    this.items[this.selectedItemIndex].quotes[this.selectedQuoteIndex].selectedVendor = null;
  }
  
  this.alternateModal.close();
}
isAltSelected(alt: any): boolean {
  return this.selectedAlternates.some(
    a => a.itemasterNumber === alt.itemasterNumber
  );
}
toggleAlternate(alt: any) {
  const index = this.selectedAlternates.findIndex(
    a => a.itemasterNumber === alt.itemasterNumber
  );

  if (index > -1) {
    this.selectedAlternates.splice(index, 1);
  } else {
    console.log("-alt[index]---",alt);
    alt.item = this.selectedItemId;
    alt.supplierId = this.selectedVendorId;
    this.selectedAlternates.push(alt);
  }
  this.items[this.selectedItemIndex].quotes[this.selectedQuoteIndex].selectedAlternates=this.selectedAlternates;
  console.log("--------selected alternates----",this.selectedAlternates);
}
mapSpares(){
   console.log("--------selected alternates--map--",this.selectedAlternates);
   const payload = this.createPOPayload();
   localStorage.removeItem("selectedPO");
   localStorage.setItem("selectedPO", btoa(btoa(JSON.stringify(payload))));
   console.log("-------payload-------",payload);
   this.groupedAlternates =this.groupAlternates(this.selectedAlternates);
   localStorage.removeItem("groupedAlternates");
   localStorage.setItem("groupedAlternates", btoa(btoa(JSON.stringify(this.groupedAlternates))));
   this.router.navigate(['/access-module/report/reorder-alternates-list']);
}

groupAlternates(data: any[]) {
  const map = new Map<number, any>();
console.log("-----data----",)
  data.forEach((alt) => {
    const itemId = alt.item?.itemasterId;
console.log("-----alt----",alt);
    if (!map.has(itemId)) {
      map.set(itemId, {
        item: alt.item,
        alternates: [],
        supplierId:alt.supplierId
      });
    }

    map.get(itemId).alternates.push(alt);
  });

  return Array.from(map.values());
}
}
