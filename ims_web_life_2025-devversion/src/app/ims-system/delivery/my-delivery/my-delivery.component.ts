import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { debounceTime, Subject, switchMap } from 'rxjs';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-my-delivery',
    templateUrl: './my-delivery.component.html',
    styleUrls: ['./my-delivery.component.css'],
})
export class MyDeliveryComponent implements OnInit {

    @ViewChild('pickupModal') pickupModal!: ModalComponent;
    @ViewChild("viewRowModal") viewRowModal!: ModalComponent;
    salesForm!: FormGroup;
    deliveredFilterForm!: FormGroup;
    companyId: any = '';
    branchId: any = '';
    defaultDate: any;
    salesorderId!: any;
    selectedCustomer: any;
    selectedRow: any;
    userName: any;
    customerInvoiceList: any[] = [];
    deliveredList: any[] = [];
    companyList: any[] = [];
    branchList: any[] = [];
    customerList: any[] = [];
    invoiceList: any[] = [];
    newDeliveryList: any[] = [];
    previewDeliveryList: any[] = [];
    previewDeliveryData: any = {};
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    searchOrderNumber = new Subject<string>();
    searchTransferNumber = new Subject<string>();
    salesorderCalendar: FlatpickrOptions;
    search = "";
    customername: string = '';
    minDate!: string;
    maxDate!: string;
    totalInvoiceAmount: string = '';
    invoiceNumber: string = '';
    invoiceDate: string = '';
    userRoleLevel: number = 1;
    page = 1;
    size = 10;
    totalItems = 0;
    Math = Math;
    userId: string | null = null;
    itemsLoad = false;
    isSubmitForm = false;
    isSavingTrip = false;
    isLoading: boolean = false;
    onSubmit: boolean = false;

    invoiceTypeOptions = [
        { label: 'Invoices', value: 0 },
        { label: 'Sales Orders', value: 3 },
        { label: 'Purchase', value: 1 },
        { label: 'Pick & Drop', value: 4 },
        { label: 'Collection', value: 5 },
        { label: 'Branch Transfer', value: 2 },
        { label: 'Miscellaneous', value: 6 },
    ];

    invoiceTypeMap: { [key: number]: string } = {
        0: 'Sales',
        1: 'Purchase',
        2: 'Branch Transfer',
    };

    invoiceStatusMap: { [key: number]: string } = {
        0: 'Picked Up',
        1: 'Delivered',
    };

    invoiceListParams = {
        userId: '',
        salesorderStartDate: '',
        salesorderEndDate: '',
        page: 1,
        size: 20,
    };

