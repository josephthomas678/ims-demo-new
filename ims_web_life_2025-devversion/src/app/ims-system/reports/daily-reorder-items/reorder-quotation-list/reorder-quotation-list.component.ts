import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import { ModalComponent } from 'angular-custom-modal';
@Component({
  selector: 'app-reorder-quotation-list',
  templateUrl: './reorder-quotation-list.component.html',
  styleUrls: ['./reorder-quotation-list.component.css']
})
export class ReorderQuotationListComponent {
@ViewChild('VendorLinkModal') VendorLinkModal!: ModalComponent;
  rfqList:any;
  filters:any;
  summary:any;
  selectedCompanyId:any;
vendors: any[] = [];
filteredVendors: any[] = [];
searchText = '';
  constructor(private service: PostAuthService,public appService: AppService,private router: Router) {
    this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
    this.getRFQList(this.selectedCompanyId);
  }



  getRFQList(companyId:any){

    this.service.getRfQuotationList({"companyId":companyId}).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.rfqList = rData.data;
}
    });
}
navigateToViewPage(rfqId:any){
  const encryptedSupplierId = CryptoJS.AES.encrypt(String(rfqId), environment.secret_key).toString();
  this.router.navigate(['/access-module/report/reorder-quotation-compare/'], { queryParams: { rfqId: encryptedSupplierId } });
}

copyLink(link: string) {
  navigator.clipboard.writeText(link).then(() => {
    this.appService.createToast('Copied to clipboard!', 'success');
  });
}
viewVendors(rfqId:any){

    this.service.getRfQuotationVendorDetailsByRfqId({"rfqId":rfqId}).subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.vendors = rData.data.map((item: { rfqSupplierRespondedOn: any; rfqSupplierViewedOn: any; expired: any; rfqSupplierId: any; rfqSupplierMasterId: {
            supplierWhatsapp: any; supplierDisplayName: any; 
}; rfqSupplierEmail: any; url: any; }) => {

              let status = 'Pending';

              if (item.rfqSupplierRespondedOn) {
                status = 'Responded';
              } else if (item.rfqSupplierViewedOn) {
                status = 'Viewed';
              }

              if (item.expired) {
                status = 'Expired';
              }

              return {
                id: item.rfqSupplierId,
                name: item.rfqSupplierMasterId?.supplierDisplayName || 'N/A',
                email: item.rfqSupplierEmail,
                link: item.url,
                status: status,
                phone:item.rfqSupplierMasterId?.supplierWhatsapp
              };
            });

  this.filteredVendors = [...this.vendors];
          this.VendorLinkModal.open();
}
    });


  
}

onSearchChange() {
  const value = this.searchText.toLowerCase();

  this.filteredVendors = this.vendors.filter(vendor =>
    vendor.name.toLowerCase().includes(value) ||
    vendor.email.toLowerCase().includes(value) ||
    vendor.link.toLowerCase().includes(value)
  );
}
copyAllLinks() {
  const allLinks = this.vendors.map(v => v.link).join('\n');
  navigator.clipboard.writeText(allLinks);
}

sendWhatsApp(vendor: any) {
console.log("--------vendor-----",vendor);
  const message =
`Hello ${vendor.name},

Please submit your quotation using the link below:

${vendor.link}`;

  // remove spaces/special chars if needed
  const phone = vendor.phone?.replace(/\D/g, '');
console.log("--------vendor-phone----",phone);
  window.open(
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
    '_blank'
  );
}
}
