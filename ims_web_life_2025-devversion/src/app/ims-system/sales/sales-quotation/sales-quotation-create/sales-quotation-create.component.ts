import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-sales-quotation-create',
  templateUrl: './sales-quotation-create.component.html',
  styleUrls: ['./sales-quotation-create.component.css']
})
export class SalesQuotationCreateComponent implements OnInit {

  createSalesQuotationParams!: FormGroup;
  isSubmitForm = false;
  selectedCustomer: any;
  previousValues: { [key: number]: string } = {};
  customerList: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  brandList: any[] = [];
  typeList: any[] = [];
  itemList: any[] = [];
  salesquotationitems: any[] = [];
  allSalesAvailabilityList: any = [];
  sqtypeAvail: string = '';
  item_data: any = {};
  i: number = 0;
  contactNumber: string = '';
  shippingAddress: string = '';
  emailId: string = '';
  partnoSearch: string = 'itemasterNumber';
  isLoading: boolean = true;
  isSubmit: boolean = true;
  customerName: any;
  attributeList: any[] = [];
  showModal = false; 
  @ViewChild('NewItemDetailsModal') NewItemDetailsModal !: ModalComponent;

  constructor(
    public fb: FormBuilder,
    public itemasterService: ItemMasterService,
    private appService: AppService,
    private router: Router,
    private service: PostAuthService,) {
    this.createSalesQuotationParams = this.fb.group({
      salesquotationId: [''],
      salesquotationNumber: [''],
      salesquotationCustomerId: [null, Validators.required],
      salesquotationCustomer: [null, Validators.required],
      salesquotationCompany: [Object],
      salesquotationCompanyId: ['', Validators.required],
      salesquotationBranch: [null, Validators.required],
      salesquotationBranchId: [null, Validators.required],
      salesquotationItems: [[]],
      salesquotationType: [''],
      salesquotationStatus: [''],
    });
  }

  // private generateSalesOrderQuotationNumber(): string {
  //   const prefix = 'SO-QA-';
  //   const twoDigit = this.getRandomNumber(10, 99);
  //   const fourDigit = this.getRandomNumber(1000, 9999);
  //   return `${prefix}${twoDigit}-${fourDigit}`;
  // }

  // private getRandomNumber(min: number, max: number): number {
  //   return Math.floor(Math.random() * (max - min + 1)) + min;
  // }

  ngOnInit(): void {
    this.registerHotkey();
    this.getAllCompanyList();
    this.getAllBrandList();
    this.onItemChange(0, 1);
    this.getAllAvailabilityList();
    this.addItemSpare();

  }

