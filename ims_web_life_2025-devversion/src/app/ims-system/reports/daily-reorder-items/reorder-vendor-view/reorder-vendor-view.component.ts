import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';
@Component({
    selector: 'app-reorder-vendor-view',
    templateUrl: './reorder-vendor-view.component.html',
    styleUrls: ['./reorder-vendor-view.component.css'],
})
export class ReorderVendorViewComponent {
    items: any[] = [];
    supplierData: any;
    token: any;
    constructor(private route: ActivatedRoute, private service: PostAuthService) {
        this.route.params.subscribe((params) => {
            console.log('-------token-------', params['token']);
            this.token = params['token'];
            this.getQuotationDetails(this.token);
        });
    }

    getQuotationDetails(token: any) {
        this.service.viewRfQuotationByToken({ token: token }).subscribe((res: any) => {
            if (res.status == 'Success') {
                this.supplierData = res.data;

                this.items = res.data.rfSupplierItems.map((x: any) => ({
                    ...x,
                    id: x.rfqSupplierItemId,
                    name: x.itemaster?.itemasterName || x.rfqSupplierItemsId?.itemaster?.itemasterName,
                    partNumber: x.itemaster?.itemasterNumber || x.rfqSupplierItemsId?.itemaster?.itemasterNumber,
                    brand: x.itemaster?.itemasterBrandId?.brandName || '',
                    type: x.itemaster?.itemAttribute?.[0]?.itemattributeValueId?.attributevalueContent || '',
                    qty: x.rfqSupplierItemQuotedQuantity,
                    rfqSupplierItemQuotedUnitcost: x.rfqSupplierItemQuotedUnitcost || 0,
                    total: x.rfqSupplierItemQuotedTotalCost || 0,
                    rfqSupplierDelDays: x.rfqSupplierDelDays,
                    notes: '',
                    showAlternate: false,
                    showNotes: false,
                    alternates: x.alternateList != null ? x.alternateList : [],
                    rfqSupplierItemAvailQuantity: x.rfqSupplierItemQuotedQuantity,
                }));
            }
        });
    }
    get grandTotal() {
        return this.items.reduce((sum, item) => sum + (item.total || 0), 0);
    }
    calculateTotal(index: number) {
        const item = this.items[index];
        console.log('---------ucost-------', item.rfqSupplierItemQuotedUnitcost);
        console.log('---------qty-------', item.qty);

        item.total = (item.rfqSupplierItemQuotedUnitcost || 0) * (item.qty || 0);
        console.log('---------total-------', item.total);
    }
    toggleAlternate(index: number) {
        this.items[index].showAlternate = !this.items[index].showAlternate;
        this.addAlternate(index);
    }

    toggleNote(index: number) {
        this.items[index].showNotes = !this.items[index].showNotes;
    }

    addAlternate(index: number) {
        this.items[index].alternates.push({
            itemasterName: '',
            itemasterNumber: '',
            brandName: '',
            itemasterBaseprice: 0,
        });
    }

    removeAlternate(i: number, j: number) {
        this.items[i].alternates.splice(j, 1);
    }
    submitQuotation() {
        console.log('Submitting RFQ:', this.items);
        this.service.updateRfQuotationByVendor(this.items).subscribe((res: any) => {
            if (res.status == 'Success') {
                Swal.fire({
                    icon: 'success',
                    title: 'Quotation Submitted',
                    text: 'Your quotation has been submitted successfully.',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#2563eb',
                    allowOutsideClick: false,
                }).then(() => {
                    // Try closing
                    window.open('', '_self');
                    window.close();

                    // Optional fallback
                    setTimeout(() => {
                        window.location.href = 'about:blank';
                    }, 100);
                });
            }
        });

        // call API here
    }
}
