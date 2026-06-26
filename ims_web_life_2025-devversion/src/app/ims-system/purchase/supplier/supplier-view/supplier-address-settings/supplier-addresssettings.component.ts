import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ModalComponent } from 'angular-custom-modal';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-supplier-addresssettings',
  templateUrl: './supplier-addresssettings.component.html',
  styleUrls: ['./supplier-addresssettings.component.css']
})
export class SupplierAddresssettingsComponent implements OnInit {

  @ViewChild('AddressModal') AddressModal!: ModalComponent;
  @ViewChild('UpdateAddressModal') UpdateAddressModal!: ModalComponent;
  addressParams !: FormGroup;
  updateaddressParams !: FormGroup;
  supplierParams!: FormGroup;
  @Input() supplier: any;
  Country: string = '';
  State: string = '';
  City: string = '';
  Address: string = '';
  countryList: any[] = [];
  stateList: any[] = [];
  cityList: any[] = [];
  isSubmitAddressParams = false;
  isSubmitupdateaddressParams = false;
  showCreateAddressModal: boolean = false;
  showUpdateAddressModal: boolean = false;
  is_btn_active: boolean = false;
  userRoleLevel: number = 1;


  constructor(
    private authService: PostAuthService,
    public appService: AppService,
    public fb: FormBuilder,
  ) {
    this.supplierParams = this.fb.group({
      supplierId: [''],
      supplierName: [''],
      supplierCompanyName: [''],
      selectedDisplayName: [''],
      supplierDisplayName: [''],
      supplierContactNumber: [''],
      supplierWhatsapp: [''],
      supplierCountryCode: ['971'],
      supplierWbCountryCode: ['971'],
      supplierEmail: [''],
      supplierCompany: [Object],
      supplierContacts: [Object],
      supplierCompanyId: [''],
      supplierAddress: [Object],
      supplierPan: [''],
      supplierTaxNumber: [''],
      supplierCurrency: [Object],
      supplierCurrencyId: ['', [Validators.required]],
      supplierPaymentMethod: [Object],
      supplierPaymentMethodId: [''],
      supplierDiscount: [''],
      supplierIscreditallowed: [''],
      supplierPaymentTerms: [Object],
      supplierPaymentTermsId: [''],
      supplierCreditLimit: [''],
      supplierCreatedOn: [''],
    });
    this.addressParams = this.fb.group({
      supplierAddressId: [''],
      supplierAddressDetails: [''],
      supplierAddressCity: [Object, [Validators.required]],
      supplierAddressCityId: ['', [Validators.required]],
      supplierAddressCountry: ['', [Validators.required]],
      supplierAddressState: ['', [Validators.required]],
      supplierAddressPrimary: [0],
      supplierAddressBuildingName: ['', [Validators.required]],
      supplierAddressStreetName: [''],
      supplierAddressLandMark: [''],
      supplierAddressType: [false],
    });
  }

  hasPermission(featureId: number, action: string): boolean {
    if (this.userRoleLevel === 1) {
      return true;
    }
    const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
    if (!userPermissions[featureId]) return false;
    return userPermissions[featureId][action] === true;
  }

  ngOnInit(): void {
    const userRoleRaw = localStorage.getItem('userRole') || '';
    let userRole: any = {};
    try {
      userRole = JSON.parse(atob(atob(userRoleRaw)));
      this.userRoleLevel = userRole.roleLevelFlag;
    } catch (e) {
      this.userRoleLevel = 0;
    }
    this.getAllCountryList();
    this.setSupplierDetails();
  }

  get supplierAddressArray() {
    return this.supplierParams.get('supplierAddress') as FormArray;
  }


  setSupplierDetails() {
    const supplierAddressArray = this.supplier.supplierAddress
    const supplierContactArray = this.supplier.supplierContacts
    this.supplierParams = this.fb.group({
      supplierId: this.supplier.supplierId,
      supplierName: this.supplier.supplierName,
      supplierCompanyName: this.supplier.supplierCompanyName,
      selectedDisplayName: [this.supplier.supplierDisplayName || ''],
      supplierDisplayName: this.supplier.supplierDisplayName,
      supplierContactNumber: this.supplier.supplierContactNumber,
      supplierWhatsapp: this.supplier.supplierWhatsapp,
      supplierCountryCode: this.supplier.supplierCountryCode,
      supplierWbCountryCode: this.supplier.supplierWbCountryCode,
      supplierEmail: this.supplier.supplierEmail,
      supplierCompany: this.supplier.supplierCompany,
      supplierCompanyId: this.supplier.supplierCompanyId,
      supplierCityId: this.supplier.supplierCityId,
      supplierAddress: this.fb.array(supplierAddressArray),
      supplierContacts: this.fb.array(supplierContactArray),
      supplierPoBox: this.supplier.supplierPoBox,
      supplierPan: this.supplier.supplierPan,
      supplierPaymentMethod: this.supplier.supplierPaymentMethod,
      supplierDiscount: this.supplier.supplierDiscount,
      supplierIscreditallowed: [this.supplier.supplierIscreditallowed ? '1' : '0'],
      supplierIsVAT: this.supplier.supplierIsVAT,
      supplierCreditLimit: this.supplier.supplierCreditLimit,
      supplierPaymentTerms: this.supplier.supplierPaymentTerms,
      supplierTaxNumber: this.supplier.supplierTaxNumber,
      supplierCurrency: this.supplier.supplierCurrency,
      supplierCurrencyId: this.supplier.supplierCurrencyId,
      supplierCreatedOn: this.supplier.supplierCreatedOn,
    });
  }