    cols: any[] = [
        { field: 'sequence', title: 'Delivery No', slot: 'sequence' },
        { field: 'assignee', title: 'Delivered By', slot: 'userId' },
        { field: 'status', title: 'Status', slot: 'status' },
        { field: 'createdOn', title: 'Date', slot: 'createdOn' },
        { field: 'distance', title: 'Distance', slot: 'distance' },
        { field: 'timeTaken', title: 'Time Taken', slot: 'timeTaken' },
        { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' }
    ];

    deliveryItems: any = {
        invoiceNumber: '',
        invoiceType: 1,
        deleteFlag: false,
    };

    constructor(
        public fb: FormBuilder,
        private service: PostAuthService,
        private appService: AppService) {
        const today = new Date();
        const sevenDaysEarlier = new Date();
        sevenDaysEarlier.setDate(today.getDate());
        this.defaultDate = null;
        this.deliveredFilterForm = this.fb.group({
            date3: [null],
        });
        this.salesorderCalendar = {
            defaultDate: '',
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        this.salesForm = this.fb.group({
            deliveryCompany: [Object, [Validators.required]],
            deliveryCompanyId: [null, [Validators.required]],
            deliveryDriver: [null],
            deliverypickupLocation: ['', [Validators.required]],
            deliverydropLocation: ['', [Validators.required]],
            deliveryItems: [[], [Validators.required]],
        });
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        const userName = (atob(atob(atob(localStorage.getItem('userName') || ''))));
        this.userName = userName;
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.salesForm.patchValue({
                deliveryCompanyId: this.companyId,
            });
        }
    }

    ngOnInit(): void {
        this.userId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
        const today = new Date();
        const formattedToday = this.formatDate(today);
        this.deliveredFilterForm = this.fb.group({
            date3: [`${formattedToday} to ${formattedToday}`],
        });
        this.salesorderCalendar = {
            defaultDate: `${formattedToday} to ${formattedToday}`,
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
        };
        this.invoiceListParams['salesorderStartDate'] = formattedToday;
        this.invoiceListParams['salesorderEndDate'] = formattedToday;
        this.filterDeliveredList();
        this.minDate = today.toISOString().split('T')[0];
        const maxDate = new Date();
        maxDate.setFullYear(today.getFullYear() + 1);
        this.maxDate = maxDate.toISOString().split('T')[0];
        this.getAllCompanyList();
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((invoiceNumber) => {
                    return this.service.getAllInvoiceListBycompanyId({
                        companyId: this.salesForm.value.deliveryCompanyId,
                        invoiceNumber,
                        type: 0,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.customerInvoiceList = rdata.data.map((invoice: any) => ({
                        ...invoice,
                        customerDisplayName:
                            invoice?.salesorderCustomer.customerType === 1
                                ? this.capitalize(invoice?.salesorderCustomer.customerCompanyName)
                                : this.capitalize(invoice?.salesorderCustomer.customerContactName),
                    }));
                }
            });
        this.searchOrderNumber
            .pipe(
                debounceTime(300),
                switchMap((invoiceNumber) => {
                    return this.service.getAllInvoiceListBycompanyId({
                        companyId: this.salesForm.value.deliveryCompanyId,
                        invoiceNumber,
                        type: 1,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.customerInvoiceList = rdata.data.map((invoice: any) => ({
                        ...invoice,
                        customerDisplayName:
                            invoice?.salesorderCustomer.customerType === 1
                                ? this.capitalize(invoice?.salesorderCustomer.customerCompanyName)
                                : this.capitalize(invoice?.salesorderCustomer.customerContactName),
                    }));
                }
            });
        this.searchTransferNumber
            .pipe(
                debounceTime(300),
                switchMap((transferNumber) => {
                    return this.service.getBranchTransferListBycompanyId({
                        companyId: this.salesForm.value.deliveryCompanyId,
                        transferNumber,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.customerInvoiceList = rdata.data;
                }
            });
    }

    toUpperCase(text: string): string {
        return text.toUpperCase();
    }

    capitalize(userName: string): string {
        return userName.charAt(0).toUpperCase() + userName.slice(1);
    }

    onItemChange($event: any): void {
        const InvoiceNumber = $event.target.value;
        if (this.previousValues !== InvoiceNumber) {
            this.previousValues = InvoiceNumber;
            this.searchSubject.next(InvoiceNumber);
        }
    }

    onOrderNumbetrChange($event: any): void {
        const InvoiceNumber = $event.target.value;
        if (this.previousValues !== InvoiceNumber) {
            this.previousValues = InvoiceNumber;
            this.searchOrderNumber.next(InvoiceNumber);
        }
    }

    onTransferNumbetrChange($event: any): void {
        const InvoiceNumber = $event.target.value;
        if (this.previousValues !== InvoiceNumber) {
            this.previousValues = InvoiceNumber;
            this.searchTransferNumber.next(InvoiceNumber);
        }
    }

    onTypechange() {
        this.customerInvoiceList = [];
    }

    openViewModal(deliveryId: any): void {
        this.service.getPreviewDeliveryItemsById({ deliveredId: deliveryId }).subscribe(
            (rData: any) => {
                if (rData.status === "Success") {
                    this.previewDeliveryData = rData.data;
                    this.previewDeliveryList = rData.data.deliveryItems;
                    this.viewRowModal.open();
                }
            }
        );
    }

    trackByIndex(index: number, item: any): number {
        return index;
    }

    onCompanyChange($event: any) {
        this.selectedCustomer = null;
        this.salesForm.patchValue({
            salesorderBranchId: '',
            salesorderBranch: '',
            salesorderType: '',
        });
        this.customerList = [];
        this.branchList = [];
        const selectedCompany = this.companyList.find((comp) => comp.companyId === Number($event));
        this.companyId = $event;
        this.salesForm.patchValue({ deliveryCompany: selectedCompany });
        if ($event) {
            this.getCustomerListByCompanyId($event);
        }
    }

    getAllCompanyList() {
        this.service.get_organization_details().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data.organisationCompanys;
                if (this.userRoleLevel == 5) {
                    this.onCompanyChange(this.companyId);
                }
            }
        });
    }

    formatDate(date: Date): string {
        return date.toISOString().split('T')[0];
    }

    togglePickupModal(status: number, invoice?: any): void {
        this.newDeliveryList = [];
        this.deliveryItems = {
            invoiceNumber: '',
            invoiceType: 1,
            deleteFlag: false,
        };
        this.pickupModal.open();
    }

    onSalesOrderNumberChange($event: any): void {
        if (this.salesForm.get('invoiceType')?.value === 1) {
            return;
        }
        const selectedItemID = $event;
        if (selectedItemID) {
            this.service.getAllSalesDetailsById({ salesorderId: selectedItemID }).subscribe((rData: any) => {
                if (rData.status === 'Success') {
                    const orderData = rData.data;
                    const customer = orderData.salesorderCustomer;
                    this.customername = customer?.customerType === 1 ? customer?.customerCompanyName : customer?.customerContactName;
                    const invoiceTotalAmount = (orderData.salesorderTotal + orderData.salesorderVAT - (orderData.salesorderDiscount || 0)).toFixed(2);
                    this.totalInvoiceAmount = invoiceTotalAmount;
                    this.invoiceNumber = orderData.salesorderInvoiceNumber;
                    this.invoiceDate = orderData.salesorderCreatedOn;
                    this.salesForm.patchValue({
                        salesorderId: orderData.salesorderId,
                        salesorderInvoiceNumber: orderData.salesorderInvoiceNumber,
                        salesorderCustomerId: customer?.customerId,
                        salesorderCustomer: customer,
                    });
                }
            });
        }
    }

    markAsDeliveryStatus(status: number, invoice?: any): void {
        if (!invoice?.deliveryId) {
            this.appService.createToast('Invoice number and type are required', 'warning');
            return;
        }
        const actionText = status === 0 ? 'pick up' : 'deliver';
        Swal.fire({
            title: 'Are you sure?',
            text: `Do you want to mark invoice "${invoice?.sequence}" as ${actionText}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: `Yes, ${actionText} it`,
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                        (position) => {
                            const lat = position.coords.latitude;
                            const lng = position.coords.longitude;
                            const locationString = `${lat},${lng}`;
                            const payload: any = {
                                deliveryId: invoice?.deliveryId,
                                status,
                            };
                            if (status === 0) {
                                payload.pickupLocation = locationString;
                            } else if (status === 1) {
                                payload.dropoffLocation = locationString;
                            }
                            this.isLoading = true;
                            this.service.sendDeliveryById(payload).subscribe({
                                next: (rData: any) => {
                                    this.isLoading = false;
                                    if (rData.status === 'Success') {
                                        const msg = status === 0 ? 'Marked as Picked Up' : 'Marked as Delivered';
                                        this.appService.createToast(msg, 'success');
                                        if (status === 0) {
                                            this.filterDeliveredList();
                                        } else if (status === 1 && invoice) {
                                            invoice.disableDeliver = true;
                                            this.filterDeliveredList();
                                        }
                                        if (!invoice) {
                                            this.salesForm.reset();
                                            this.customername = '';
                                            this.invoiceNumber = '';
                                            this.invoiceDate = '';
                                            this.totalInvoiceAmount = '';
                                        }
                                    } else {
                                        this.appService.createToast('Update failed', 'error');
                                    }
                                },
                                error: (error) => {
                                    this.isLoading = false;
                                    if (error.status === 409) {
                                        const rawMsg = error.error?.errMessage || 'This invoice is already marked';
                                        const msg = rawMsg.split(' (')[0];
                                        this.appService.createToast(msg, 'warning');
                                    } else {
                                        this.appService.createToast('Server error while updating', 'error');
                                    }
                                },
                            });
                        },
                        () => {
                            this.appService.createToast('Location access denied', 'error');
                        }
                    );
                } else {
                    this.appService.createToast('Geolocation not supported', 'error');
                }
            }
        });
    }

    onSearchChange() {
        this.page = 1;
        this.filterDeliveredList();
    }

    filterDeliveredList() {
        this.itemsLoad = true;
        const params = {
            salesorderStartDate: this.invoiceListParams['salesorderStartDate'],
            salesorderEndDate: this.invoiceListParams['salesorderEndDate'],
            userId: this.userId,
            page: this.page || 1,
            size: this.size,
            search: this.search || ''
        };
        this.service.getDeliveredInvoices(params).subscribe((res: any) => {
            this.deliveredList = (res.data.items || [])
                .map((item: any) => ({
                    ...item,
                    disableDeliver: item.status === 1,
                }));
            this.totalItems = res.data.totalElements;
            this.itemsLoad = false;
        });
    }

    onPageChange(event: any) {
        if (event.current_page === this.page && event.pagesize === this.size) return;
        this.page = event.current_page;
        this.size = event.pagesize || this.size;
        this.filterDeliveredList();
    }

    getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371;
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    deg2rad(deg: number): number {
        return deg * (Math.PI / 180);
    }

    calculateDeliveryDistance(pickup: string, dropoff: string): string {
        if (!pickup || !dropoff) return 'N/A';
        const [lat1, lon1] = pickup.split(',').map(Number);
        const [lat2, lon2] = (dropoff ?? "").toString().split(',').map(Number);
        const km = this.getDistanceKm(lat1, lon1, lat2, lon2);
        return `${km.toFixed(2)} km`;
    }

    calculateTimeTaken(pickupTime: string | Date, dropoffTime: string | Date): string {
        const start = new Date(pickupTime).getTime();
        const end = new Date(dropoffTime).getTime();
        const diffMs = end - start;
        if (diffMs < 0) return 'Invalid time range';
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);
        return `${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
    }

    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
        if (startDate && endDate) {
            this.invoiceListParams['salesorderStartDate'] = startDate;
            this.invoiceListParams['salesorderEndDate'] = endDate;
        } else if (startDate) {
            this.invoiceListParams['salesorderStartDate'] = startDate;
            this.invoiceListParams['salesorderEndDate'] = startDate;
        }
        this.filterDeliveredList();
    }

    addinvoiceItem() {
        // if (this.deliveryItems.invoiceType != null && this.deliveryItems.invoiceType != "") {
        //   if (this.deliveryItems.invoiceNumber != null && this.deliveryItems.invoiceNumber != "") {
        //     this.newDeliveryList.push(this.deliveryItems);
        //     this.deliveryItems = {
        //       invoiceNumber: "",
        //       invoiceType: 1,
        //       deleteFlag: false
        //     };
        //   } else {
        //     this.appService.createToast('Please Enter Document Number.', 'warning');
        //   }
        // } else {
        //   this.appService.createToast('Please Select Document Type.1', 'warning');
        // }
        if (this.deliveryItems.invoiceType !== null && this.deliveryItems.invoiceType !== undefined) {
            if (this.deliveryItems.invoiceNumber && this.deliveryItems.invoiceNumber !== '') {
                if (this.deliveryItems.invoiceType == 5) {
                    const customer = this.customerList.find(
                        c => c.customerId === this.deliveryItems.invoiceNumber
                    );
                    this.deliveryItems.customerName = customer
                        ? customer.customerDisplayName
                        : this.deliveryItems.invoiceNumber;
                }
                this.newDeliveryList.push(this.deliveryItems);
                this.deliveryItems = {
                    invoiceNumber: '',
                    invoiceType: 1,
                    deleteFlag: false,
                };
            } else {
                this.appService.createToast('Please Enter Document Number.', 'warning');
            }
        } else {
            this.appService.createToast('Please Select Document Type.', 'warning');
        }
    }

    deleteInvoiceItem(index: number): void {
        Swal.fire({
            title: 'Are you sure?',
            text: 'Do you want to remove this item?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                this.newDeliveryList.splice(index, 1);
                this.appService.createToast('Item deleted successfully', 'success');
            }
        });
    }

    saveTrip() {
        this.onSubmit = true;
        if (this.isSavingTrip) return;
        this.isSavingTrip = true;
        if (this.newDeliveryList.length > 0) {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    const locationString = `${lat},${lng}`;
                    this.salesForm.patchValue({
                        deliverypickupLocation: locationString,
                        deliverydropLocation: '',
                        deliveryItems: this.newDeliveryList,
                    });
                    this.service.saveDeliveryItemData(this.salesForm.value).subscribe((rData) => {
                        if (rData.status != 'success') {
                            this.onSubmit = false;
                            this.newDeliveryList = [];
                            this.deliveryItems = {
                                invoiceNumber: '',
                                invoiceType: 1,
                                deleteFlag: false,
                            };
                            this.pickupModal.close();
                            this.appService.createToast("Marked as Picked Up", "success");
                            this.filterDeliveredList();
                        } else {
                            this.onSubmit = false;
                            this.appService.createToast("Could'nt save ride, Please try again", 'warning');
                        }
                        this.isSavingTrip = false;
                    });
                });
            } else {
                this.onSubmit = false;
                this.appService.createToast('Need location permission', 'warning');
                this.isSavingTrip = false;
            }
        } else {
            this.onSubmit = false;
            this.appService.createToast('Atleast one item needed', 'warning');
            this.isSavingTrip = false;
        }
    }

    getCustomerListByCompanyId(company_id: any) {
        this.service.getCustomerListByCompanyId({ companyId: company_id }).subscribe((rData: any) => {
            if (rData.status == "Success") {
                this.customerList = rData.data
                    .filter((customer: any) => customer.customerStatusFlag === false)
                    .map((customer: any) => {
                        const customerName =
                            customer.customerType === 1
                                ? this.toUpperCase(customer.customerCompanyName)
                                : this.toUpperCase(customer.customerContactName);
                        return {
                            ...customer,
                            customerId: customer.customerId,
                            customerDisplayName: `${customerName}`,
                        };
                    });
            }
        });
    }

    onCustomerChange($event: any, item?: any) {
        if (item) {
            item.invoiceNumber = $event;
        }
    }
}