  getAllAvailabilityList() {
    this.service.sales_availability_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.allSalesAvailabilityList = rData.data.map((item: any) => {
          return {
            ...item,
            displayLabel: item.salesAvailabilityNoOfDays
          };
        });
      }
    });
  }

  onAvailabilityChange(event: any, i: any, j: any) {
    if (this.salesquotationitems[i] && this.salesquotationitems[i].salesquotationItemTypes[j]) {
      this.salesquotationitems[i].salesquotationItemTypes[j].sqtypeAvailabilty = event;
    }
  }

  onBrandChange(event: any, i: any, j: any) {
    if (this.salesquotationitems[i] && this.salesquotationitems[i].salesquotationItemTypes[j]) {
      this.salesquotationitems[i].salesquotationItemTypes[j].sqtypeBrand = event;
    }
  }

  onTypeChange(event: any, i: any, j: any) {
    if (this.salesquotationitems[i] && this.salesquotationitems[i].salesquotationItemTypes[j]) {
      this.salesquotationitems[i].salesquotationItemTypes[j].sqtypeType = event;
    }
  }

  private registerHotkey() {
    document.addEventListener('keydown', (e) => {
      if ((e.key === 'p' || e.key === 'P') && e.altKey === true) {
        this.addItemSpare();
      }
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
    this.createSalesQuotationParams.patchValue({ salesquotationCompany: selectedCompany });
    this.getLockedatributeList($event);
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
      } else {
      }
    });
    this.service.getCustomerListByCompanyId({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.customerList = rData.data.map((customer: any) => {
          return {
            ...customer,
            customerName: customer.customerType === 1
              ? this.capitalize(customer.customerCompanyName)
              : this.capitalize(customer.customerContactName),
            customerId: customer.customerId,
          };
        });
      } else {
      }
    });
  }

  onBranchChange(event: any) {
    this.createSalesQuotationParams.patchValue({
      salesquotationBranch: event
    });
  }

  onCustomerChange(event: any): void {
    this.createSalesQuotationParams.patchValue({
      salesquotationCustomer: event
    });
    this.service.getCustomerDetailsById({ "customerId": event.customerId }).subscribe((rData) => {
      if (rData.status === "Success") {
        this.selectedCustomer = rData.data;
        this.createSalesQuotationParams.patchValue({
          salesquotationType: this.selectedCustomer.customerIscredit ? 1 : 0
        });
        if (this.selectedCustomer.customerType == 1) {
          this.customerName = this.selectedCustomer.customerCompanyName;
          const primaryContact = this.selectedCustomer.customerContacts.find((contact: { customerContactPrimary: string; }) => contact.customerContactPrimary === "1");
          if (primaryContact) {
            this.contactNumber = primaryContact.customerContactPhone;
            this.emailId = primaryContact.customerContactEmail;
          } else {
            this.contactNumber = 'Not available';
          }
          const address = this.selectedCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
          if (address) {
            this.shippingAddress = address.custAddressDetails;
          } else {
            this.shippingAddress = 'Address not available';
          }
        } else {
          this.customerName = this.selectedCustomer.customerContactName;
          this.contactNumber = this.selectedCustomer.customerCountryCode + " " + this.selectedCustomer.customerContactNumber;
          this.emailId = this.selectedCustomer.customerContactEmail;
          const address = this.selectedCustomer.customerAddress.find((addr: { custAddressDetails: string; }) => addr.custAddressDetails);
          if (address) {
            this.shippingAddress = address.custAddressDetails;
          } else {
            this.shippingAddress = 'Address not available';
          }
          this.createSalesQuotationParams.get('salesquotationType')?.disable();
        }
      } else {
        this.createSalesQuotationParams.patchValue({
          salesquotationType: ''
        });
      }
    });
  }

  getLockedatributeList(companyId:any) {
    this.itemasterService.getLockedatributeList({companyId:companyId}).subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.attributeList = rdata.data;
      }
    });
  }

  onChangeSearch(event: any) {
    this.itemasterService.getUniqueItemMasterListByBranchId({
      companyId: this.createSalesQuotationParams.value.salesquotationCompanyId,
      partNumber: event
    }).subscribe((rdata: any) => {
      if (rdata.status === 'Success') {
        this.itemList = rdata.data.map((item: any) => {
          return {
            ...item
          };
        });
      }
    });
  }

  onItemChange(event: any, index: number): void {
    const partNumber = event?.target?.value || '';
    if (this.previousValues[index] !== partNumber) {
      this.previousValues[index] = partNumber;
      this.itemasterService.getUniqueItemMasterListByBranchId({
        companyId: this.createSalesQuotationParams.value.salesquotationCompanyId,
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

  selectEvent(event: any, index: number): void {
    this.showModal = true;
    const selectedItem = event;
    if (selectedItem) {
      
      this.salesquotationitems[index].salesQuotationpartNumber = event.itemasterNumber
      this.salesquotationitems[index].salesQuotationpartName = selectedItem.itemasterSubCategoryId.subCategoryName;
      this.salesquotationitems[index].salesQuotationpartDescription = selectedItem.itemasterDescription;
    }
  }

  getAllBrandList() {
    this.service.brand_list().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.brandList = rData.data;
      }
    });
  }

  // getAllTypeList() {
  //   this.service.type_list().subscribe((rData: any) => {
  //     if (rData.status == 'Success') {
  //       this.typeList = rData.data;
  //     }
  //   });
  // }

  capitalize(input: string): string {
    if (typeof input !== 'string' || input.length === 0) {
      return '';
    }
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  addItemTypeSpare(row_data: any) {
    let index = row_data.salesquotationItemTypes.length - 1;
    if (index >= 0) {
      if (row_data.salesquotationItemTypes[index].sqtypeBrand == 0 || row_data.salesquotationItemTypes[index].sqtypeType == '0' || row_data.salesquotationItemTypes[index].sqtypeUnitcost == 0) {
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
      });
    }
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
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        master.splice(i, 1);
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
        this.salesquotationitems.splice(i, 1);
      }
    });
  }

  addItemSpare() {
    this.salesquotationitems.push({
      salesQuotationpartNumber: '',
      salesQuotationpartName: '',
      salesQuotationpartDescription: '',
      salesquotationQuantity: '',
      salesquotationItemTypes: [
        {
          sqtypeBrand: null,
          sqtypeType: "",
          sqtypeAvailabilty: null,
          sqtypeUnitcost: 0,
          sqtypeDiscount: 0,
          sqtypedeleteFlag: 0,
        },
      ],
      error_flag: false
    });
  }

  openPreview() { }

  createSalesQuotation() {
    this.isSubmitForm = true;
    this.isSubmit = true;
    let hasError = false;

    // this.salesquotationitems.forEach(item => {
    //   item.error_flag = false;
    //   if (
    //     !item.salesQuotationpartNumber ||
    //     !item.salesQuotationpartName ||
    //     !item.salesquotationQuantity ||
    //     item.salesquotationItemTypes.some((type: { sqtypeBrand: null; sqtypeType: null; sqtypeAvailabilty: null; sqtypeUnitcost: null; }) =>
    //       type.sqtypeBrand === null ||
    //       type.sqtypeType === null ||
    //       type.sqtypeAvailabilty === null ||
    //       type.sqtypeUnitcost === null
    //     )
    //   ) {
    //     item.error_flag = true;
    //     hasError = true;
    //   }
    // });
    // if (this.createSalesQuotationParams.valid) {
    //   if (this.salesquotationitems.length > 0) {
    //     console.log(this.salesquotationitems.length);
    //     this.createSalesQuotationParams.patchValue({
    //       salesquotationItems: this.salesquotationitems
    //     });
    //     this.service.sales_quotation_creation(this.createSalesQuotationParams.value).subscribe((rData: any) => {
    //       if (rData.status === 'Success') {
    //         this.appService.createToast('Quotation saved successfully', 'success');
    //         this.router.navigate(['/access-module/sales/sales-quotation-list']);
    //         this.isSubmit = false;
    //         this.isSubmitForm = false;
    //       } else {
    //         this.appService.createToast('Some error occurred', 'danger');
    //         this.isSubmit = false;
    //         this.isSubmitForm = false;
    //       }
    //     })
    //   } else {
    //     this.appService.createToast('At least one item required', 'danger');
    //     this.isSubmit = false;
    //     this.isSubmitForm = false;
    //   }
    // } else {
    //   this.appService.createToast('Please fill in proper values', 'danger');
    //   this.isSubmit = false;
    // }
  }

  closeModal(): void {
    this.showModal = false;
  }
}