  getAllCountryList() {
    this.authService.get_all_country().subscribe((rdata) => {
      if (rdata.status == "Success") {
        this.countryList = rdata.data;
      }
    });
  }

  onCountryChange(countryId: string) {
    if (countryId) {
      this.authService.get_all_state(countryId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.stateList = rdata.data;
        }
      });
    } else {
      this.stateList = [];
    }
  }

  onStateChange(stateId: string) {
    if (stateId) {
      this.authService.get_all_city(stateId).subscribe((rdata) => {
        if (rdata.status === 'Success') {
          this.cityList = rdata.data;
        }
      });
    } else {
      this.cityList = [];
    }
  }

  onCityChange(event: any) {
    if (event) {
      this.addressParams.patchValue({
        supplierAddressCityId: event,
        supplierAddressCity: this.cityList.find((city: any) => city.cityId === parseInt(event))
      });
    }
  }

  toggle_create_address() {
    this.reset_forum();
    this.AddressModal.open()
  }

  toggle_edit_address(addressId: any) {
    const addressDetails = this.supplier.supplierAddress.find((address: { supplierAddressId: any; }) => address.supplierAddressId === addressId);
    this.onCountryChange(addressDetails.supplierAddressCity.cityState.stateCountry.countryId);
    this.onStateChange(addressDetails.supplierAddressCity.cityState.stateId);
    this.UpdateAddressModal.open();
    this.updateaddressParams = this.fb.group({
      supplierAddressId: [''],
      supplierAddressDetails: [''],
      supplierAddressCity: [Object, [Validators.required]],
      supplierAddressCityId: ['', [Validators.required]],
      supplierAddressCountry: ['', [Validators.required]],
      supplierAddressState: ['', [Validators.required]],
      supplierAddressPrimary: [0],
      supplierAddressBuildingName: ['', [Validators.required]],
      supplierAddressStreetName: [''],
      supplierAddressLandMark: [''],
      supplierAddressType: [false],
    });
    this.updateaddressParams.patchValue({
      supplierAddressId: addressDetails.supplierAddressId,
      supplierAddressDetails: addressDetails.supplierAddressDetails,
      supplierAddressCity: addressDetails.supplierAddressCity,
      supplierAddressCityId: addressDetails.supplierAddressCity.cityId,
      supplierAddressCountry: addressDetails.supplierAddressCity.cityState.stateCountry.countryId,
      supplierAddressState: addressDetails.supplierAddressCity.cityState.stateId,
      supplierAddressPrimary: addressDetails.supplierAddressPrimary,
      supplierAddressBuildingName: addressDetails.supplierAddressBuildingName,
      supplierAddressStreetName: addressDetails.supplierAddressStreetName,
      supplierAddressLandMark: addressDetails.supplierAddressLandMark,
      supplierAddressType: addressDetails.supplierAddressType == false ? false : true
    })
  }

  add_supplier_address() {
    this.isSubmitAddressParams = true;
    const isCreditAllowed = this.supplierParams.get('supplierIscreditallowed')?.value === '0' ? false : true;
    this.supplierParams.patchValue({
      supplierIscreditallowed: isCreditAllowed
    });
    const supplierAddressFormArray = this.supplierParams.get('supplierAddress') as FormArray;
    supplierAddressFormArray.push(this.fb.group(this.addressParams.value));
    console.log(supplierAddressFormArray);
    if (this.addressParams.valid) {
      this.is_btn_active = true;
      this.authService.supplierUpdate(this.supplierParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.appService.createToast('Vendor Address Added Successfully!!');
          this.AddressModal.close();
          this.reset_forum();
          location.reload();
          this.is_btn_active = false;
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
          this.is_btn_active = false;
        } else {
          this.is_btn_active = false;
        }
      });
    } else {
      this.is_btn_active = false;
      this.appService.createToast('Enter Required field', 'error');
      console.error('Form is invalid. Please check the form fields.');
    }
    this.is_btn_active = false;
  }

  set_address_primary(index: number) {
    this.supplierAddressArray.controls.forEach((group, i) => {
      group.get('supplierAddressPrimary')?.setValue(i === index ? 1 : 0);
    });
    this.supplierParams.patchValue({
      supplierAddress: this.supplierAddressArray.value,
    });
  }

  update_supplier_address() {
    this.isSubmitupdateaddressParams = true;
    const isCreditAllowed = this.supplierParams.get('supplierIscreditallowed')?.value === '0' ? false : true;
    this.supplierParams.patchValue({
      supplierIscreditallowed: isCreditAllowed
    });
    this.supplierParams.value.supplierAddress.forEach((addressGroup: any, index: number) => {
      if (addressGroup.supplierAddressId === this.updateaddressParams.value.supplierAddressId) {
        this.supplierParams.value.supplierAddress[index].supplierAddressDetails = this.updateaddressParams.value.supplierAddressDetails;
        this.supplierParams.value.supplierAddress[index].supplierAddressCity = this.updateaddressParams.value.supplierAddressCity;
        this.supplierParams.value.supplierAddress[index].supplierAddressCityId = this.updateaddressParams.value.supplierAddressCityId;
        this.supplierParams.value.supplierAddress[index].supplierAddressCountry = this.updateaddressParams.value.supplierAddressCountry;
        this.supplierParams.value.supplierAddress[index].supplierAddressState = this.updateaddressParams.value.supplierAddressState;
        this.supplierParams.value.supplierAddress[index].supplierAddressPrimary = this.updateaddressParams.value.supplierAddressPrimary;
        this.supplierParams.value.supplierAddress[index].supplierAddressBuildingName = this.updateaddressParams.value.supplierAddressBuildingName;
        this.supplierParams.value.supplierAddress[index].supplierAddressStreetName = this.updateaddressParams.value.supplierAddressStreetName;
        this.supplierParams.value.supplierAddress[index].supplierAddressType = this.updateaddressParams.value.supplierAddressType;
        this.supplierParams.value.supplierAddress[index].supplierAddressLandMark = this.updateaddressParams.value.supplierAddressLandMark;
      }
    });
    if (this.updateaddressParams.valid) {
      this.is_btn_active = true;
      this.authService.supplierUpdate(this.supplierParams.value).subscribe((rData: any) => {
        if (rData.status == 'Success') {
          this.setSupplierDetails();
          this.appService.createToast('Vendor Address Updated Successfully!!');
          this.UpdateAddressModal.close();
          this.reset_forum();
          // location.reload();
          this.is_btn_active = false;
        } else if (rData.statusCode === 1008) {
          this.appService.createToast('Enter Required field', 'error');
          this.is_btn_active = false;
        } else {
          this.is_btn_active = false;
        }
      });
    } else {
      this.is_btn_active = false;
      this.appService.createToast('Enter Required field', 'error');
      console.error('Form is invalid. Please check the form fields.');
    }
    this.is_btn_active = false;
  }

  deleteAddress(index: any) {
    const supplierAddressFormArray = this.supplierParams.get('supplierAddress') as FormArray;
    if (supplierAddressFormArray.length <= 1) {
      Swal.fire({
        icon: 'warning',
        title: 'At least one address is mandatory',
        text: 'You must have at least one address for the vendor.',
        confirmButtonText: 'OK',
        padding: '2em',
        customClass: {
          popup: 'sweet-alert-popup',
        },
      });
      return;
    }
    Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      showCancelButton: true,
      confirmButtonText: 'DELETE',
      padding: '2em',
      customClass: {
        popup: 'sweet-alert-popup',
      },
    }).then((result) => {
      if (result.value) {
        this.authService.supplier_address_delete({ "addressId": index }).subscribe((rData: any) => {
          if (rData.status == 'Success') {
            this.appService.createToast('Vendor Address Deleted.', 'success');
            location.reload();
          }
        });
      }
    });
  }

  reset_forum() {
    this.isSubmitAddressParams = false;
    this.addressParams = this.fb.group({
      supplierAddressId: [''],
      supplierAddressDetails: [''],
      supplierAddressCity: [Object, [Validators.required]],
      supplierAddressCityId: ['', [Validators.required]],
      supplierAddressCountry: ['', [Validators.required]],
      supplierAddressState: ['', [Validators.required]],
      supplierAddressPrimary: [0],
      supplierAddressBuildingName: ['', [Validators.required]],
      supplierAddressStreetName: [''],
      supplierAddressLandMark: [''],
      supplierAddressType: [false],
    });
  }
}
