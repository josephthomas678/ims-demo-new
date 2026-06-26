import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-sales-quotation-update',
  templateUrl: './sales-quotation-update.component.html',
  styleUrls: ['./sales-quotation-update.component.css']
})
export class SalesQuotationUpdateComponent implements OnInit {

  quotationEditForm!: FormGroup;
  isSubmitForm = false;
  isLoading: boolean = true;
  activeTab = 'details';
  selectedCustomer: any;
  shippingAddress: string = '';
  contactNumber: string = '';
  emailId: string = '';
  quotationNumber: string = '';
  customerList: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  salesquotationId!: any;
  quotationDetails: any[] = [];
  quotationsalesitems: any[] = [];
  allSalesAvailabilityList: any = [];
  brandList: any[] = [];
  typeList: any[] = [];
  itemList: any[] = [];
  partnoSearch: string = 'itemasterNumber';
  previousValues: { [key: number]: string } = {};
  isPrint: boolean = false;

  constructor(
    public fb: FormBuilder,
    public itemasterService: ItemMasterService,
    private appService: AppService,
    private router: Router,
    private route: ActivatedRoute,
    private service: PostAuthService,) {
    this.quotationEditForm = this.fb.group({
      salesquotationId: [''],
      salesquotationNumber: [''],
      salesquotationCustomer: [Object],
      salesquotationCustomerId: ['', [Validators.required]],
      salesquotationCompany: [Object],
      salesquotationCompanyId: ['', [Validators.required]],
      salesquotationBranch: [Object],
      salesquotationBranchId: ['', [Validators.required]],
      salesquotationItems: [[]],
      salesquotationType: [''],
      salesquotationStatus: [''],
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const bytes = CryptoJS.AES.decrypt(decodeURIComponent(params['salesquotationId']), environment.secret_key);
      this.salesquotationId = bytes.toString(CryptoJS.enc.Utf8);
    });
    this.getQuotationDetailsById();
    this.registerHotkey();
    this.getAllCompanyList();
    this.getAllBrandList();
    this.getAllTypeList();
    this.onItemChange(0, 1);
    this.getAllAvailabilityList();
    this.addItemSpare();
  }

  onItemChange(event: any, index: number): void {
    const partNumber = event?.target?.value || '';
    if (this.previousValues[index] !== partNumber) {
      this.previousValues[index] = partNumber;
      this.itemasterService.getUniqueItemMasterListByBranchId({
        companyId: this.quotationEditForm.value.salesquotationCompanyId,
        partNumber: partNumber
      }).subscribe((rdata: any) => {
        if (rdata.status === 'Success') {
          this.itemList = rdata.data.map((item: any) => {
            return {
              ...item,
              itemmasterId: item.itemasterId,
              itemmasterNumber: this.capitalize(item.itemmasterNumber),
            };
          });
        }
      });
    }
  }

