import { Component } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-supplier-list2temp',
  templateUrl: './supplier-list2temp.component.html',
  styleUrls: ['./supplier-list2temp.component.css']
})
export class SupplierList2tempComponent {

    activeTab = 'details';
    showCreateAddressModal: boolean = false;
    showUpdateAddressModal: boolean = false;
    showPaymentModal: boolean = false;
    showUpdatePersonalDetailsModal: boolean = false;
    Country: string = '';
    State: string = '';
    City: string = '';
    Address: string = '';
    Pincode: string = '';
    supplierName: string = '';
    companyName: string = '';
    selectedDisplayName: string = '';
    displayNames: string[] = [];
    constructor(
        public fb: FormBuilder,
        private router: Router) {

    }
    ngOnInit(): void {
        this.updateDisplayNames();
    }

    updateDisplayNames(): void {
        this.displayNames = [this.supplierName, this.companyName].filter(name => name.trim() !== '');
        if (!this.displayNames.includes(this.selectedDisplayName)) {
            this.selectedDisplayName = this.displayNames.length > 0 ? this.displayNames[0] : '';
        }
    }
    toggleCreateAddressModal() {
        this.showCreateAddressModal = !this.showCreateAddressModal;
    }
    toggleUpdateAddressModal() {
        this.showUpdateAddressModal = !this.showUpdateAddressModal;
    }
    togglePaymentModal() {
        this.showPaymentModal = !this.showPaymentModal;
    }
    toggleUpdatePersonalDetailsModal() {
        this.showUpdatePersonalDetailsModal = !this.showUpdatePersonalDetailsModal;
    }
    searchUser = '';
    selectedUser: any = null;
    selectedSupplier: any = null;
    paymentterms: string = '';
    defaultterms: string = '';
    currency: string = '';
    creditAllowed: string = '0';
    vendorList = [
        {
            userId: 1,
            name: 'Bharad',
            companyname: 'BK Company',
            contact: '+91 8129312321'
        },
        {
            userId: 2,
            name: 'Gayathri',
            companyname: 'GG Company',
            contact: '+91 8129123456'
        },
        {
            userId: 3,
            name: 'Jithin',
            companyname: 'JVS Company',
            contact: '+91 8129234567'
        },
    ];
    searchUsers() {
        return this.vendorList.filter((vendor) =>
            vendor.name.toLowerCase().includes(this.searchUser.toLowerCase()) ||
            vendor.companyname.toLowerCase().includes(this.searchUser.toLowerCase()) ||
            vendor.contact.includes(this.searchUser)
        );
    }
    selectSupplier(vendor: any) {
        this.selectedSupplier = vendor;
    }
    initForm() {
    }
    navigateToSupplierCreate() {
        this.router.navigate(['/access-module/purchase/supplier-create']);
    }
}

