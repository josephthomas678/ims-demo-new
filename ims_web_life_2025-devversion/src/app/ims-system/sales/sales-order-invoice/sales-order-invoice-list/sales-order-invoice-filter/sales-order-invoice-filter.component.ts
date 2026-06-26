import { Component, Input, NgModule, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-order-invoice-filter',
  templateUrl: './sales-order-invoice-filter.component.html',
  styleUrls: ['./sales-order-invoice-filter.component.css']
})

export class SalesOrderInvoiceFilterComponent {

  @Input() companyList: any = {};
  @Input() userRoleLevel: any;
  @Input() salesmanList: any = {};
  @Output() handleFilterSalesRequest = new EventEmitter<any>();
  store: any;
  showFilter = false;
  branchList: any;
  defaultDate: any = ''
  salesorderCalendarform!: FormGroup;
  salesorderCalendar: FlatpickrOptions;
  searchLoad: boolean = false;

  filteredsalesInvoiceListParams = {
    'companyId': '',
    'customerType': '',
    'salesorderStartDate': '',
    'salesorderEndDate': '',
    'salesorderInvoiceNumber': '',
    'customerName': '',
    'salesManId': '',
    'salesorderStatus': ''
  }

  salesorderStatusParams = [
    { 'salesorderStatusID': 2, 'salesorderStatus': 'Approved' },
    // { 'salesorderStatusID': 3, 'salesorderStatus': 'Rejected' },
    { 'salesorderStatusID': 4, 'salesorderStatus': 'Invoiced' },
    { 'salesorderStatusID': 5, 'salesorderStatus': 'Completed' },
    // { 'salesorderStatusID': 6, 'salesorderStatus': 'Re-reviewing' },
    { 'salesorderStatusID': 9, 'salesorderStatus': 'Partially Settled' },
    { 'salesorderStatusID': 8, 'salesorderStatus': 'Settled' },
    { 'salesorderStatusID': 10, 'salesorderStatus': 'Payment Pending' },
  ];

  constructor(
    public storeData: Store<any>,
    public router: Router,
    private service: PostAuthService,
    public fb: FormBuilder
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };
    this.salesorderCalendarform = this.fb.group({
      date3: [`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`],
    });
    this.salesorderCalendar = {
      defaultDate: this.defaultDate = `${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`,
      dateFormat: 'Y-m-d',
      mode: 'range',
      position: 'auto left',
    };
    this.DateFilter(`${formatDate(sevenDaysEarlier)} to ${formatDate(today)}`, true);
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value.split('to').map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = endDate;
    } else if (startDate) {
      this.filteredsalesInvoiceListParams['salesorderStartDate'] = startDate;
      this.filteredsalesInvoiceListParams['salesorderEndDate'] = startDate;
    }
    this.retrieve_previousFilter()
  }

  reloadRoute() {
    window.location.reload();
    this.showFilter = true;
  }

  onCompanyChange(companyID: any) {
    this.service.getBranchListByCompany({ "companyId": companyID }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      }
    });
  }

  async initStore() {
    this.storeData
      .select((d) => d.index)
      .subscribe((d) => {
        this.store = d;
      });
  }

  getAllSalesList(type = false) {
    this.searchLoad = true;
    this.handleFilterSalesRequest.emit(this.filteredsalesInvoiceListParams);
    if (!type) sessionStorage.setItem('filteredsalesInvoiceListParams', JSON.stringify(this.filteredsalesInvoiceListParams));
  }

  reset_search(reset = false) {
    this.filteredsalesInvoiceListParams = {
      'companyId': "1",
      'customerType': '',
      'salesorderStartDate': '',
      'salesorderEndDate': '',
      'salesorderInvoiceNumber': '',
      'customerName': '',
      'salesManId': '',
      'salesorderStatus': ''
    }
    this.DateFilter(this.defaultDate, true)
    if (reset) {
      this.getAllSalesList()
      sessionStorage.removeItem('filteredsalesInvoiceListParams');
    };
  }

  retrieve_previousFilter() {
    const storedParams = sessionStorage.getItem('filteredsalesInvoiceListParams');
    if (storedParams) {
      Swal.fire({
        icon: 'warning',
        title: 'Update to earliest filters?',
        text: "This action will update to earliest filters. Do you want to proceed?",
        showCancelButton: true,
        confirmButtonText: 'OK',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        allowOutsideClick: false,
        customClass: {
          popup: 'sweet-alert-popup',
        },
      }).then((result) => {
        if (result.value) {
          const filteredsalesInvoiceListParams = JSON.parse(storedParams);
          this.filteredsalesInvoiceListParams = {
            'companyId': filteredsalesInvoiceListParams.companyId,
            'customerType': filteredsalesInvoiceListParams.customerType,
            'salesorderStartDate': filteredsalesInvoiceListParams.salesorderStartDate,
            'salesorderEndDate': filteredsalesInvoiceListParams.salesorderEndDate,
            'salesorderInvoiceNumber': filteredsalesInvoiceListParams.salesorderInvoiceNumber,
            'customerName': filteredsalesInvoiceListParams.customerName,
            'salesManId': filteredsalesInvoiceListParams.salesManId,
            'salesorderStatus': filteredsalesInvoiceListParams.salesorderStatus,
          }
          this.handleFilterSalesRequest.emit(this.filteredsalesInvoiceListParams);
          this.showFilter = true;
        } else {
          sessionStorage.removeItem('filteredsalesInvoiceListParams');
        }
      });
    }
  }
}