  getQuotationDetailsById() {
    this.service.get_quotation_details_by_id({ "salesquotationId": this.salesquotationId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        const {
          salesquotationId,
          salesquotationNumber,
          salesquotationCustomer,
          salesquotationCompany,
          salesquotationBranch,
          salesquotationType,
          salesquotationStatus,
          salesquotationItems
        } = rData.data;
        this.selectedCustomer = rData.data.salesquotationCustomer;
        this.quotationNumber = salesquotationNumber;
        this.onCompanyChange(salesquotationCompany.companyId);
        this.onCustomerChange(salesquotationCustomer.customerId);
        this.quotationEditForm.patchValue({
          salesquotationId,
          salesquotationNumber,
          salesquotationCustomer,
          salesquotationCustomerId: salesquotationCustomer.customerId,
          salesquotationCompany,
          salesquotationCompanyId: salesquotationCompany.companyId,
          salesquotationBranch,
          salesquotationBranchId: salesquotationBranch.branchId,
          salesquotationType,
          salesquotationStatus,
          salesquotationItems
        });
        this.quotationsalesitems = salesquotationItems.map((item: any) => ({
          ...item,
          salesquotationItemTypes: item.salesquotationItemTypes.map((type: any) => ({
            ...type,
            sqtypeAvailabiltyId: type.sqtypeAvailabilty.salesAvailabilityId,
            sqtypeBrandId: type.sqtypeBrand.brandId,
            sqtypeTypeId: type.sqtypeType.itemTypeId,
            sqtypeDiscount: 0
          }))
        }));
      }
      setTimeout(() => {
        this.isLoading = false;
      }, 600);
    });
  }

  getAllCompanyList() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
      } else {
      }
    });
  }

  onCompanyChange($event: any) {
    const selectedCompany = this.companyList.find(comp => comp.companyId === $event);
    this.quotationEditForm.patchValue({ salesquotationCompany: selectedCompany });
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      } else {
      }
    });
    this.service.getCustomerListByCompanyId({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.customerList = rData.data;
        this.customerList = rData.data.map((customer: any) => {
          return {
            ...customer,
            customerId: customer.customerId,
            customerName: customer.customerContacts.length > 0 ? this.toUpperCase(customer.customerContacts.find((contact: any) => contact.customerContactPrimary === "1")['customerContactName']) : "",
          };
        });
      } else {
      }
    });
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  onCustomerChange(customerId: any): void {
    const selectedCustomer = this.customerList.find(cust => cust.customerId === customerId);
    this.quotationEditForm.patchValue({ salesquotationCustomer: selectedCustomer });
    this.service.getCustomerDetailsById({ "customerId": customerId }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.selectedCustomer = rData.data;
        const primaryContact = this.selectedCustomer.customerContacts?.find(
          (contact: { customerContactPrimary: string }) => contact.customerContactPrimary === "1"
        );
        this.contactNumber = primaryContact?.customerContactPhone || 'Not available';
        this.emailId = primaryContact?.customerContactEmail || 'Not available';
        const address = this.selectedCustomer.customerAddress?.[0]?.custAddressDetails;
        this.shippingAddress = address || 'Address not available';
        const paymentMethod = this.selectedCustomer.customerPaymentMethod;
        this.quotationEditForm.patchValue({
          salesquotationType: paymentMethod === 1 ? 1 : 0
        });
      } else {
        this.contactNumber = 'Not available';
        this.emailId = 'Not available';
        this.shippingAddress = 'Address not available';
        this.quotationEditForm.patchValue({
          salesquotationType: ''
        });
      }
    });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId === $event);
    this.quotationEditForm.patchValue({ salesquotationBranchId: $event, salesquotationBranch: selectedBranch });
  }

  addItemTypeSpare(row_data: any) {
    let index = row_data.salesquotationItemTypes.length - 1;
    if (index >= 0) {
      if (row_data.salesquotationItemTypes[index].sqtypeBrand == 0 ||
        row_data.salesquotationItemTypes[index].sqtypeType == '0' ||
        row_data.salesquotationItemTypes[index].sqtypeUnitcost == 0) {
        this.appService.createToast('Please fill all item details', 'danger');
      } else {
        row_data.salesquotationItemTypes.push({
          sqtypeBrand: null,
          sqtypeBrandId: null,
          sqtypeType: null,
          sqtypeTypeId: null,
          sqtypeAvailabilty: null,
          sqtypeAvailabiltyId: null,
          sqtypeUnitcost: 0,
          sqtypeDiscount: 0,
          sqtypedeleteFlag: 0,
          isNewTypeRowAdded: true
        });
      }
    } else {
      row_data.salesquotationItemTypes.push({
        sqtypeBrand: null,
        sqtypeBrandId: null,
        sqtypeType: null,
        sqtypeTypeId: null,
        sqtypeAvailabilty: null,
        sqtypeAvailabiltyId: null,
        sqtypeUnitcost: 0,
        sqtypeDiscount: 0,
        sqtypedeleteFlag: 0,
        isNewTypeRowAdded: true
      });
    }
  }

  saveItemSpare(item_data: any, master: any) {
    console.log(item_data)
    item_data.sqTypesMasterId = master.salesquotationitemsId;
    this.service.sales_quotation_item_creation(item_data).subscribe((rData: any) => {
      console.log(rData);
      if (rData.status === 'Success') {
        item_data.isNewTypeRowAdded = false;
        item_data.sqtypeId = rData.data.sqtypeId;
        this.appService.createToast('Quotation item saved successfully', 'success');
        // this.isSubmit = false;
        this.isSubmitForm = false;
      } else {
        this.appService.createToast('Some error occurred', 'danger');
        // this.isSubmit = false;
        this.isSubmitForm = false;
      }
    });
  }

  deleteItemSpare(item_data: any, i: number, master: any) {
    Swal.fire({
      icon: 'warning',
      title: 'You are about to delete a spare type, Are you sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'Delete',
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup', // Specify classes for specific elements
      },
    }).then((result) => {
      if (result.value) {
        master.splice(i, 1);
      }
    });
  }

  saveSpare(i: number, element: any) {
    element.salesquotationItemsMaster = this.quotationEditForm.value;
    element.salesquotationitemsId = "";
    this.service.sales_quotation_item_save(element).subscribe((rData: any) => {
      console.log(rData);
      if (rData.status === 'Success') {
        // item_data.isNewTypeRowAdded=false;
        // item_data.sqtypeId=rData.data.sqtypeId;
        this.appService.createToast('Quotation item saved successfully', 'success');
        this.isSubmitForm = false;
      } else {
        this.appService.createToast('Some error occurred', 'danger');
        this.isSubmitForm = false;
      }
    });
  }

  deleteSpare(i: number, element: any) {
    Swal.fire({
      icon: 'warning',
      title: 'You are about to delete a spare, Are you sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'Delete',
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        this.quotationsalesitems.splice(i, 1);
      }
    });
  }

  addItemSpare() {
    this.quotationsalesitems.push({
      salesQuotationpartNumber: '',
      salesQuotationpartName: '',
      salesQuotationpartDescription: '',
      salesquotationQuantity: '',
      isNewSpareRowAdded: true,
      salesquotationItemTypes: [
        {
          sqtypeBrand: null,
          sqtypeType: null,
          sqtypeAvailabilty: null,
          sqtypeUnitcost: 0,
          sqtypeDiscount: 0,
          sqtypedeleteFlag: 0,
        },
      ],
      error_flag: false
    });
  }

  onAvailabilityChange(event: any, i: any, j: any) {
    if (this.quotationsalesitems[i] && this.quotationsalesitems[i].salesquotationItemTypes[j]) {
      this.quotationsalesitems[i].salesquotationItemTypes[j].sqtypeAvailabilty = event;
    }
  }

  onBrandChange(event: any, i: any, j: any) {
    if (this.quotationsalesitems[i] && this.quotationsalesitems[i].salesquotationItemTypes[j]) {
      this.quotationsalesitems[i].salesquotationItemTypes[j].sqtypeBrand = event;
    }
  }

  onTypeChange(event: any, i: number, j: number) {
    if (this.quotationsalesitems[i] && this.quotationsalesitems[i].salesquotationItemTypes[j]) {
      this.quotationsalesitems[i].salesquotationItemTypes[j].sqtypeTypeId = event.itemTypeId;
      this.quotationsalesitems[i].salesquotationItemTypes[j].sqtypeType = event;
    }
  }

  getAllBrandList() {
    this.service.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data;
      }
    });
  }

  getAllTypeList() {
    this.service.type_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.typeList = rData.data;
      }
    });
  }

  capitalize(input: string): string {
    if (typeof input !== 'string' || input.length === 0) {
      return '';
    }
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  selectEvent(event: any, index: number): void {
    const selectedItem = event;
    if (selectedItem) {
      this.quotationsalesitems[index].salesQuotationpartNumber = event.itemasterNumber
      this.quotationsalesitems[index].salesQuotationpartName = selectedItem.itemasterSubCategoryId.subCategoryName;
      this.quotationsalesitems[index].salesQuotationpartDescription = selectedItem.itemasterDescription;
    }
  }

  getAllAvailabilityList() {
    this.service.sales_availability_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.allSalesAvailabilityList = rData.data.map((item: any) => {
          return {
            ...item,
            displayLabel: item.salesAvailabilityNoOfDays + " Day Order"
          };
        });
      }
    });
  }

  private registerHotkey() {
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'p' || e.key === 'P') && e.altKey === true) {
        this.addItemSpare();
      }
    });
  }

  updateSalesQuotation() {
    this.isSubmitForm = true;
    console.log(this.quotationEditForm.value);
    let hasError = false;
    this.quotationsalesitems.forEach(item => {
      item.error_flag = false;
      if (
        !item.salesQuotationpartNumber ||
        !item.salesQuotationpartName ||
        !item.salesquotationQuantity ||
        item.salesquotationItemTypes.some((type: { sqtypeBrand: null; sqtypeType: null; sqtypeAvailabilty: null; sqtypeUnitcost: null; }) =>
          type.sqtypeBrand === null ||
          type.sqtypeType === null ||
          type.sqtypeAvailabilty === null ||
          type.sqtypeUnitcost === null
        )
      ) {
        item.error_flag = true;
        hasError = true;
      }
    });
    if (this.quotationEditForm.valid) {
      if (this.quotationsalesitems.length > 0) {
        this.quotationEditForm.patchValue({
          salesquotationItems: this.quotationsalesitems
        });
        this.service.sales_quotation_updation(this.quotationEditForm.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.appService.createToast('Quotation uodated successfully', 'success');
            this.router.navigate(['/access-module/sales/sales-quotation-list']);
            this.isSubmitForm = false;
          } else {
            this.appService.createToast('Some error occurred', 'danger');
            this.isSubmitForm = false;
          }
        })
      } else {
        this.appService.createToast('At least one item required', 'danger');
        this.isSubmitForm = false;
      }
    } else {
      this.appService.createToast('Please fill in proper values', 'danger');
    }
  }

  printView(): void {
    this.isPrint = true;
    const printSettings = {
      orderId: this.salesquotationId,
    };
    console.log(printSettings);
    this.service.saleQuotationPerformaInvoicePrint(printSettings).subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const pdfWindow = window.open(url, '_blank');
      if (pdfWindow) {
        pdfWindow.onload = () => {
          pdfWindow.print();
        };
        this.isPrint = false;
      }
    });
  };
}