import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-po-create-new',
  templateUrl: './po-create-new.component.html',
  styleUrls: ['./po-create-new.component.css']
})
export class PoCreateNewComponent implements OnInit {

  createPurchaseParams!: FormGroup;
  isSubmitForm = false;
  supplierList: any[] = [];
  purchaseList: any[] = [];
  purchaseTypes: any[] = [];
  companyList: any[] = [];
  branchList: any[] = [];
  customerList: any[] = [];
  purchaseAttachmentUrls: string[] = [];
  maxDate!: string;
  purchaseAttachmentUrl: string | ArrayBuffer | null = "/assets/images/po_attachment.png";
  hasFile: boolean = false;
  hasFiles = false;
  itemList: any[] = [];
  brandList: any[] = [];
  typeList: any[] = [];
  previousValues: { [key: number]: string } = {};
  is_btn_active: boolean = false
  purchaseId!: any;
  purchaseSupplierContact: string = '';
  purchaseSupplierEmail: string = '';
  purchaseSupplierCredit: string = '';
  purchaseSupplierAddress: string = '';
  items: any = [];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public itemasterService: ItemMasterService,
    private appService: AppService,
    private router: Router,
    private route: ActivatedRoute,
    private cd: ChangeDetectorRef
  ) {
    this.createPurchaseParams = this.fb.group({
      purchaseorderId: [''],
      purchaseSupplierId: ['', [Validators.required]],
      purchaseorderSupplier: [Object],
      purchaseorderNumber: ['', [Validators.required]],
      purchaseSupplierContact: [''],
      purchaseSupplierEmail: [''],
      purchaseSupplierAddress: [''],
      purchaseCompanyId: ['', [Validators.required]],
      purchaseorderCompany: [Object],
      purchaseorderCurrency: [],
      purchaseBranchId: ['', [Validators.required]],
      purchaseorderBranch: [Object],
      purchaseorderNote: [''],
      purchaseorderStatus: [0],
      purchaseorderdeliveryDate: ['', [Validators.required]],
      purchaseorderdeliveryAddress: ['', [Validators.required]],
      purchaseorderReference: [''],
      purchaseorderDate: [''],
      purchaseorderTypeId: ['', [Validators.required]],
      purchaseorderType: [Object],
      purchaseorderTransactionType: [''],
      purchaseItems: this.fb.array([]),
      purchaseAttachments: [''],
      purchaseorderTotal: ['0.00'],
      purchaseorderDiscount: ['0.00'],
      purchaseorderVAT: ['0.00'],
      purchaseNetAmount: ['0.00'],
      purchaseorderCustomer: [Object],
      purchaseorderSalesmanId: [''],
      isCustomer: [false],
      isSalesman: [false],
      customerId: [''],
      purchaseorderWIP: [''],
    });
  }

  ngOnInit(): void {
    this.getAllSupplierList();
    this.getPurchaseTypes();
    this.getAllCompanyList();
    this.getAllBrandList();
    this.getAllTypeList();
    this.onChanges();
    this.onDiscountChanges();
    const today = new Date();
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);
    this.maxDate = maxDate.toISOString().split('T')[0];
    this.items.push({
      id: 1,
      title: '',
      description: '',
      rate: 0,
      quantity: 0,
      amount: 0,
    });
    this.route.queryParams.subscribe(params => {
      // this.purchaseId = Number(atob(atob(params['param'])));
    });
    if (this.purchaseId != 0) {
      // this.getPurchaseDetailsById()
    } else {
      this.purchaseId = '';
      this.createPurchaseRow();
      this.addPurchaseRow();
    }
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  onCustomerChange($event: any) {
    const selectedCustomer = this.customerList.find(cust => cust.customerId === $event);
    this.createPurchaseParams.patchValue({ purchaseorderCustomer: selectedCustomer });
  }

  onSalesmanChange($event: any) {
    this.createPurchaseParams.patchValue({ purchaseorderSalesmanId: $event });
  }

  // getPurchaseDetailsById() {
  //   this.service.getAllPurchaseDetailsById({ purchaseId: "0" }).subscribe((rData: any) => {
  //     if (rData.status == "Success") {
  //       this.onCompanyChange(rData.data.purchaseorderCompany.companyId);
  //       this.createPurchaseParams.patchValue({
  //         purchaseorderId: rData.data.purchaseorderId,
  //         purchaseSupplierId: rData.data.purchaseorderSupplier.supplierId,
  //         purchaseorderSupplier: rData.data.purchaseorderSupplier,
  //         purchaseorderNumber: rData.data.purchaseorderNumber,
  //         purchaseSupplierContact: rData.data.purchaseorderSupplier.supplierContactNumber,
  //         purchaseSupplierEmail: rData.data.purchaseorderSupplier.supplierEmail,
  //         purchaseSupplierAddress: rData.data.purchaseorderSupplier.supplierAddress,
  //         purchaseCompanyId: rData.data.purchaseorderCompany.companyId,
  //         purchaseorderCompany: rData.data.purchaseorderCompany,
  //         purchaseorderCurrency: rData.data.purchaseorderCurrency,
  //         purchaseBranchId: rData.data.purchaseorderBranch.branchId,
  //         purchaseorderBranch: rData.data.purchaseorderBranch,
  //         purchaseorderNote: rData.data.purchaseorderNote,
  //         purchaseorderdeliveryDate: rData.data.purchaseorderdeliveryDate,
  //         purchaseorderdeliveryAddress: rData.data.purchaseorderdeliveryAddress,
  //         purchaseorderReference: rData.data.purchaseorderReference,
  //         purchaseorderDate: rData.data.purchaseorderDate,
  //         purchaseorderWIP: rData.data.purchaseorderWIP,
  //         purchaseorderTypeId: rData.data.purchaseorderType.purchaseTypeId,
  //         purchaseorderType: rData.data.purchaseorderType,
  //         purchaseorderTransactionType: rData.data.purchaseorderTransactionType,
  //         purchaseorderTotal: rData.data.purchaseorderTotal,
  //         purchaseorderDiscount: rData.data.purchaseorderDiscount,
  //         purchaseorderVAT: rData.data.purchaseorderVAT,
  //         purchaseorderStatus:rData.data.purchaseorderStatus,
  //         purchaseNetAmount: (rData.data.purchaseorderTotal || 0) + (rData.data.purchaseorderVAT || 0) - (rData.data.purchaseorderDiscount || 0),
  //       });
  //       rData.data.purchaseItems.forEach((item: { purchaseitemId: any; purchaseItems: any; purchaseorderitemId: any; purchaseitemQuantity: any; purchaseitemUnitcost: any; purchaseitemVAT: any; purchaseitemCreatedBy: any; purchaseitemCreatedOn: any; purchaseitemUpdatedBy: any; purchaseitemUpdatedOn: any; purchaseitemdeleteFlag: any; }) => {
  //         this.purchaseItems.push(this.fb.group({
  //           purchaseitemId: [item.purchaseitemId],
  //           purchaseorderitem: [item.purchaseorderitemId.itemMaster.itemasterNumber],
  //           purchaseitembrand: [item.purchaseorderitemId.iteminventoryBrandId.brandId],
  //           purchaseitemtype: [item.purchaseorderitemId.iteminventoryTypeId.itemTypeId],
  //           purchaseorderitemId: [item.purchaseorderitemId],
  //           purchaseitemQuantity: [item.purchaseitemQuantity, Validators.required],
  //           purchaseitemUnitcost: [item.purchaseitemUnitcost, Validators.required],
  //           purchaseitemVAT: [item.purchaseitemVAT],
  //           amount: [(item.purchaseitemUnitcost * item.purchaseitemQuantity) + item.purchaseitemVAT],
  //           purchaseitemCreatedBy: [item.purchaseitemCreatedBy],
  //           purchaseitemCreatedOn: [item.purchaseitemCreatedOn],
  //           purchaseitemUpdatedBy: [item.purchaseitemUpdatedBy],
  //           purchaseitemUpdatedOn: [item.purchaseitemUpdatedOn],
  //           purchaseitemdeleteFlag: [item.purchaseitemdeleteFlag]
  //         }));
  //       });
  //     }
  //   });
  // }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const files = control.value;
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    const maxSize = 5 * 1024 * 1024;
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  getAllSupplierList() {
    this.service.active_supplier_list().subscribe((rData: any) => {
      this.supplierList = rData.data
    });
  }

  getPurchaseTypes() {
    this.service.purchase_order_list().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.purchaseTypes = rData.data
      } else {
      }
    });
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

  onSupplierChange(event: any) {
    if (event) {
      const supplierData = this.supplierList.find((supplier: any) => supplier.supplierId === parseInt(event));
      console.log(supplierData);
      this.purchaseSupplierContact = supplierData.supplierEmail;
      this.purchaseSupplierEmail = supplierData.supplierCountryCode + supplierData.supplierContactNumber;
      this.purchaseSupplierAddress = supplierData.supplierAddress;
      this.purchaseSupplierCredit = supplierData.supplierCreditLimit;
      this.createPurchaseParams.patchValue({
        purchaseSupplierId: event,
        purchaseorderSupplier: supplierData,
        purchaseSupplierContact: supplierData.supplierCountryCode + supplierData.supplierContactNumber,
        purchaseSupplierEmail: supplierData.supplierEmail,
        purchaseSupplierAddress: supplierData.supplierAddress,
        purchaseorderCurrency: supplierData.supplierCurrency
      });
    }
  }

  onTypeChange(event: any) {
    if (event) {
      const typeData = this.purchaseTypes.find((type: any) => type.purchaseTypeId === parseInt(event));
      const today = new Date();
      const deliveryDate = new Date(today.setDate(today.getDate() + parseInt(typeData.purchaseTypeEstimatedDays)));
      const formattedDate = deliveryDate.toISOString().split('T')[0];
      this.createPurchaseParams.patchValue({
        purchaseordereId: event,
        purchaseorderType: typeData,
        purchaseorderdeliveryDate: formattedDate,
        isCustomer: typeData.purchaseTypeIsCustomerFlag,
        isSalesman: typeData.purchaseTypeIsSalesFlag
      });
      this.cd.detectChanges();
    }
  }

  get purchaseItems(): FormArray {
    return this.createPurchaseParams.get('purchaseItems') as FormArray;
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
    this.createPurchaseParams.patchValue({ purchaseorderCompany: selectedCompany });
    this.service.getBranchListByCompany({ "companyId": $event }).subscribe((rData) => {
      if (rData.status == "Success") {
        this.branchList = rData.data;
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

  onFileChanged(event: any): void {
    const files: File[] = Array.from(event.target.files);
    const fileUrls: string[] = [];
    let filesProcessed = 0;
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        fileUrls.push(reader.result as string);
        filesProcessed++;
        if (filesProcessed === files.length) {
          this.purchaseAttachmentUrls = fileUrls;
        }
      };
      reader.readAsDataURL(file);
    });
    this.hasFiles = files.length > 0;
    this.createPurchaseParams.patchValue({
      purchaseAttachments: files
    });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(branch => branch.branchId === $event);
    this.createPurchaseParams.patchValue({
      purchasebranchId: $event, purchaseorderBranch: selectedBranch,
      purchaseorderdeliveryAddress: selectedBranch.branchAddress + " " + selectedBranch.branchCity.cityName + "," + selectedBranch.branchCity.cityState.stateName + "," + selectedBranch.branchCity.cityState.stateCountry.countryName
    });
  }

  onItemChange(event: any, index: number): void {
    const partNumber = event.target.value;
    if (this.previousValues[index] !== partNumber) {
      this.previousValues[index] = partNumber;
      this.itemasterService.getUniqueItemMasterListByBranchId({ branchId: this.createPurchaseParams.value.purchasebranchId, partNumber: partNumber }).subscribe((rdata: any) => {
        if (rdata.status == 'Success') {
          this.itemList = rdata.data.map((item: any) => {
            return {
              ...item,
              itemasterId: item.itemasterId,
              itemasterNumber: this.capitalize(item.itemasterNumber),
            };
          });
        }
      });
    }
  }

  onPOItemChange(event: any, index: number): void {
    const selectedItemID = event;
    if (selectedItemID) {
      this.itemasterService.get_item_by_masterid({ itemasterId: selectedItemID }).subscribe(
        (itemdata: any) => {
          const purchaseItems = this.createPurchaseParams.get('purchaseItems') as FormArray;
          purchaseItems.at(index).patchValue({
            purchaseorderitemId: itemdata.data
          });
        }
      );
    }
  }

  onCostChangee() { }

  onCostChange(eachItem: any): void {
    const index = this.createPurchaseParams.value.purchaseItems.findIndex((item: any) => item.purchaseorderitem === eachItem.controls.purchaseorderitem.value);
    const quantity = eachItem.controls.purchaseitemQuantity.value;
    const unitCost = eachItem.controls.purchaseitemUnitcost.value;
    const vat = (quantity * unitCost * 0.05).toFixed(2);
    const amount = (quantity * unitCost + parseFloat(vat)).toFixed(2);
    this.purchaseItems.at(index).patchValue({
      purchaseitemVAT: vat,
      amount: amount
    });
    const totalPurchase = this.createPurchaseParams.value.purchaseItems.reduce((total: number, item: any) => {
      return total + (item.purchaseitemQuantity * item.purchaseitemUnitcost);
    }, 0);
    const purchaseVAT = totalPurchase * 0.05;
    const purchaseNetAmount = totalPurchase + purchaseVAT - (this.createPurchaseParams.value.purchaseorderDiscount || 0);
    this.createPurchaseParams.patchValue({
      purchaseorderTotal: totalPurchase,
      purchaseorderVAT: (purchaseVAT).toFixed(2),
      purchaseNetAmount: purchaseNetAmount
    });
  }

  createPurchaseRow(): FormGroup {
    return this.fb.group({
      purchaseorderitem: [''],
      purchaseorderitemId: [Object],
      purchaseitemtype: ['', Validators.required],
      purchaseitembrand: ['', Validators.required],
      purchaseitemQuantity: ['', [Validators.required,Validators.pattern("^[0-9]+$")]],
      purchaseitemUnitcost: ['', Validators.required],
      purchaseitemVAT: [0.00],
      amount: [{ value: 0, disabled: true }, Validators.required]
    });
  }

  addPurchaseRow() {
    this.purchaseItems.push(this.createPurchaseRow());
    this.onChanges();
  }

  removePurchaseRow(index: number): void {
    if (this.purchaseItems.length > 1) {
      this.purchaseItems.removeAt(index);
      this.updateTotalAmount();
    }
  }

  onChanges(): void {
    this.purchaseItems.controls.forEach((control, index) => {
      const quantityControl = control.get('purchaseitemQuantity');
      const unitCostControl = control.get('purchaseitemUnitcost');
      quantityControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
      unitCostControl?.valueChanges.subscribe(() => {
        this.updateAmount(index);
      });
    });
  }

  onDiscountChanges(): void {
    this.createPurchaseParams.get('purchaseorderDiscount')?.valueChanges.subscribe(() => {
      this.updateNetAmount();
    });
  }

  updateAmount(index: number) {
    const purchaseGroup = this.purchaseItems.at(index) as FormGroup;
    const quantity = purchaseGroup.get('purchaseitemQuantity')?.value || 0;
    const unitCost = purchaseGroup.get('purchaseitemUnitcost')?.value || 0;
    const amount = quantity * unitCost;
    purchaseGroup.get('amount')?.setValue(amount, { emitEvent: false });
    this.updateTotalAmount();
  }

  updateTotalAmount() {
    const totalAmount = this.purchaseItems.controls.reduce((acc, control) => {
      return acc + (control.get('amount')?.value || 0);
    }, 0);
    this.createPurchaseParams.get('purchaseorderTotal')?.setValue(totalAmount.toFixed(2), { emitEvent: false });
    this.updateVAT();
    this.updateNetAmount();
  }

  updateVAT() {
    const totalAmount = parseFloat(this.createPurchaseParams.get('purchaseorderTotal')?.value) || 0;
    const vat = totalAmount * 0.05;
    this.createPurchaseParams.get('purchaseorderVAT')?.setValue(vat.toFixed(2), { emitEvent: false });
  }

  updateNetAmount() {
    const totalAmount = parseFloat(this.createPurchaseParams.get('purchaseorderTotal')?.value) || 0;
    const discount = parseFloat(this.createPurchaseParams.get('purchaseorderDiscount')?.value) || 0;
    const vat = parseFloat(this.createPurchaseParams.get('purchaseorderVAT')?.value) || 0;
    const netAmount = totalAmount - discount + vat;
    this.createPurchaseParams.get('purchaseNetAmount')?.setValue(netAmount.toFixed(2), { emitEvent: false });
  }

  converttocostsheet() {
    Swal.fire({
      icon: 'warning',
      title: 'Convert to Cost Sheet?',
      text: "This action will finalize the cost sheet and changes cannot be undone. Do you want to proceed?",
      showCancelButton: true,
      confirmButtonText: 'CONVERT',
      cancelButtonText: 'CANCEL',
      reverseButtons: true,
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      }
    }).then((result) => {
      if (result.value) {
        this.router.navigate(['/access-module/purchase/cost-sheet-list/cost-sheet-create'], { queryParams: { param: btoa(btoa(this.createPurchaseParams.value.purchaseorderId)) } });
      }
    });
  }

  changeStatus(event: any) {
    if (this.createPurchaseParams.get('purchaseorderStatus')?.value == 0) {
      this.createPurchaseParams.get('purchaseorderStatus')?.setValue(event, { emitEvent: false });
    }
    if (event == 1) {
      this.createPurchaseOrder();
    }
  }

  addItem() {
    let maxId = 0;
    if (this.items && this.items.length) {
      maxId = this.items.reduce((max: number, character: any) => (character.id > max ? character.id : max), this.items[0].id);
    }
    this.items.push({
      id: maxId + 1,
      title: '',
      description: '',
      rate: 0,
      quantity: 0,
      amount: 0,
    });
  }

  removeItem(item: any = null) {
    this.items = this.items.filter((d: any) => d.id != item.id);
  }

  createPurchaseOrder() {
    this.isSubmitForm = true;
    this.is_btn_active = true;
    if (this.createPurchaseParams.valid) {
      if (this.purchaseId == 0) {
        this.service.purchase_order_creation(this.createPurchaseParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.router.navigate(['/access-module/purchase/purchase-list']);
            this.appService.createToast('Purchase Order Created Successfully', 'success');
          } else if (rData.statusCode === 1008) {
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      } else {
        this.service.purchase_order_update(this.createPurchaseParams.value).subscribe((rData: any) => {
          if (rData.status === 'Success') {
            this.router.navigate(['/access-module/purchase/purchase-list']);
            this.appService.createToast('Purchase Order Updated Successfully', 'success');
          } else if (rData.statusCode === 1008) {
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      }
    } else {
      this.is_btn_active = false;
      console.error('Form is invalid. Please check the form fields.');
    }
    this.is_btn_active = false;
  }

  onWipChange(event: any) {
    if (this.createPurchaseParams.value.purchaseorderWIP) {
      this.createPurchaseParams.get('purchaseorderStatus')?.setValue(event, { emitEvent: false });
    }
  }

  onDiscard(event: any) {
    if (event == 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Discard this Purchase Order?',
        text: "The changes may not be saved and redirect to purchase order list. Do you want to proceed?",
        showCancelButton: true,
        confirmButtonText: 'DISCARD',
        cancelButtonText: 'CANCEL',
        reverseButtons: true,
        padding: '2em',
        customClass: {
        popup: 'sweet-alert-popup',
      }
      }).then((result) => {
        if (result.value) {
          this.router.navigate(['/access-module/purchase/purchase-list']);
        }
      });
    } else {
      this.router.navigate(['/access-module/purchase/purchase-list']);
    }
  }
}
