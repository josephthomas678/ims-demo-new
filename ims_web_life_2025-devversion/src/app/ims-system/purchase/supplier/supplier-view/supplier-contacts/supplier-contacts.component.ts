import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-supplier-contacts',
  templateUrl: './supplier-contacts.component.html',
  styleUrls: ['./supplier-contacts.component.css']
})
export class SupplierContactsComponent implements OnInit {

  @Input() supplier: any;
  @ViewChild('MultipleContactModal') MultipleContactModal!: ModalComponent;
  contactList: any = [];
  AddressList: any[] = [];
  supplierParams!: FormGroup;
  supplierContactParams !: FormGroup;
  iscontactListSubmitForm = false;
  is_btn_active: boolean = false

  constructor(
    private authService: PostAuthService,
    public appService: AppService,
    public fb: FormBuilder,
  ) {
    this.supplierContactParams = this.fb.group({
      supplierContactSalutation: ['1', Validators.required],
      supplierContactName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z\s]+$/)]],
      supplierContactEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      supplierContactCountryCode: ['971'],
      supplierContactPhone: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      supplierContactPrimary: [0],
    });
    this.supplierParams = this.fb.group({
      supplierId: [''],
      supplierName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      supplierCompanyName: ['', [Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      selectedDisplayName: [''],
      supplierDisplayName: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      supplierContactNumber: ['', [Validators.required, Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9),]],
      supplierWhatsapp: ['', [Validators.pattern('[0-9]+'), Validators.maxLength(12), Validators.minLength(9)]],
      supplierCountryCode: ['971'],
      supplierWbCountryCode: ['971'],
      supplierEmail: ['', [Validators.maxLength(100), Validators.minLength(10), Validators.email]],
      supplierCompany: [Object],
      supplierContacts: [Object],
      supplierCompanyId: ['', Validators.required],
      supplierAddress: [Object],
      supplierPan: ['', Validators.pattern('[0-9]+')],
      supplierTaxNumber: ['', [Validators.required, Validators.maxLength(15), Validators.minLength(15), Validators.pattern('[0-9]+')]],
      supplierCurrency: [Object],
      supplierCurrencyId: ['', Validators.required],
      supplierPaymentMethod: [Object],
      supplierPaymentMethodId: [''],
      supplierDiscount: ['0', Validators.pattern('[0-9]+')],
      supplierIscreditallowed: ['0'],
      supplierPaymentTerms: [Object],
      supplierPaymentTermsId: ['', Validators.required],
      supplierCreditLimit: ['', Validators.required],
      supplierCreatedOn: [''],
      supplierIsVAT: [true],
    });
  }

  ngOnInit(): void {
    this.supplierParams.get('supplierIscreditallowed')?.valueChanges.subscribe(value => {
      const paymenttermsControl = this.supplierParams.get('supplierPaymentTerms');
      const creditlimitControl = this.supplierParams.get('supplierCreditLimit');
      if (value === '1') {
        paymenttermsControl?.setValidators([Validators.required]);
        creditlimitControl?.setValidators([Validators.required]);
      } else {
        paymenttermsControl?.clearValidators();
        creditlimitControl?.clearValidators();
      }
      paymenttermsControl?.updateValueAndValidity();
      creditlimitControl?.updateValueAndValidity();
    });
    this.setSupplierContact();
    this.getSupplierDetailsById();
  }

  getSupplierDetailsById() {
    this.authService.get_supplier_details_by_id({ "supplierId": this.supplier.supplierId }).subscribe((rData: any) => {
      if (rData.status === 'Success') {
        this.supplierParams.patchValue({
          supplierIsVAT: rData.data.supplierIsVAT
        });
      }
    });
  }

  preventInvalidInput(event: KeyboardEvent) {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
  }

  setSupplierContact() {
    this.supplierParams = this.fb.group({
      supplierId: [this.supplier?.supplierId || ''],
      supplierName: [this.supplier?.supplierName || '', [Validators.required]],
      supplierCompanyName: [this.supplier?.supplierCompanyName || '', [Validators.required]],
      selectedDisplayName: [this.supplier?.supplierDisplayName || ''],
      supplierDisplayName: [this.supplier?.supplierDisplayName || ''],
      supplierContactNumber: [this.supplier?.supplierContactNumber || '', [Validators.required]],
      supplierWhatsapp: [this.supplier?.supplierWhatsapp || ''],
      supplierCountryCode: [this.supplier?.supplierCountryCode || ''],
      supplierWbCountryCode: [this.supplier?.supplierWbCountryCode || ''],
      supplierEmail: [this.supplier?.supplierEmail || '', [Validators.email]],
      supplierCompany: [this.supplier?.supplierCompany || ''],
      supplierContacts: this.fb.array(this.supplier?.supplierContacts),
      supplierCompanyId: [this.supplier?.supplierCompanyId || ''],
      supplierAddress: [this.supplier?.supplierAddress || ''],
      supplierTaxNumber: [this.supplier?.supplierTaxNumber || ''],
      supplierCurrency: [this.supplier?.supplierCurrency || '', [Validators.required]],
      supplierCurrencyId: [this.supplier?.supplierCurrencyId || ''],
      supplierCreatedOn: [this.supplier?.supplierCreatedOn || ''],
      supplierIsVAT: [this.supplier?.supplierIsVAT || ''],
      supplierDiscount: [this.supplier?.supplierDiscount || '0'],
      supplierPan: [this.supplier?.supplierPan || ''],
      supplierIscreditallowed: [this.supplier?.supplierIscreditallowed, [Validators.required]],
      supplierCreditLimit: [this.supplier?.supplierCreditLimit || ''],
      supplierPaymentTermsId: [
        this.supplier?.supplierPaymentTerms?.paymentTermsId || null,
      ],
      supplierPaymentTerms: [this.supplier?.supplierPaymentTerms || null],
    });
    if (this.supplier) {
      this.AddressList = this.supplier.supplierAddress;
      this.contactList = this.supplier.supplierContacts;
    }
  }

  createContactForm(contact: any): FormGroup {
    return this.fb.group({
      contactName: [contact?.contactName || '', Validators.required],
      contactEmail: [contact?.contactEmail || '', [Validators.email]],
      contactPhone: [contact?.contactPhone || '', Validators.required],
      supplierContactPrimary: [contact?.supplierContactPrimary || 0]
    });
  }

  toggle_multiple_contact() {
    this.iscontactListSubmitForm = false;
    this.MultipleContactModal.open()
  }

  add_supplier_contact() {
    this.iscontactListSubmitForm = true;
    this.is_btn_active = true;
    // const isCreditAllowed = this.supplierParams.get('supplierIscreditallowed')?.value === 0 ? false : true;
    this.supplierParams.patchValue({
      supplierIscreditallowed: this.supplierParams.get('supplierIscreditallowed')?.value
    });
    const supplierContactFormArray = this.supplierParams.get('supplierContacts') as FormArray;
    supplierContactFormArray.push(this.fb.group(this.supplierContactParams.value));
    if (this.supplierContactParams.valid) {
      this.supplierContactParams.value['supplierContactPrimary'] = this.contactList.length == 0 ? 1 : 0;
      this.contactList.push(this.supplierContactParams.value)
      this.authService.supplierUpdate(this.supplierParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Vendor Contact Added Successfully!!');
          this.MultipleContactModal.close();
          this.reset_contactList();
          location.reload();
          this.is_btn_active = false;
        } else if (rData.statusCode === 1008) {
          this.is_btn_active = false;
          this.appService.createToast('Enter Required field', 'error');
        }
      });
    } else {
      this.is_btn_active = false;
      this.logFormValidationErrors(this.supplierParams.value);
      this.appService.createToast('Enter Required field', 'error');
      console.error('Form is invalid. Please check the form fields.');
    }
  }

  reset_contactList() {
    this.supplierContactParams = this.fb.group({
      suppliercontactId: [''],
      supplierContactName: [''],
      supplierContactSalutation: ['1'],
      supplierContactPhone: [''],
      supplierContactCountryCode: ['971'],
      supplierContactEmail: [''],
      supplierContactPrimary: [0]
    });
  }

  delete_contact(contactId: number) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this contact?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.deleteSupplierContact({ 'suppliercontactId': contactId }).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('Vendor Contact Deleted Successfully!!');
            location.reload();
          } else if (rData.statusCode === 1008) {
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      }
    });
  }

  set_contact_primary(index: any) {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to change the primary contact?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, change it!'
    }).then((result) => {
      if (result.isConfirmed) {
        this.contactList = this.contactList.map((contact: any, i: any) => ({
          ...contact,
          supplierContactPrimary: i === index ? 1 : 0
        }));
        const supplierContactFormArray = this.supplierParams.get('supplierContacts') as FormArray;
        supplierContactFormArray.clear();
        this.contactList.forEach((contact: any) => {
          supplierContactFormArray.push(this.fb.group(contact));
        });
        this.authService.supplierUpdate(this.supplierParams.value).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('Vendor Contact Updated Successfully!!');
            if (rData.supplierContacts) {
              this.contactList = rData.supplierContacts;
            }
            supplierContactFormArray.clear();
            this.contactList.forEach((contact: any) => {
              supplierContactFormArray.push(this.fb.group(contact));
            });
          } else if (rData.statusCode === 1008) {
            this.appService.createToast('Enter Required field', 'error');
          }
        });
      }
    });
  }

  logFormValidationErrors(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key: string) => {
      const control = formGroup.get(key);
      if (control && control.invalid) {
        const errors = control.errors;
        console.log(`Field: ${key}, Errors:`, errors);
      }
    });
  }
}
